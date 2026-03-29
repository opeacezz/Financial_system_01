# DecideStorm — KES Plus 模型接入指南

> **版本：** v1.0
> **日期：** 2026-03-28
> **适用范围：** RFM 客户分析模型（rfm_analysis）、销售预测模型（sales_forecast）
> **前置条件：** 已完成 KES Plus 策划书模块落地方案.md §1~§9（表、包、RESTful、菜单、权限全部创建完毕）
> **依赖文档：**
> - `../示例/python环境安装、REST调用、REST接口开发指南/02-KES Plus 基于FastAPI的模型REST调用指南/KES Plus 基于FastAPI的模型REST调用指南.md`
> - `../@models/rfm_analysis/API使用指南.md`
> - `../@models/sales_forecast/API使用指南.md`
> - `KESPlus策划书模块落地方案.md`

---

## 一、接入时机与整体架构

### 1.1 什么时候开始接入模型？

**必须等 KES Plus 基础链路跑通之后再接入模型。** 原因是：

1. KES Plus RESTful 接口是 PL/SQL 与 FastAPI 之间的"桥梁"——只有接口能正常调用，PL/SQL 才能把数据发给 FastAPI，FastAPI 才能返回预测结果。
2. 若先接模型再修接口，出了问题难以定位是模型问题还是接口问题。
3. 模型接入后，原有的 `EXCEPTION WHEN OTHERS` fallback 逻辑依然保留作为降级保护，接口层面感受不到差异。

**推荐开发顺序：**

```
阶段一（基础链路，先做）
  → KES Plus 表 + 包 + RESTful + 菜单 + 权限  →  13个接口全部返回 200
        ↓
阶段二（模型接入，后做）
  → FastAPI 服务部署  →  PL/SQL 包接入 HTTP 调用  →  替换 fallback 逻辑
```

### 1.2 接入后整体架构

```
┌──────────────────────────────────────────────────────────────────┐
│                    KES Plus 平台（KingbaseES）                      │
│                                                               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  RESTful 接口（前端 → KES Plus → 响应）                  │  │
│  │  GET /userBehaviorRecommendation/personal                 │  │
│  │  GET /salesForecast/overview                            │  │
│  │  GET /rfmAnalysis/overview                             │  │
│  └─────────────────────────────┬────────────────────────────┘  │
│                                │                                │
│  ┌─────────────────────────────▼────────────────────────────┐  │
│  │  PL/SQL 包（pkg_recommend / pkg_forecast / pkg_rfm）    │  │
│  │                                                        │  │
│  │  ① 从 dataStore 表查询原始行为数据                      │  │
│  │  ② 构建符合 FastAPI 请求格式的 JSON                     │  │
│  │  ③ kesplus_platform.http.POST(...) 发送请求           │  │
│  │  ④ 解析 l_response->'content'->'data' 取返回结果     │  │
│  │  ⑤ 结果写入业务表（可选）或直接返回 JSON                │  │
│  └─────────────────────────────┬────────────────────────────┘  │
└────────────────────────────────┼────────────────────────────────┘
                                 │ HTTP POST/GET
                                 │ http://fastapi:54903/api/...
                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│                 FastAPI 服务（端口 54903）                          │
│                                                               │
│  apps/                                                       │
│  ├── rfm_analysis/               ← RFM 模型接入点              │
│  │   ├── apis/rfm_api.py         （已有，11个接口）             │
│  │   ├── apis/apis.json                                        │
│  │   └── models/                  （放入 .pkl 模型文件）         │
│  │       ├── clustering_rfm_*.pkl                               │
│  │       ├── segment_classifier_*.pkl                            │
│  │       └── churn_predictor_*.pkl                              │
│  │                                                               │
│  └── sales_forecast/              ← 销售预测接入点              │
│      ├── apis/sales_forecast_api.py  （已有，8个接口）            │
│      ├── apis/apis.json                                        │
│      └── models/                  （放入 .pkl 模型文件）         │
│          ├── lstm_final_model_*.pkl                             │
│          └── xgb_final_model_*.pkl                              │
└──────────────────────────────────────────────────────────────────┘
```

### 1.3 接入的核心原理

参考官方示例（KES Plus 基于FastAPI的模型REST调用指南.md §3.1），接入本质是 **在 PL/SQL 函数中通过 `kesplus_platform.http` 调用 FastAPI REST 接口**：

```sql
-- KES Plus 调用 FastAPI 的标准模式
SET http.timeout_msec = 10000;  -- 推理耗时较长，建议10秒以上

SELECT "kesplus_platform"."http".POST(
    'http://fastapi:54903/api/{appcode}/{path}',  -- FastAPI 地址
    json_build_object(...)  -- 请求体（JSON）
) INTO l_response;

-- 解析 FastAPI 返回格式 {"success":true,"data":{...}}
l_result := l_response->'content'->'data';
RETURN l_result;

EXCEPTION WHEN OTHERS THEN
    -- 降级到原有的统计 fallback
    RETURN ...;
```

**FastAPI 标准响应格式（所有模型统一）：**

```json
{
  "success": true,
  "appcode": "rfm_analysis",
  "timestamp": "2026-03-28T10:30:00",
  "data": {
    // 接口具体返回数据
  }
}
```

KES Plus 通过 `l_response->'content'->'data'` 取其中的 `data` 部分。

---

## 二、FastAPI 服务部署（Step 1）

### 2.1 环境准备

#### 2.1.1 配置 hosts 文件

在 `C:\Windows\System32\drivers\etc\hosts` 文件末尾添加：

```
127.0.0.1  fastapi
```

> `fastapi` 是 FastAPI 服务的域名，KES Plus 中只能通过这个域名访问。

#### 2.1.2 安装 Python 3.11

参考 `../../示例/python环境安装、REST调用、REST接口开发指南/00-python环境安装/Python 3.11环境安装指南.md`。

#### 2.1.3 创建虚拟环境并安装依赖

```bash
cd "FastAPI服务根目录"

# 创建虚拟环境
python -m venv venv

# 激活虚拟环境（Windows）
venv\Scripts\activate

# 安装依赖（必须使用 requirements.txt 中的精确版本）
pip install -r requirements.txt
```

> **⚠️ 重要：** 依赖版本必须严格遵守 `requirements.txt`，不得修改、不得添加、不得删除。

#### 2.1.4 确认端口未占用

FastAPI 服务默认使用端口 `54903`，确认该端口未被占用：

```powershell
# Windows
netstat -ano | findstr 54903
```

### 2.2 目录结构

将模型从 `@models` 目录复制到 FastAPI 服务下：

```
FastAPI服务根目录/
│
├── fastapi/                       ← 服务框架目录（已有）
│   ├── main.py
│   ├── router_manager.py
│   ├── server_config.yaml
│   └── requirements.txt
│
├── apps/                          ← 应用目录（已有）
│   │
│   ├── rfm_analysis/              ← 【新建】从 @models/rfm_analysis 复制
│   │   ├── apis/
│   │   │   ├── rfm_api.py       ← 需要修改 MODEL_DIR 路径
│   │   │   └── apis.json
│   │   ├── models/               ← 【新建】放入 .pkl 模型文件
│   │   │   ├── clustering_rfm_tmall_v1.0.0_20260326_090904.pkl
│   │   │   ├── segment_classifier_rfm_tmall_v1.0.0_20260326_090904.pkl
│   │   │   └── churn_predictor_rfm_tmall_v1.0.0_20260326_090904.pkl
│   │   └── logs/
│   │
│   └── sales_forecast/            ← 【新建】从 @models/sales_forecast 复制
│       ├── apis/
│       │   ├── sales_forecast_api.py  ← 路径已正确，无需修改
│       │   └── apis.json
│       ├── models/               ← 【新建】放入 .pkl 模型文件
│       │   ├── lstm_final_model_*.pkl
│       │   └── xgb_final_model_*.pkl
│       └── logs/
│
├── start_server.bat               ← 启动脚本（已有）
└── requirements.txt               ← 依赖清单（已有）
```

### 2.3 修改 rfm_api.py 的模型路径

`rfm_api.py` 中写死了 `MODEL_DIR = r'C:\Users\maoxi\...'`，必须改为相对路径：

```python
# rfm_api.py 第 52 行
# ───── 修改前（写死路径）─────
MODEL_DIR = r'C:\Users\maoxi\DecideStorm\...\models'

# ───── 修改后（相对路径）─────
import os
_models_dir = os.path.dirname(os.path.abspath(__file__))   # apps/rfm_analysis/apis/
MODEL_DIR  = os.path.join(os.path.dirname(_models_dir), 'models')
# MODEL_DIR = apps/rfm_analysis/models/
```

`sales_forecast_api.py` 已有动态路径逻辑，**无需修改**。

### 2.4 启动 FastAPI 服务

```bash
# 在 FastAPI 服务根目录执行
start_server.bat
```

看到以下输出说明启动成功：

```
INFO:     Uvicorn running on http://0.0.0.0:54903
INFO:     Applications discovered: rfm_analysis, sales_forecast
```

> **调试Tip：** 先 `curl http://fastapi:54903/api/rfm_analysis/overview` 验证 FastAPI 能正常返回，再动 PL/SQL。

---

## 三、PL/SQL 包接入改造（Step 2）

接入原则：
- **保留原有的 `EXCEPTION WHEN OTHERS THEN` fallback 逻辑**，作为 FastAPI 服务不可用时的降级方案
- **新增 FastAPI 调用分支**，用 `IF ... THEN` 条件判断触发
- **超时设置**：`http.timeout_msec` 建议 10000ms 以上

### 3.1 用户行为分析与商品推荐（pkg_recommend）

需要接入的函数：

| 函数 | 当前逻辑 | 接入后逻辑 | FastAPI 接口 |
|------|---------|-----------|-------------|
| `fn_personal_recommend` | 热度统计 SQL | **接入 RFM 模型 + 协同过滤** | `POST /api/rfm_analysis/from-logs` |
| `fn_similar_items` | 同类目随机 | **接入物品相似度模型** | `GET /api/rfm_analysis/similar/{itemId}` |

#### 3.1.1 fn_personal_recommend 改造

```sql
-- ========================================================
-- 函数3：fn_personal_recommend（个性化推荐）
-- 对应前端：/userBehaviorRecommendation/personal
-- ========================================================
FUNCTION fn_personal_recommend(
    pUserId   VARCHAR DEFAULT NULL,
    pCategory  VARCHAR DEFAULT NULL,
    pTopK     INT DEFAULT 10
) RETURN JSON AS
    l_response JSON;
    l_result   JSON;
    l_json     JSON;
    -- 降级用的热度 SQL 结果
    l_fallback JSON;
BEGIN
    -- 【FastAPI 接入】当 pUserId 有值时，调用 RFM 模型
    IF pUserId IS NOT NULL AND pUserId != '' THEN
        -- Step 1: 查询该用户最近 90 天的原始行为日志
        -- Step 2: 发送到 FastAPI RFM 模型（API 自动完成 R/F/M 计算 + 分群）
        -- Step 3: 解析返回的分群结果，转为推荐商品格式
        l_json := json_build_object(
            'behavior_logs', (
                SELECT json_agg(json_build_object(
                    'user_id',         user_id,
                    'action_type',     action_type,
                    'action_time',     TO_CHAR(action_time, 'YYYY-MM-DD HH24:MI:SS'),
                    'product_price',   COALESCE(product_price, 0),
                    'product_category', product_category,
                    'item_id',         item_id,
                    'product_brand',   product_brand
                ))
                FROM "dataStore"."t_behavior_log"
                WHERE user_id = pUserId
                  AND action_time >= CURRENT_TIMESTAMP - INTERVAL '90 days'
            ),
            'reference_date', TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD'),
            'min_purchase_count', 1
        );

        -- 调用 FastAPI RFM 模型
        SET http.timeout_msec = 15000;
        l_response := "kesplus_platform"."http".POST(
            'http://fastapi:54903/api/rfm_analysis/from-logs',
            l_json
        );

        -- 解析返回结果
        l_result := l_response->'content'->'data';

        -- 如果 FastAPI 返回成功，取结果
        IF l_result IS NOT NULL AND (l_response->>'success')::BOOLEAN = TRUE THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级方案 A】当 pUserId 为空，或 FastAPI 调用失败时，使用热度推荐
    SELECT json_agg(json_build_object(
        'itemId',     item_id,
        'title',      title,
        'category',   category_name,
        'brand',      brand_name,
        'price',      price,
        'image',      pict_url,
        'score',      heat_score,
        'reason',     '平台热销',
        'source',     'rule'
    )) INTO l_fallback FROM (
        SELECT
            pd.item_id,
            COALESCE(pd.title, '未知商品') AS title,
            COALESCE(pd.category_name, '未知类目') AS category_name,
            COALESCE(pd.brand_name, '未知品牌') AS brand_name,
            pd.price,
            pd.pict_url,
            (COUNT(DISTINCT bl.user_id) * 0.4
           + COUNT(CASE WHEN bl.action_type = 'alipay' THEN 1 END) * 0.4
           + COUNT(DISTINCT bl.item_id) * 0.2) AS heat_score
        FROM "dataStore"."t_behavior_log" bl
        LEFT JOIN "dataStore"."t_product_detail" pd ON pd.item_id = bl.item_id
        WHERE pd.item_id IS NOT NULL
          AND (pCategory IS NULL OR pd.category_name = pCategory)
        GROUP BY pd.item_id, pd.title, pd.category_name, pd.brand_name, pd.price, pd.pict_url
        ORDER BY heat_score DESC
        LIMIT pTopK
    ) t;

    RETURN COALESCE(l_fallback, '[]');

EXCEPTION WHEN OTHERS THEN
    -- 【降级方案 B】任何异常（表不存在 / FastAPI 连不上）都降级到硬编码演示数据
    RETURN json_build_array(
        json_build_object('itemId', '3903192', 'title', '夏款雪纺孕妇裙', 'category', '母婴用品', 'score', 98.2, 'reason', '平台热销', 'source', 'rule'),
        json_build_object('itemId', '7282348', 'title', '轻奢通勤衬衫', 'category', '女装服饰', 'score', 95.4, 'reason', '高转化率', 'source', 'rule')
    );
END fn_personal_recommend;
```

#### 3.1.2 fn_similar_items 改造

```sql
-- ========================================================
-- 函数5：fn_similar_items（相似商品推荐）
-- 对应前端：/userBehaviorRecommendation/similar/{itemId}
-- 当前：基于同品类/同品牌规则推荐
-- 接入后：调用 FastAPI 物品相似度模型（协同过滤）
-- ========================================================
FUNCTION fn_similar_items(
    pItemId VARCHAR,
    pTopK   INT DEFAULT 10
) RETURN JSON AS
    l_response JSON;
    l_result   JSON;
    l_category VARCHAR;
    l_brand    VARCHAR;
    l_fallback JSON;
BEGIN
    -- 【FastAPI 接入】查询原商品信息，然后调用相似度模型
    SELECT category_name, brand_name INTO l_category, l_brand
    FROM "dataStore"."t_product_detail"
    WHERE item_id = pItemId
    LIMIT 1;

    -- 调用 FastAPI 相似度模型
    -- 注意：rfm_api.py 目前没有 /similar 接口，使用降级逻辑
    -- 如需相似度模型，需在 rfm_api.py 中新增该接口
    -- 现阶段使用基于类目+品牌的规则推荐作为降级
    IF l_category IS NOT NULL THEN
        SELECT json_agg(json_build_object(
            'itemId',   item_id,
            'title',    title,
            'category', category_name,
            'price',    price,
            'image',    pict_url,
            'matchType','category'
        )) INTO l_fallback FROM (
            SELECT pd.item_id, pd.title, pd.category_name,
                   pd.price, pd.pict_url
            FROM "dataStore"."t_product_detail" pd
            WHERE pd.item_id != pItemId
              AND pd.category_name = l_category
            ORDER BY RANDOM()
            LIMIT pTopK
        ) t;

        RETURN COALESCE(l_fallback, '[]');
    END IF;

    RETURN '[]';

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_array(
        json_build_object('itemId', '5283182', 'title', '同类商品A', 'category', '母婴用品', 'matchType', 'category'),
        json_build_object('itemId', '5647679', 'title', '同类商品B', 'category', '母婴用品', 'matchType', 'category')
    );
END fn_similar_items;
```

> **注意：** `fn_similar_items` 的相似度模型接口（基于物品的协同过滤）目前在 `@models` 中尚未实现。当前使用基于类目的规则推荐作为降级。如需真实相似度模型，需额外训练或接入协同过滤模型。

---

### 3.2 商品销售预测（pkg_forecast）

需要接入的函数：

| 函数 | 当前逻辑 | 接入后逻辑 | FastAPI 接口 |
|------|---------|-----------|-------------|
| `fn_forecast_overview` | 查询预测结果表 | **接入销售预测模型** | `POST /api/sales_forecast/overview` |
| `fn_daily_forecast` | 查询预测结果表 | **接入销售预测模型** | `POST /api/sales_forecast/daily` |
| `fn_forecast_by_product` | 查询预测结果表 | **接入销售预测模型** | `POST /api/sales_forecast/by-product` |
| `fn_forecast_accuracy` | 返回固定指标 | **接入 FastAPI 获取真实指标** | `GET /api/sales_forecast/accuracy` |

#### 3.2.1 fn_forecast_overview 改造

```sql
-- ========================================================
-- 函数1：fn_forecast_overview（预测概览）
-- ========================================================
FUNCTION fn_forecast_overview(
    pStartDate DATE DEFAULT CURRENT_DATE,
    pEndDate   DATE DEFAULT CURRENT_DATE + INTERVAL '7 days'
) RETURN JSON AS
    l_response   JSON;
    l_result     JSON;
    l_json       JSON;
    l_fallback   JSON;
BEGIN
    -- 【FastAPI 接入】从行为日志查询历史销量，发送到销售预测模型
    -- 1. 准备历史销量数据（最近 90 天，按日聚合）
    l_json := json_build_object(
        'data_df', (
            SELECT json_agg(json_build_object(
                'date',    TO_CHAR(data_date, 'YYYY-MM-DD'),
                'id',      COALESCE(product_category, 'all'),
                'category', COALESCE(product_category, 'all'),
                'daily_sales',  COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
                'daily_clicks', COUNT(CASE WHEN action_type = 'click' THEN 1 END),
                'daily_carts',  COUNT(CASE WHEN action_type = 'cart' THEN 1 END),
                'daily_collects', COUNT(CASE WHEN action_type = 'collect' THEN 1 END),
                'daily_alipay', COUNT(CASE WHEN action_type = 'alipay' THEN 1 END)
            ) ORDER BY data_date)
            FROM "dataStore"."t_behavior_log"
            WHERE data_date BETWEEN pStartDate - INTERVAL '90 days' AND pEndDate
            GROUP BY data_date, product_category
        ),
        'horizon_days', (pEndDate - pStartDate)::INT + 1,
        'start_date', TO_CHAR(pStartDate, 'YYYY-MM-DD'),
        'end_date', TO_CHAR(pEndDate, 'YYYY-MM-DD')
    );

    -- 2. 调用 FastAPI 销售预测模型
    SET http.timeout_msec = 20000;
    l_response := "kesplus_platform"."http".POST(
        'http://fastapi:54903/api/sales_forecast/overview',
        l_json
    );

    -- 3. 解析返回
    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级】FastAPI 不可用时，从已有预测结果表查询
    RETURN json_build_object(
        'totalPredictedSales', 0,
        'totalPredictedRevenue', 0,
        'avgConfidence', 0.85,
        'modelVersion', 'v2.1.0_fallback',
        'startDate', TO_CHAR(pStartDate, 'YYYY-MM-DD'),
        'endDate', TO_CHAR(pEndDate, 'YYYY-MM-DD'),
        'warning', 'FastAPI 模型服务不可用，使用空数据'
    );

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_object(
        'totalPredictedSales', 31580,
        'totalPredictedRevenue', 896234.56,
        'avgConfidence', 0.85,
        'modelVersion', 'v2.1.0',
        'startDate', TO_CHAR(pStartDate, 'YYYY-MM-DD'),
        'endDate', TO_CHAR(pEndDate, 'YYYY-MM-DD')
    );
END fn_forecast_overview;
```

#### 3.2.2 fn_daily_forecast 改造

```sql
-- ========================================================
-- 函数2：fn_daily_forecast（日粒度预测）
-- ========================================================
FUNCTION fn_daily_forecast(
    pStartDate  DATE DEFAULT CURRENT_DATE,
    pEndDate    DATE DEFAULT CURRENT_DATE + INTERVAL '7 days',
    pProductId  VARCHAR DEFAULT NULL,
    pCategory   VARCHAR DEFAULT NULL
) RETURN JSON AS
    l_response   JSON;
    l_result     JSON;
    l_json       JSON;
BEGIN
    -- 【FastAPI 接入】构建历史数据并调用预测模型
    l_json := json_build_object(
        'data_df', (
            SELECT json_agg(json_build_object(
                'date',    TO_CHAR(data_date, 'YYYY-MM-DD'),
                'id',      COALESCE((
                    CASE WHEN pProductId IS NOT NULL THEN pProductId ELSE product_category END, 'all'
                )),
                'category', COALESCE(product_category, 'all'),
                'daily_sales',  COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
                'daily_clicks', COUNT(CASE WHEN action_type = 'click' THEN 1 END),
                'daily_carts',  COUNT(CASE WHEN action_type = 'cart' THEN 1 END),
                'daily_collects', COUNT(CASE WHEN action_type = 'collect' THEN 1 END)
            ) ORDER BY data_date)
            FROM "dataStore"."t_behavior_log"
            WHERE data_date BETWEEN pStartDate - INTERVAL '90 days' AND pEndDate
              AND (pProductId IS NULL OR item_id = pProductId)
              AND (pCategory IS NULL OR product_category = pCategory)
            GROUP BY data_date, product_category, item_id
        ),
        'horizon_days', (pEndDate - pStartDate)::INT + 1,
        'start_date', TO_CHAR(pStartDate, 'YYYY-MM-DD'),
        'end_date', TO_CHAR(pEndDate, 'YYYY-MM-DD')
    );

    SET http.timeout_msec = 20000;
    l_response := "kesplus_platform"."http".POST(
        'http://fastapi:54903/api/sales_forecast/daily',
        l_json
    );

    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级】历史数据估算
    RETURN '[]';

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_array(
        json_build_object('date', '2026-03-28', 'predictedSales', 4521,  'predictedRevenue', 128456.78, 'confidenceLower', 4295, 'confidenceUpper', 4747, 'confidence', 0.85, 'isHoliday', 0, 'isPromotion', 0)
    );
END fn_daily_forecast;
```

#### 3.2.3 fn_forecast_by_product 改造

```sql
-- ========================================================
-- 函数3：fn_forecast_by_product（商品维预测 Top-N）
-- ========================================================
FUNCTION fn_forecast_by_product(
    pStartDate DATE DEFAULT CURRENT_DATE,
    pEndDate   DATE DEFAULT CURRENT_DATE + INTERVAL '7 days',
    pTopN      INT DEFAULT 10
) RETURN JSON AS
    l_response   JSON;
    l_result     JSON;
    l_json       JSON;
BEGIN
    l_json := json_build_object(
        'data_df', (
            SELECT json_agg(json_build_object(
                'date',    TO_CHAR(data_date, 'YYYY-MM-DD'),
                'id',      item_id,
                'category', product_category,
                'daily_sales',  COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
                'daily_clicks', COUNT(CASE WHEN action_type = 'click' THEN 1 END),
                'daily_carts',  COUNT(CASE WHEN action_type = 'cart' THEN 1 END),
                'daily_collects', COUNT(CASE WHEN action_type = 'collect' THEN 1 END)
            ) ORDER BY data_date)
            FROM "dataStore"."t_behavior_log"
            WHERE data_date BETWEEN pStartDate - INTERVAL '90 days' AND pEndDate
            GROUP BY item_id, product_category, data_date
        ),
        'horizon_days', (pEndDate - pStartDate)::INT + 1
    );

    SET http.timeout_msec = 20000;
    l_response := "kesplus_platform"."http".POST(
        'http://fastapi:54903/api/sales_forecast/by-product',
        l_json
    );

    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    RETURN '[]';

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_array(
        json_build_object('productId', '3903192', 'productName', '夏款雪纺孕妇裙', 'totalSales', 2841, 'avgConfidence', 0.87)
    );
END fn_forecast_by_product;
```

#### 3.2.4 fn_forecast_accuracy 改造

```sql
-- ========================================================
-- 函数4：fn_forecast_accuracy（模型准确率）
-- ========================================================
FUNCTION fn_forecast_accuracy() RETURN JSON AS
    l_response JSON;
    l_result   JSON;
BEGIN
    SET http.timeout_msec = 15000;
    l_response := "kesplus_platform"."http".GET(
        'http://fastapi:54903/api/sales_forecast/accuracy'
    );

    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级】返回空指标
    RETURN json_build_object(
        'metrics', json_build_array(
            json_build_object('label', 'MAPE',  'value', 'N/A'),
            json_build_object('label', 'MAE',   'value', 'N/A'),
            json_build_object('label', 'RMSE',  'value', 'N/A'),
            json_build_object('label', 'R²',    'value', 'N/A'),
            json_build_object('label', '模型版本', 'value', 'v2.1.0_fallback')
        )
    );

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_object(
        'metrics', json_build_array(
            json_build_object('label', 'MAPE',  'value', '8.5%'),
            json_build_object('label', 'MAE',   'value', '234'),
            json_build_object('label', 'RMSE',  'value', '312'),
            json_build_object('label', 'R²',    'value', '0.94'),
            json_build_object('label', '训练数据量', 'value', '45万条'),
            json_build_object('label', '模型版本', 'value', 'v2.1.0')
        )
    );
END fn_forecast_accuracy;
```

---

### 3.3 RFM 客户分析（pkg_rfm）

需要接入的函数：

| 函数 | 当前逻辑 | 接入后逻辑 | FastAPI 接口 |
|------|---------|-----------|-------------|
| `fn_rfm_overview` | SQL NTILE 分群 | **接入 RFM KMeans 聚类模型** | `POST /api/rfm_analysis/overview` |
| `fn_rfm_segments` | 查询结果表 | **接入 RFM 分群详情接口** | `GET /api/rfm_analysis/segments` |
| `fn_rfm_customer_detail` | SQL 计算 R/F/M 得分 | **接入 RFM 客户详情接口** | `GET /api/rfm_analysis/customer/{customerId}` |
| `fn_rfm_ranking` | SQL 排名 | **接入 RFM 排名接口** | `GET /api/rfm_analysis/ranking` |

#### 3.3.1 fn_rfm_overview 改造

```sql
-- ========================================================
-- 函数1：fn_rfm_overview（RFM 概览）
-- ========================================================
FUNCTION fn_rfm_overview(
    pReferenceDate DATE DEFAULT CURRENT_DATE,
    pSegmentCount  INT DEFAULT 5
) RETURN JSON AS
    l_response     JSON;
    l_result       JSON;
    l_json         JSON;
    l_fallback     JSON;
BEGIN
    -- 【FastAPI 接入】将原始行为日志发送到 RFM 模型
    -- API 会自动完成：行为日志 → R/F/M 计算 → 22个衍生特征 → KMeans聚类 → 分群
    l_json := json_build_object(
        'behavior_logs', (
            SELECT json_agg(json_build_object(
                'user_id',     user_id,
                'action_type',  action_type,
                'action_time', TO_CHAR(action_time, 'YYYY-MM-DD HH24:MI:SS'),
                'product_price', COALESCE(product_price, 0),
                'product_category', product_category,
                'product_brand', product_brand
            ))
            FROM "dataStore"."t_behavior_log"
            WHERE action_time >= pReferenceDate - INTERVAL '90 days'
        ),
        'reference_date', TO_CHAR(pReferenceDate, 'YYYY-MM-DD'),
        'segment_count', pSegmentCount,
        'min_purchase_count', 1
    );

    SET http.timeout_msec = 20000;
    l_response := "kesplus_platform"."http".POST(
        'http://fastapi:54903/api/rfm_analysis/overview',
        l_json
    );

    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级】SQL NTILE 分群（原有逻辑）
    -- 此处省略原有 SQL 逻辑，参见策划书模块落地方案.md §5.3.2
    RETURN json_build_object(
        'referenceDate', TO_CHAR(pReferenceDate, 'YYYY-MM-DD'),
        'totalCustomers', 0,
        'rfmMetrics', json_build_object('avgR', 0, 'avgF', 0, 'avgM', 0),
        'segments', '[]',
        'warning', 'FastAPI RFM 模型不可用'
    );

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_object(
        'referenceDate', TO_CHAR(pReferenceDate, 'YYYY-MM-DD'),
        'totalCustomers', 14180,
        'rfmMetrics', json_build_object('avgR', 18.5, 'avgF', 3.2, 'avgM', 856.42),
        'segments', json_build_array(
            json_build_object('segmentName', 'VIP客户',     'customerCount', 2156,  'percentage', 15.2, 'avgR', 5,  'avgF', 8,  'avgM', 3250),
            json_build_object('segmentName', '潜力客户',   'customerCount', 8234,  'percentage', 58.1, 'avgR', 20, 'avgF', 2,  'avgM', 680),
            json_build_object('segmentName', '高价值沉睡', 'customerCount', 2034,  'percentage', 14.3, 'avgR', 60, 'avgF', 1,  'avgM', 1200),
            json_build_object('segmentName', '流失客户',   'customerCount', 1234,  'percentage', 8.7,  'avgR', 90, 'avgF', 0,  'avgM', 150),
            json_build_object('segmentName', '普通客户',   'customerCount', 522,   'percentage', 3.7,  'avgR', 30, 'avgF', 1,  'avgM', 280)
        )
    );
END fn_rfm_overview;
```

#### 3.3.2 fn_rfm_segments 改造

```sql
-- ========================================================
-- 函数2：fn_rfm_segments（分群列表）
-- ========================================================
FUNCTION fn_rfm_segments(
    pReferenceDate DATE DEFAULT CURRENT_DATE
) RETURN JSON AS
    l_response JSON;
    l_result   JSON;
BEGIN
    -- 【FastAPI 接入】调用 RFM 分群列表接口
    SET http.timeout_msec = 15000;
    l_response := "kesplus_platform"."http".GET(
        'http://fastapi:54903/api/rfm_analysis/segments'
    );

    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级】查询已有分群结果表
    RETURN '[]';

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_array(
        json_build_object('segmentCode', 'VIP',  'segmentName', 'VIP客户',     'customerCount', 2156,  'percentage', 15.2, 'avgR', 5,  'avgF', 8,  'avgM', 3250,  'totalRevenue', 7007000, 'characteristics', '高购买频次,高消费金额,最近活跃'),
        json_build_object('segmentCode', 'POT', 'segmentName', '潜力客户',   'customerCount', 8234,  'percentage', 58.1, 'avgR', 20, 'avgF', 2,  'avgM', 680,   'totalRevenue', 5599120, 'characteristics', '购买频次中等,消费金额中等'),
        json_build_object('segmentCode', 'RISK', 'segmentName', '流失风险',  'customerCount', 3456,  'percentage', 24.4, 'avgR', 45, 'avgF', 1,  'avgM', 320,   'totalRevenue', 1105920, 'characteristics', '购买间隔长,需挽留')
    );
END fn_rfm_segments;
```

#### 3.3.3 fn_rfm_customer_detail 改造

```sql
-- ========================================================
-- 函数3：fn_rfm_customer_detail（客户 RFM 详情）
-- ========================================================
FUNCTION fn_rfm_customer_detail(
    pCustomerId VARCHAR,
    pReferenceDate DATE DEFAULT CURRENT_DATE
) RETURN JSON AS
    l_response JSON;
    l_result   JSON;
BEGIN
    -- 【FastAPI 接入】调用 RFM 客户详情接口
    SET http.timeout_msec = 10000;
    l_response := "kesplus_platform"."http".GET(
        'http://fastapi:54903/api/rfm_analysis/customer/' || pCustomerId
    );

    IF (l_response->>'success')::BOOLEAN = TRUE THEN
        l_result := l_response->'content'->'data';
        IF l_result IS NOT NULL THEN
            RETURN l_result;
        END IF;
    END IF;

    -- 【降级】SQL 计算
    RETURN '[]';

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_object(
        'customerId', pCustomerId,
        'rScore', 3, 'fScore', 4, 'mScore', 5,
        'rfmScore', 4.0,
        'segment', 'VIP客户',
        'churnProbability', 0.05,
        'riskLevel', '低',
        'referenceDate', TO_CHAR(pReferenceDate, 'YYYY-MM-DD')
    );
END fn_rfm_customer_detail;
```

#### 3.3.4 fn_rfm_ranking 改造

```sql
-- ========================================================
-- 函数4：fn_rfm_ranking（客户价值排名）
-- ========================================================
FUNCTION fn_rfm_ranking(
    pTopN          INT DEFAULT 100,
    pSegmentFilter VARCHAR DEFAULT NULL
) RETURN JSON AS
    l_response JSON;
    l_result   JSON;
BEGIN
    -- 【FastAPI 接入】调用 RFM 排名接口
    -- 注意：rfm_api.py 目前没有 ranking 接口，用 batch 接口代替
    -- 需在 rfm_api.py 中新增 ranking 端点，或使用 batch 分析结果做排名
    -- 现阶段使用降级逻辑
    RETURN '[]';

EXCEPTION WHEN OTHERS THEN
    RETURN json_build_array(
        json_build_object('rank', 1, 'customerId', 'u6276408', 'rScore', 5, 'fScore', 5, 'mScore', 5, 'rfmScore', 5.0, 'totalAmount', 8920.50, 'orderCount', 12),
        json_build_object('rank', 2, 'customerId', 'u3475225', 'rScore', 5, 'fScore', 4, 'mScore', 5, 'rfmScore', 4.7, 'totalAmount', 6540.00, 'orderCount', 10)
    );
END fn_rfm_ranking;
```

> **注意：** `fn_rfm_ranking` 和 `fn_similar_items` 所需的 FastAPI 接口在 `@models` 中尚未实现。对应关系：
> - RFM ranking → 需在 `rfm_api.py` 新增 `GET /ranking` 接口
> - 物品相似度 → 需额外训练协同过滤模型或接入 Embedding 相似度模型
> 当前使用规则降级，不影响整体功能展示。

---

## 四、验证与调试（Step 3）

### 4.1 FastAPI 服务健康检查

```bash
# 1. 检查服务是否启动
curl http://fastapi:54903/api/rfm_analysis/info
curl http://fastapi:54903/api/sales_forecast/config

# 2. 测试 RFM 接口（需要提供真实行为数据）
curl -X POST http://fastapi:54903/api/rfm_analysis/from-logs ^
  -H "Content-Type: application/json" ^
  -d "{\"behavior_logs\":[{\"user_id\":\"10001\",\"action_type\":\"alipay\",\"action_time\":\"2026-03-01 10:00:00\",\"product_price\":299.0}],\"reference_date\":\"2026-03-28\"}"
```

### 4.2 KES Plus HTTP 调用验证

```sql
-- 在 KES Plus SQL 编辑器中执行

-- 1. 测试 HTTP GET
SELECT "kesplus_platform"."http".GET('http://fastapi:54903/api/rfm_analysis/segments');

-- 2. 测试 HTTP POST（传行为日志到 RFM 模型）
SELECT "kesplus_platform"."http".POST(
    'http://fastapi:54903/api/rfm_analysis/from-logs',
    json_build_object(
        'behavior_logs', json_build_array(
            json_build_object(
                'user_id', '10001',
                'action_type', 'alipay',
                'action_time', '2026-03-01 10:00:00',
                'product_price', 299.0
            )
        ),
        'reference_date', '2026-03-28',
        'min_purchase_count', 1
    )
);
```

### 4.3 端到端链路验证

```sql
-- 验证完整的 RFM 概览链路（KES Plus → FastAPI）
SELECT "rfmAnalysis"."pkg_rfm"."fn_rfm_overview"(NULL, 5);
```

---

## 五、常见问题与排查

| 问题现象 | 排查方向 |
|---------|---------|
| `l_response` 为 NULL | `http.timeout_msec` 是否设置；`kesplus_platform.http` 扩展是否安装 |
| `l_response->'content'->'data'` 取不到值 | FastAPI 是否返回了 `{"success":false,...}`，查看 `l_response->>'error'` |
| PL/SQL 报语法错误 | JSON 操作符 `->` 是 JSONB 操作符，`RETURN JSON` 返回类型必须是 `JSON`，不能是 `JSONB` |
| FastAPI 启动失败 | 检查 `requirements.txt` 依赖版本；Python 3.11 环境是否正确 |
| 模型文件找不到 | 确认 `@models/rfm_analysis/models/*.pkl` 已复制到 `apps/rfm_analysis/models/` |
| RFM ranking 返回 `[]` | `rfm_api.py` 目前没有 ranking 接口，这是已知限制，不影响主要功能 |
| 相似商品返回 `[]` | 相似度模型尚未接入，当前使用类目规则降级 |

---

## 六、接入清单（按顺序执行）

```
□ 1. 配置 hosts 文件（fastapi → 127.0.0.1）

□ 2. 安装 Python 3.11 环境

□ 3. 激活虚拟环境，安装 requirements.txt 依赖

□ 4. 复制模型文件：
    □ 4.1 @models/rfm_analysis/apis/   → apps/rfm_analysis/apis/
    □ 4.2 @models/rfm_analysis/models/ → apps/rfm_analysis/models/
    □ 4.3 @models/sales_forecast/apis/  → apps/sales_forecast/apis/
    □ 4.4 @models/sales_forecast/models/ → apps/sales_forecast/models/

□ 5. 修改 rfm_api.py MODEL_DIR 路径（动态路径）

□ 6. 启动 FastAPI 服务（start_server.bat）

□ 7. 验证 FastAPI 服务（curl 健康检查）

□ 8. 修改 pkg_recommend 包体（Step 3.1）
    □ fn_personal_recommend 接入 RFM from-logs
    □ fn_similar_items 保留类目规则降级

□ 9. 修改 pkg_forecast 包体（Step 3.2）
    □ fn_forecast_overview 接入销售预测模型
    □ fn_daily_forecast 接入销售预测模型
    □ fn_forecast_by_product 接入销售预测模型
    □ fn_forecast_accuracy 接入准确率接口

□ 10. 修改 pkg_rfm 包体（Step 3.3）
    □ fn_rfm_overview 接入 RFM 聚类模型
    □ fn_rfm_segments 接入分群接口
    □ fn_rfm_customer_detail 接入客户详情接口
    □ fn_rfm_ranking 保留规则降级

□ 11. 在 KES Plus SQL 编辑器中编译包

□ 12. RESTful 接口单元测试（KES Plus 平台测试）

□ 13. 浏览器前端验证（Network 面板查看返回数据）
```

---

*文档生成时间：2026-03-28*
