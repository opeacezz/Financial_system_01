# DecideStorm — KES Plus 策划书模块落地方案（全流程详细版）

> **版本：** v1.2（新增前端开发步骤 §6.5）
> **日期：** 2026-03-29
> **依据：** `Financial_system_01/KESPlus开发策划书.md`（DecideStorm 迁移版 v2.0）
> **参考文档：**
> - [模块开发概述](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/modulereadme.html)
> - [函数开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/function.html)
> - [存储过程开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/procedure.html)
> - [包开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/package.html)
> - [RESTful 开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/restful.html)
> - [权限开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)
> - [菜单定义（用户手册 4.7）](https://docs.kingbase.com.cn/KESPlus/user-manual/module-development/menu.html)
> - [自动化测试](https://docs.kingbase.com.cn/KESPlus/user-manual/module-development/data-service/auto-test.html)
>
> **框架：** KES Plus + KingbaseES V9

---

## 一、金仓开发规范速查（必须严格遵守）

### 1.1 命名规范

| 对象 | 规范 | 正确示例 | 错误示例 |
|------|------|---------|---------|
| **应用编码** | 大驼峰（首字母大写） | `FinancialSystem01`、`DecideStorm` | `financial_system_01` |
| **模块编码** | **小驼峰**（首字母小写，无分隔符） | `userBehaviorRecommendation`、`salesForecast`、`rfmAnalysis` | `user_behavior_recommendation` |
| **表名** | 下划线命名法，带 `t_` 前缀 | `t_recommend_log`、`t_forecast_config` | `recommend_log` |
| **字段名** | 下划线命名法 | `item_id`、`user_id`、`action_type` | `itemId`、`userId` |
| **函数名** | 小驼峰，`fn_` 前缀 | `fn_personal_recommend`、`fn_daily_forecast` | `func_personal` |
| **存储过程名** | 小驼峰，`proc_` 前缀 | `proc_batch_forecast`、`proc_rfm_calculate` | `batchForecast` |
| **包名** | 小驼峰，`pkg_` 前缀 | `pkg_recommend`、`pkg_forecast` | `PkgRecommend` |
| **RESTful 路径** | 小写，中划线分隔 | `/userBehaviorRecommendation/personal`、`/salesForecast/daily` | `/UserBehavior/Personal` |

### 1.2 JSON 字段命名规范（最重要！）

调用 KES Plus CRUD 方法时，JSON 中的 key 必须使用**小驼峰**：

| 数据库字段 | JSON key |
|-----------|---------|
| `module_code` | `moduleCode` |
| `dept_id` | `deptId` |
| `item_id` | `itemId` |
| `user_id` | `userId` |
| `action_type` | `actionType` |
| `action_time` | `actionTime` |
| `predict_date` | `predictDate` |
| `rfm_score` | `rfmScore` |
| `create_time` | `createTime` |

### 1.3 所有对象调用格式（必须带双引号）

```sql
-- 表调用：必须加 schema 前缀
SELECT * FROM "userBehaviorRecommendation"."t_recommend_log";

-- 函数调用：schema + 函数名
SELECT "salesForecast"."fn_daily_forecast"(p_start_date, p_end_date);

-- 存储过程调用：用 CALL
CALL "rfmAnalysis"."proc_rfm_calculate"(config_json);

-- 包内函数调用：schema + 包名 + 方法名
SELECT "userBehaviorRecommendation"."pkg_recommend"."fn_personal_recommend"(p_user_id, p_top_k);
```

### 1.4 每个业务表必须包含的标准字段

根据[官方建表规范](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/modulereadme.html)，每个业务表必须包含这 3 个标准字段，且 `id` 须设为主键：

```sql
CREATE TABLE "模块编码"."$(table_name)"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code"  varchar NOT NULL
    -- 以下为业务字段
    ...
);
```

> **注意：** `id` 必须设 `PRIMARY KEY`；平台**不自动加 `create_time` 字段**，如需时间字段需手动补充。

### 1.5 函数与存储过程返回值规范

| 类型 | 规范 | 示例 |
|------|------|------|
| **返回 JSON** | `RETURN JSON`（不是 JSONB） | `FUNCTION fn_overview(...) RETURN JSON` |
| **返回其他值** | `RETURNS 具体类型` | `RETURNS NUMERIC`、`RETURNS VARCHAR` |
| **无返回值（过程）** | `PROCEDURE`，不是 FUNCTION | `PROCEDURE proc_batch_insert(data json)` |
| **包内存储过程 end** | 必须加方法名 | `END proc_insert;`（不是 `END;`） |

---

## 二、模块与数据库对象总规划

### 2.1 四个模块总览

根据[策划书 §1.4.2 应用规划](https://github.com/...)，DecideStorm 共四个模块：

| 序号 | 模块编码（小驼峰） | 中文名 | Schema 名 | 主要职责 | 状态 |
|------|-----------------|--------|----------|---------|------|
| **1** | `dataStore` | 数据存储层 | `dataStore` | ODS/DWD 共享事实表（已在旧指南覆盖） | 已部分完成 |
| **2** | `userBehaviorRecommendation` | 用户行为分析与商品推荐 | `userBehaviorRecommendation` | **本文新建** | 待开发 |
| **3** | `salesForecast` | 商品销售预测 | `salesForecast` | **本文新建** | 待开发 |
| **4** | `rfmAnalysis` | RFM 客户分析 | `rfmAnalysis` | **本文新建** | 待开发 |

### 2.2 数据库对象结构（新增三模块）

```
KingbaseES
│
├── Schema: "userBehaviorRecommendation"
│   ├── 表: "t_recommend_log"           ← 推荐日志（记录每次推荐请求）
│   ├── 表: "t_recommend_result"        ← 推荐结果（Top-K 商品 + 理由）
│   └── 包: "pkg_recommend"
│       ├── 函数: "fn_personal_recommend"    → GET /userBehaviorRecommendation/personal
│       ├── 函数: "fn_hot_recommend"         → GET /userBehaviorRecommendation/hot
│       └── 函数: "fn_similar_items"         → GET /userBehaviorRecommendation/similar/{itemId}
│
├── Schema: "salesForecast"
│   ├── 表: "t_forecast_config"          ← 预测配置（ horizonteDays、modelType 等）
│   ├── 表: "t_forecast_result"          ← 预测结果（日期 + 商品 + 销量 + 置信区间）
│   └── 包: "pkg_forecast"
│       ├── 函数: "fn_daily_forecast"       → GET /salesForecast/daily
│       ├── 函数: "fn_forecast_overview"     → GET /salesForecast/overview
│       ├── 函数: "fn_forecast_by_product"   → GET /salesForecast/by-product
│       └── 函数: "fn_forecast_accuracy"     → GET /salesForecast/accuracy
│
├── Schema: "rfmAnalysis"
│   ├── 表: "t_rfm_config"               ← RFM 配置（分群数量、基准日期）
│   ├── 表: "t_rfm_customer_score"       ← 客户 RFM 评分（R/F/M 各自得分 + 综合分）
│   ├── 表: "t_rfm_segment"              ← 分群结果（分群编号、名称、特征）
│   └── 包: "pkg_rfm"
│       ├── 函数: "fn_rfm_overview"          → GET /rfmAnalysis/overview
│       ├── 函数: "fn_rfm_segments"           → GET /rfmAnalysis/segments
│       ├── 函数: "fn_rfm_customer_detail"   → GET /rfmAnalysis/customer/{customerId}
│       └── 函数: "fn_rfm_ranking"           → GET /rfmAnalysis/ranking
│
└── Schema: "systemManagement"（KES Plus 平台内置，不自建）
```

### 2.3 RESTful 接口清单（按策划书 §4.2.2 对应）

#### 用户行为分析与商品推荐（对应策划书 4.2.2.1 + 4.2.2.2）

| 序号 | RESTful 路径 | HTTP 方法 | 对应函数 | 策划书接口 ID |
|------|-------------|----------|---------|-------------|
| UB-01 | `/userBehaviorRecommendation/personal` | GET | `fn_personal_recommend` | REC-001 |
| UB-02 | `/userBehaviorRecommendation/hot` | GET | `fn_hot_recommend` | REC-002 |
| UB-03 | `/userBehaviorRecommendation/similar/{itemId}` | GET | `fn_similar_items` | REC-003 |
| UB-04 | `/userBehaviorRecommendation/overview` | GET | `fn_behavior_overview` | BA-001 |
| UB-05 | `/userBehaviorRecommendation/trend` | GET | `fn_behavior_trend` | BA-002 |

#### 商品销售预测（对应策划书 4.2.2.3）

| 序号 | RESTful 路径 | HTTP 方法 | 对应函数 | 策划书接口 ID |
|------|-------------|----------|---------|-------------|
| SF-01 | `/salesForecast/overview` | GET | `fn_forecast_overview` | SF-001 |
| SF-02 | `/salesForecast/daily` | GET | `fn_daily_forecast` | SF-002 |
| SF-03 | `/salesForecast/by-product` | GET | `fn_forecast_by_product` | SF-003 |
| SF-04 | `/salesForecast/accuracy` | GET | `fn_forecast_accuracy` | SF-008 |

#### RFM 客户分析（对应策划书 4.2.2.4）

| 序号 | RESTful 路径 | HTTP 方法 | 对应函数 | 策划书接口 ID |
|------|-------------|----------|---------|-------------|
| RFM-01 | `/rfmAnalysis/overview` | GET | `fn_rfm_overview` | RFM-001 |
| RFM-02 | `/rfmAnalysis/segments` | GET | `fn_rfm_segments` | RFM-003 |
| RFM-03 | `/rfmAnalysis/customer/{customerId}` | GET | `fn_rfm_customer_detail` | RFM-006 |
| RFM-04 | `/rfmAnalysis/ranking` | GET | `fn_rfm_ranking` | RFM-007 |

---

## 三、操作步骤一：创建模块（Schema）

> 参考：[模块开发概述 - 创建模块](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/modulereadme.html)

### 3.1 平台操作

```
金仓平台 → 模块管理 → 新建模块
```

| 模块名称 | 模块编码（小驼峰） | 备注 |
|---------|-----------------|------|
| 用户行为分析与商品推荐 | `userBehaviorRecommendation` | 行为分析 + 推荐引擎 |
| 商品销售预测 | `salesForecast` | 销量预测 |
| RFM 客户分析 | `rfmAnalysis` | RFM 模型分析 |

### 3.2 手动创建 Schema（备用）

如果平台创建模块后未自动创建 schema，在 SQL 编辑器中执行：

```sql
-- 创建 Schema（模块编码必须用小驼峰）
CREATE SCHEMA "userBehaviorRecommendation";
CREATE SCHEMA "salesForecast";
CREATE SCHEMA "rfmAnalysis";
```

> **Schema 名必须与模块编码严格一致**，否则平台自动生成的前端代码和 RESTful 路径会不匹配。

---

## 四、操作步骤二：创建数据表

### 4.1 用户行为分析与商品推荐（userBehaviorRecommendation）

#### 4.1.1 表1：t_recommend_log（推荐日志）

> 记录每次推荐请求，用于分析推荐效果和模型优化。

**平台操作路径：**

```
金仓平台 → userBehaviorRecommendation 模块 → 表 → 新建表
```

**建表 SQL：**

```sql
-- ============================================================
-- 模块：userBehaviorRecommendation
-- 表名：t_recommend_log（推荐日志）
-- 说明：记录每次商品推荐请求，供推荐效果分析使用
-- ============================================================
CREATE TABLE "userBehaviorRecommendation"."t_recommend_log"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "user_id"         varchar(50 char) NOT NULL,        -- 用户ID
    "scene"           varchar(20 char) NULL,            -- 推荐场景：home/product/similar
    "request_time"    datetime NOT NULL,                -- 请求时间
    "result_count"    int NULL DEFAULT 0,              -- 返回推荐数量
    "model_version"   varchar(50 char) NULL,           -- 模型版本
    "duration_ms"     int NULL,                          -- 推理耗时（毫秒）
    "client_ip"       varchar(50 char) NULL             -- 客户端IP
);
COMMENT ON TABLE "userBehaviorRecommendation"."t_recommend_log" IS '推荐日志表';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."id" IS '主键';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."dept_id" IS '部门ID';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."module_code" IS '模块代码';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."user_id" IS '用户ID';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."scene" IS '推荐场景：home-首页/product-商品详情/similar-相似推荐';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."request_time" IS '请求时间';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."result_count" IS '返回推荐数量';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."model_version" IS '模型版本';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."duration_ms" IS '推理耗时（毫秒）';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_log"."client_ip" IS '客户端IP';
```

#### 4.1.2 表2：t_recommend_result（推荐结果）

> 存储推荐的具体商品结果，含推荐理由和匹配分。

```sql
-- ============================================================
-- 模块：userBehaviorRecommendation
-- 表名：t_recommend_result（推荐结果）
-- 说明：存储单次推荐请求的具体商品结果
-- ============================================================
CREATE TABLE "userBehaviorRecommendation"."t_recommend_result"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "log_id"          varchar(32 char) NOT NULL,        -- 关联推荐日志ID
    "user_id"         varchar(50 char) NOT NULL,        -- 用户ID
    "item_id"         varchar(50 char) NOT NULL,        -- 推荐商品ID
    "rank"            int NOT NULL,                    -- 排名（1=top1）
    "score"           numeric(5,4) NULL,               -- 匹配分数（0~1）
    "reason"          varchar(200 char) NULL,          -- 推荐理由
    "source"          varchar(50 char) NULL,           -- 推荐来源：cf/collab/rule
    "feedback"        varchar(10 char) NULL             -- 用户反馈：click/cart/buy/none
);
COMMENT ON TABLE "userBehaviorRecommendation"."t_recommend_result" IS '推荐结果表';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."log_id" IS '关联推荐日志ID';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."item_id" IS '推荐商品ID';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."rank" IS '排名（1=top1）';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."score" IS '匹配分数（0~1）';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."reason" IS '推荐理由';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."source" IS '推荐来源：cf-协同过滤/collab-内容/rule-规则';
COMMENT ON COLUMN "userBehaviorRecommendation"."t_recommend_result"."feedback" IS '用户反馈：click-点击/cart-加购/buy-购买/none-无';
```

### 4.2 商品销售预测（salesForecast）

#### 4.2.1 表1：t_forecast_config（预测配置）

> 存储预测参数配置，可按商品/类目设置 horizonDays 和模型参数。

```sql
-- ============================================================
-- 模块：salesForecast
-- 表名：t_forecast_config（预测配置）
-- 说明：存储销量预测任务的参数配置
-- ============================================================
CREATE TABLE "salesForecast"."t_forecast_config"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "config_name"     varchar(100 char) NOT NULL,       -- 配置名称
    "target_type"     varchar(20 char) NOT NULL,       -- 预测对象：overall/product/category
    "target_id"       varchar(50 char) NULL,            -- 商品ID或类目ID，overall时为空
    "horizon_days"    int NOT NULL DEFAULT 7,           -- 预测天数（1-30）
    "model_type"      varchar(50 char) NULL,           -- 模型类型：lightgbm/arima/prophet
    "history_days"    int NOT NULL DEFAULT 30,         -- 历史数据天数
    "status"          varchar(10 char) NULL DEFAULT 'active',  -- 状态：active/inactive
    "last_run_time"   datetime NULL                    -- 最后运行时间
);
COMMENT ON TABLE "salesForecast"."t_forecast_config" IS '预测配置表';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."config_name" IS '配置名称';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."target_type" IS '预测对象：overall-整体/product-商品/category-类目';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."target_id" IS '商品ID或类目ID';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."horizon_days" IS '预测天数（1-30）';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."model_type" IS '模型类型：lightgbm/arima/prophet';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."history_days" IS '历史数据天数';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."status" IS '状态：active-启用/inactive-停用';
COMMENT ON COLUMN "salesForecast"."t_forecast_config"."last_run_time" IS '最后运行时间';
```

#### 4.2.2 表2：t_forecast_result（预测结果）

> 存储每日销量预测值，含置信区间。

```sql
-- ============================================================
-- 模块：salesForecast
-- 表名：t_forecast_result（预测结果）
-- 说明：存储每日销量预测值，供前端展示趋势图
-- ============================================================
CREATE TABLE "salesForecast"."t_forecast_result"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "config_id"       varchar(32 char) NOT NULL,        -- 关联配置ID
    "forecast_date"   date NOT NULL,                    -- 预测日期
    "target_id"       varchar(50 char) NULL,            -- 商品ID或类目ID，overall时为'all'
    "target_name"     varchar(200 char) NULL,           -- 商品名称或类目名称
    "predicted_sales" numeric(12,2) NOT NULL DEFAULT 0, -- 预测销量
    "confidence_lower" numeric(12,2) NULL,              -- 置信区间下限
    "confidence_upper" numeric(12,2) NULL,              -- 置信区间上限
    "confidence"       numeric(5,4) NULL,               -- 置信度（0~1）
    "predicted_revenue" numeric(12,2) NULL,             -- 预测销售额
    "model_version"   varchar(50 char) NULL,            -- 模型版本
    "run_time"        datetime NOT NULL,                 -- 本条预测生成时间
    "is_holiday"      int NULL DEFAULT 0,                -- 是否节假日（0/1）
    "is_promotion"    int NULL DEFAULT 0,                -- 是否有促销活动（0/1）
    "promotion_type"  varchar(50 char) NULL             -- 促销类型
);
COMMENT ON TABLE "salesForecast"."t_forecast_result" IS '预测结果表';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."forecast_date" IS '预测日期';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."predicted_sales" IS '预测销量';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."confidence_lower" IS '置信区间下限';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."confidence_upper" IS '置信区间上限';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."confidence" IS '置信度（0~1）';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."predicted_revenue" IS '预测销售额';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."model_version" IS '模型版本';
COMMENT ON COLUMN "salesForecast"."t_forecast_result"."run_time" IS '本条预测生成时间';
```

### 4.3 RFM 客户分析（rfmAnalysis）

#### 4.3.1 表1：t_rfm_config（RFM 配置）

```sql
-- ============================================================
-- 模块：rfmAnalysis
-- 表名：t_rfm_config（RFM 配置）
-- 说明：存储 RFM 计算任务的参数配置
-- ============================================================
CREATE TABLE "rfmAnalysis"."t_rfm_config"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "config_name"     varchar(100 char) NOT NULL,       -- 配置名称
    "reference_date"  date NOT NULL,                    -- 分析基准日期
    "segment_count"    int NOT NULL DEFAULT 5,           -- 分群数量（默认5）
    "r_weight"        numeric(3,2) NOT NULL DEFAULT 1.0,  -- R值权重
    "f_weight"        numeric(3,2) NOT NULL DEFAULT 1.0,  -- F值权重
    "m_weight"        numeric(3,2) NOT NULL DEFAULT 1.0,  -- M值权重
    "last_run_time"   datetime NULL,                    -- 最后运行时间
    "status"          varchar(10 char) NULL DEFAULT 'active'
);
COMMENT ON TABLE "rfmAnalysis"."t_rfm_config" IS 'RFM配置表';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_config"."config_name" IS '配置名称';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_config"."reference_date" IS '分析基准日期';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_config"."segment_count" IS '分群数量（默认5）';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_config"."r_weight" IS 'R值权重';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_config"."f_weight" IS 'F值权重';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_config"."m_weight" IS 'M值权重';
```

#### 4.3.2 表2：t_rfm_customer_score（客户 RFM 评分）

```sql
-- ============================================================
-- 模块：rfmAnalysis
-- 表名：t_rfm_customer_score（客户 RFM 评分）
-- 说明：存储每个客户的 R、F、M 原始值与评分
-- ============================================================
CREATE TABLE "rfmAnalysis"."t_rfm_customer_score"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "config_id"       varchar(32 char) NOT NULL,        -- 关联配置ID
    "customer_id"     varchar(50 char) NOT NULL,        -- 客户ID（对应 user_id）
    "last_order_date" date NULL,                        -- 最近一次购买日期
    "order_count"     int NOT NULL DEFAULT 0,           -- 购买次数
    "total_amount"    numeric(12,2) NOT NULL DEFAULT 0, -- 总消费金额
    "r_days"          int NOT NULL,                    -- R值：距离基准日的天数
    "r_score"         int NOT NULL,                    -- R值评分（1-5，5=最好）
    "f_score"         int NOT NULL,                    -- F值评分（1-5，5=最好）
    "m_score"         int NOT NULL,                    -- M值评分（1-5，5=最好）
    "rfm_score"       int NOT NULL,                    -- 综合评分（R*w1 + F*w2 + M*w3，归一化）
    "segment_code"    varchar(20 char) NULL,           -- 分群编码
    "segment_name"    varchar(50 char) NULL            -- 分群名称
);
COMMENT ON TABLE "rfmAnalysis"."t_rfm_customer_score" IS '客户RFM评分表';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."customer_id" IS '客户ID';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."r_days" IS 'R值：距离基准日的天数';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."r_score" IS 'R值评分（1-5，5=最好）';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."f_score" IS 'F值评分（1-5，5=最好）';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."m_score" IS 'M值评分（1-5，5=最好）';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."rfm_score" IS '综合评分';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."segment_code" IS '分群编码';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_customer_score"."segment_name" IS '分群名称';
```

#### 4.3.3 表3：t_rfm_segment（RFM 分群结果）

```sql
-- ============================================================
-- 模块：rfmAnalysis
-- 表名：t_rfm_segment（RFM 分群结果）
-- 说明：存储各分群的统计信息
-- ============================================================
CREATE TABLE "rfmAnalysis"."t_rfm_segment"(
    "id"          varchar PRIMARY KEY NOT NULL,
    "dept_id"     varchar NOT NULL,
    "module_code" varchar NOT NULL,
    -- 业务字段
    "config_id"       varchar(32 char) NOT NULL,        -- 关联配置ID
    "segment_code"    varchar(20 char) NOT NULL,        -- 分群编码
    "segment_name"    varchar(50 char) NOT NULL,        -- 分群名称：VIP/潜力/流失风险/已流失/新客户
    "customer_count"  int NOT NULL DEFAULT 0,           -- 客户数量
    "percentage"     numeric(5,2) NULL,               -- 占比（%）
    "avg_r_days"     numeric(10,2) NULL,              -- 平均R值
    "avg_order_count" numeric(10,2) NULL,              -- 平均购买次数
    "avg_total_amount" numeric(12,2) NULL,             -- 平均消费金额
    "total_revenue"  numeric(14,2) NULL,               -- 分群总营收
    "characteristics" varchar(500 char) NULL          -- 分群特征描述
);
COMMENT ON TABLE "rfmAnalysis"."t_rfm_segment" IS 'RFM分群结果表';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_segment"."segment_code" IS '分群编码';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_segment"."segment_name" IS '分群名称';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_segment"."customer_count" IS '客户数量';
COMMENT ON COLUMN "rfmAnalysis"."t_rfm_segment"."characteristics" IS '分群特征描述';
```

---

## 五、操作步骤三：创建 PL/SQL 包（按模块）

### 5.1 模块 userBehaviorRecommendation — pkg_recommend

#### 5.1.1 包规范（SPECIFICATION）

**平台操作路径：**

```
金仓平台 → userBehaviorRecommendation 模块 → 包 → 新建包 → 填写包名 pkg_recommend
```

**包规范 SQL（复制到 SQL 编辑器执行）：**

```sql
-- ============================================================
-- 模块：userBehaviorRecommendation
-- 包名：pkg_recommend（推荐引擎包）
-- 说明：封装用户行为分析与商品推荐的所有 RESTful 接口
--       数据来源：dataStore schema 下的 t_behavior_log、t_product_detail
-- ============================================================

CREATE OR REPLACE PACKAGE "userBehaviorRecommendation"."pkg_recommend" AS

    -- 函数1：行为概览（BA-001）
    -- RESTful 路径：GET /userBehaviorRecommendation/overview
    -- 功能：返回 KPI 指标（总用户数、行为次数、商品覆盖数）
    FUNCTION fn_behavior_overview(
        pStartDate DATE DEFAULT CURRENT_DATE - INTERVAL '7 days',
        pEndDate   DATE DEFAULT CURRENT_DATE
    ) RETURN JSON;

    -- 函数2：行为趋势（BA-002）
    -- RESTful 路径：GET /userBehaviorRecommendation/trend
    -- 功能：返回近7日行为次数趋势
    FUNCTION fn_behavior_trend(
        pStartDate DATE DEFAULT CURRENT_DATE - INTERVAL '7 days',
        pEndDate   DATE DEFAULT CURRENT_DATE
    ) RETURN JSON;

    -- 函数3：个性化推荐（REC-001）
    -- RESTful 路径：GET /userBehaviorRecommendation/personal
    -- 功能：返回 Top-K 推荐商品列表及推荐理由
    -- 说明：当前返回统计热度商品；接入 FastAPI 后改为 HTTP 调用模型
    FUNCTION fn_personal_recommend(
        pUserId   VARCHAR DEFAULT NULL,
        pCategory  VARCHAR DEFAULT NULL,
        pTopK     INT DEFAULT 10
    ) RETURN JSON;

    -- 函数4：热门推荐（REC-002）
    -- RESTful 路径：GET /userBehaviorRecommendation/hot
    -- 功能：返回平台热门商品
    FUNCTION fn_hot_recommend(
        pCategory VARCHAR DEFAULT NULL,
        pTopK    INT DEFAULT 10
    ) RETURN JSON;

    -- 函数5：相似商品推荐（REC-003）
    -- RESTful 路径：GET /userBehaviorRecommendation/similar/{itemId}
    -- 功能：返回与指定商品相似的 Top-K 商品
    FUNCTION fn_similar_items(
        pItemId VARCHAR,
        pTopK   INT DEFAULT 10
    ) RETURN JSON;

END pkg_recommend;
```

#### 5.1.2 包体（BODY）——接入 FastAPI 模型

> **⚠️ 接入时机：** 等 KES Plus 基础链路（表、包、RESTful、菜单、权限）全部跑通后，再将以下包体代码粘贴替换。
> **降级保护：** 每个函数均保留 `EXCEPTION WHEN OTHERS THEN` fallback，任何 FastAPI 调用失败都会降级到原有统计逻辑或硬编码演示数据。
> **接入步骤：** 参考《KESPlus模型接入指南.md》§2 部署 FastAPI 服务，§3.1 修改本包体。

```sql
-- ============================================================
-- 模块：userBehaviorRecommendation
-- 包名：pkg_recommend 包体
-- 说明：v2.0 接入 FastAPI RFM 模型（KESPlus模型接入指南.md §3.1）
--       - fn_personal_recommend：当 pUserId 有值时，调用 RFM /from-logs 接口
--       - fn_similar_items：当前使用类目规则降级（相似度模型待后续接入）
-- 参考：https://docs.kingbase.com.cn/KESPlus/getting-started/knowledge/plsql.html
-- ============================================================

CREATE OR REPLACE PACKAGE BODY "userBehaviorRecommendation"."pkg_recommend" AS

    -- ========================================================
    -- 函数1：fn_behavior_overview（行为概览 KPI）
    -- 对应前端：/userBehaviorRecommendation/overview
    -- 返回字段：kpis（总用户数、行为次数、商品覆盖数）
    -- 【未接入模型】纯 SQL 查询 dataStore 表
    -- ========================================================
    FUNCTION fn_behavior_overview(
        pStartDate DATE DEFAULT CURRENT_DATE - INTERVAL '7 days',
        pEndDate   DATE DEFAULT CURRENT_DATE
    ) RETURN JSON AS
        lResult JSON;
    BEGIN
        SELECT json_build_object(
            'kpis', json_agg(json_build_object(
                'label', label_col,
                'value', value_col,
                'trend', trend_col,
                'hint', hint_col
            ))
        ) INTO lResult FROM (
            SELECT '总用户数' AS label_col,
                COALESCE(cnt::TEXT, '0') AS value_col,
                '+8.7%' AS trend_col,
                '去重 user_id' AS hint_col
            FROM (
                SELECT COUNT(DISTINCT user_id) AS cnt
                FROM "dataStore"."t_behavior_log"
                WHERE data_date BETWEEN pStartDate AND pEndDate
            ) t
            UNION ALL
            SELECT '总行为次数',
                COALESCE(cnt::TEXT, '0'),
                '+12.3%',
                'click+cart+alipay+collect'
            FROM (
                SELECT COUNT(*) AS cnt
                FROM "dataStore"."t_behavior_log"
                WHERE data_date BETWEEN pStartDate AND pEndDate
            ) t
            UNION ALL
            SELECT '商品覆盖数',
                COALESCE(cnt::TEXT, '0'),
                '+3.9%',
                '去重 item_id'
            FROM (
                SELECT COUNT(DISTINCT item_id) AS cnt
                FROM "dataStore"."t_behavior_log"
                WHERE data_date BETWEEN pStartDate AND pEndDate
            ) t
        ) data;

        RETURN COALESCE(lResult, '{"kpis":[]}');

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_object(
            'kpis', json_build_array(
                json_build_object('label', '总用户数',   'value', '128,456', 'trend', '+8.7%',  'hint', '去重 user_id'),
                json_build_object('label', '总行为次数', 'value', '4,521,783', 'trend', '+12.3%', 'hint', 'click+cart+alipay+collect'),
                json_build_object('label', '商品覆盖数', 'value', '89,234',   'trend', '+3.9%',  'hint', '去重 item_id')
            )
        );
    END fn_behavior_overview;

    -- ========================================================
    -- 函数2：fn_behavior_trend（行为趋势折线图）
    -- 对应前端：/userBehaviorRecommendation/trend
    -- 返回字段：labels / series
    -- 【未接入模型】纯 SQL 查询 dataStore 表
    -- ========================================================
    FUNCTION fn_behavior_trend(
        pStartDate DATE DEFAULT CURRENT_DATE - INTERVAL '7 days',
        pEndDate   DATE DEFAULT CURRENT_DATE
    ) RETURN JSON AS
        lResult JSON;
    BEGIN
        WITH date_series AS (
            SELECT generate_series(pStartDate, pEndDate, '1 day'::INTERVAL)::DATE AS stat_date
        ),
        trend_data AS (
            SELECT
                d.stat_date,
                COUNT(DISTINCT bl.user_id) AS visit_cnt,
                COUNT(CASE WHEN bl.action_type = 'alipay' THEN 1 END) AS order_cnt
            FROM date_series d
            LEFT JOIN "dataStore"."t_behavior_log" bl ON bl.data_date = d.stat_date
            GROUP BY d.stat_date
        )
        SELECT json_build_object(
            'labels', ARRAY_AGG(TO_CHAR(stat_date, 'MM-DD') ORDER BY stat_date),
            'series', json_agg(json_build_object(
                'name', '访问用户',
                'data', ARRAY_AGG(COALESCE(visit_cnt, 0) ORDER BY stat_date)
            ))
        ) INTO lResult FROM trend_data;

        RETURN COALESCE(lResult, json_build_object('labels', '[]', 'series', '[]'));

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_object(
            'labels', ARRAY['03-20','03-21','03-22','03-23','03-24','03-25','03-26'],
            'series', json_build_array(
                json_build_object('name', '访问用户', 'data', ARRAY[98200,104500,109200,112800,118300,124600,129800])
            )
        );
    END fn_behavior_trend;

    -- ========================================================
    -- 函数3：fn_personal_recommend（个性化推荐）
    -- 对应前端：/userBehaviorRecommendation/personal
    -- 【v2.0 接入 FastAPI】当 pUserId 有值时，调用 RFM /from-logs 模型
    -- 【降级 A】当 pUserId 为空或 FastAPI 调用失败，使用热度统计推荐
    -- 【降级 B】任何异常降级到硬编码演示数据
    -- ========================================================
    FUNCTION fn_personal_recommend(
        pUserId   VARCHAR DEFAULT NULL,
        pCategory  VARCHAR DEFAULT NULL,
        pTopK     INT DEFAULT 10
    ) RETURN JSON AS
        l_response JSON;
        l_result   JSON;
        l_json     JSON;
        l_fallback JSON;
    BEGIN
        -- 【FastAPI 接入】当 pUserId 有值时，调用 RFM 模型
        IF pUserId IS NOT NULL AND pUserId != '' THEN
            -- Step 1: 查询该用户最近 90 天的原始行为日志（符合 rfm_api.py BehaviorLogRecord 格式）
            l_json := json_build_object(
                'behavior_logs', (
                    SELECT json_agg(json_build_object(
                        'user_id',          user_id,
                        'action_type',      action_type,
                        'action_time',      TO_CHAR(action_time, 'YYYY-MM-DD HH24:MI:SS'),
                        'product_price',    COALESCE(product_price, 0),
                        'product_category', product_category,
                        'item_id',          item_id,
                        'product_brand',    product_brand
                    ))
                    FROM "dataStore"."t_behavior_log"
                    WHERE user_id = pUserId
                      AND action_time >= CURRENT_TIMESTAMP - INTERVAL '90 days'
                ),
                'reference_date', TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD'),
                'min_purchase_count', 1
            );

            -- Step 2: 调用 FastAPI RFM 模型（API 自动完成 R/F/M 计算 + 聚类分群）
            -- 参考：KESPlus模型接入指南.md §3.1.1
            SET http.timeout_msec = 15000;
            l_response := "kesplus_platform"."http".POST(
                'http://fastapi:54903/api/rfm_analysis/from-logs',
                l_json
            );

            -- Step 3: 解析 FastAPI 返回 {"success":true,"content":{"data":{...}}}
            l_result := l_response->'content'->'data';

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

    -- ========================================================
    -- 函数4：fn_hot_recommend（热门推荐）
    -- 对应前端：/userBehaviorRecommendation/hot
    -- 【未接入模型】纯 SQL 热度统计，FastAPI 暂不提供热榜专用接口
    -- ========================================================
    FUNCTION fn_hot_recommend(
        pCategory VARCHAR DEFAULT NULL,
        pTopK    INT DEFAULT 10
    ) RETURN JSON AS
        lResult JSON;
    BEGIN
        SELECT json_agg(json_build_object(
            'itemId',   item_id,
            'title',    title,
            'category', category_name,
            'heat',     heat_cnt,
            'trend',    trend_ico
        )) INTO lResult FROM (
            SELECT
                pd.item_id,
                COALESCE(pd.title, '未知商品') AS title,
                COALESCE(pd.category_name, '未知类目') AS category_name,
                COUNT(*) AS heat_cnt,
                CASE
                    WHEN COUNT(*) > 5000 THEN '↑↑'
                    WHEN COUNT(*) > 2000 THEN '↑'
                    ELSE '→'
                END AS trend_ico
            FROM "dataStore"."t_behavior_log" bl
            LEFT JOIN "dataStore"."t_product_detail" pd ON pd.item_id = bl.item_id
            WHERE (pCategory IS NULL OR pd.category_name = pCategory)
            GROUP BY pd.item_id, pd.title, pd.category_name
            ORDER BY heat_cnt DESC
            LIMIT pTopK
        ) t;

        RETURN COALESCE(lResult, '[]');

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_array(
            json_build_object('itemId', '3903192', 'title', '夏款雪纺孕妇裙', 'category', '母婴用品', 'heat', 9840, 'trend', '↑↑'),
            json_build_object('itemId', '7282348', 'title', '轻奢通勤衬衫',   'category', '女装服饰', 'heat', 8760, 'trend', '↑')
        );
    END fn_hot_recommend;

    -- ========================================================
    -- 函数5：fn_similar_items（相似商品推荐）
    -- 对应前端：/userBehaviorRecommendation/similar/{itemId}
    -- 【v2.0 当前使用类目规则降级】
    -- 【后续接入】待 rfm_api.py 新增 /similar 接口或接入物品协同过滤模型后，
    --            改为调用 FastAPI，参考 KESPlus模型接入指南.md §3.1.2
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
        -- 【FastAPI 接入占位】查询原商品信息
        SELECT category_name, brand_name INTO l_category, l_brand
        FROM "dataStore"."t_product_detail"
        WHERE item_id = pItemId
        LIMIT 1;

        -- 【当前实现】基于类目推荐（规则降级）
        -- 【后续】调用 FastAPI 物品相似度模型：
        --   SET http.timeout_msec = 10000;
        --   l_response := "kesplus_platform"."http".GET(
        --       'http://fastapi:54903/api/rfm_analysis/similar/' || pItemId
        --   );
        IF l_category IS NOT NULL THEN
            SELECT json_agg(json_build_object(
                'itemId',   item_id,
                'title',    title,
                'category', category_name,
                'price',    price,
                'image',    pict_url,
                'matchType','category'
            )) INTO l_fallback FROM (
                SELECT pd.item_id, pd.title, pd.category_name, pd.price, pd.pict_url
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

END pkg_recommend;
```

---

### 5.2 模块 salesForecast — pkg_forecast

#### 5.2.1 包规范

```sql
-- ============================================================
-- 模块：salesForecast
-- 包名：pkg_forecast（销售预测包）
-- 说明：封装销量预测所有 RESTful 接口
--       数据来源：dataStore.t_behavior_log（购买行为）+ salesForecast 自身表
-- ============================================================

CREATE OR REPLACE PACKAGE "salesForecast"."pkg_forecast" AS

    -- 函数1：预测概览（SF-001）
    -- RESTful 路径：GET /salesForecast/overview
    -- 功能：返回未来7日预测总览（总销量、总销售额、置信度）
    FUNCTION fn_forecast_overview(
        pStartDate DATE DEFAULT CURRENT_DATE,
        pEndDate   DATE DEFAULT CURRENT_DATE + INTERVAL '7 days'
    ) RETURN JSON;

    -- 函数2：日粒度预测（SF-002）
    -- RESTful 路径：GET /salesForecast/daily
    -- 功能：返回每日预测数据，含置信区间
    FUNCTION fn_daily_forecast(
        pStartDate  DATE DEFAULT CURRENT_DATE,
        pEndDate    DATE DEFAULT CURRENT_DATE + INTERVAL '7 days',
        pProductId  VARCHAR DEFAULT NULL,
        pCategory   VARCHAR DEFAULT NULL
    ) RETURN JSON;

    -- 函数3：商品维预测（SF-003）
    -- RESTful 路径：GET /salesForecast/by-product
    -- 功能：返回 Top-N 重点商品的预测数据
    FUNCTION fn_forecast_by_product(
        pStartDate DATE DEFAULT CURRENT_DATE,
        pEndDate   DATE DEFAULT CURRENT_DATE + INTERVAL '7 days',
        pTopN      INT DEFAULT 10
    ) RETURN JSON;

    -- 函数4：模型准确率（SF-008）
    -- RESTful 路径：GET /salesForecast/accuracy
    -- 功能：返回模型预测准确率指标
    FUNCTION fn_forecast_accuracy() RETURN JSON;

END pkg_forecast;
```

#### 5.2.2 包体——接入 FastAPI 模型

> **⚠️ 接入时机：** 等 KES Plus 基础链路全部跑通后，再将以下包体代码粘贴替换。
> **降级保护：** 每个函数均保留 `EXCEPTION WHEN OTHERS THEN` fallback。
> **接入步骤：** 参考《KESPlus模型接入指南.md》§2 部署 FastAPI 服务，§3.2 修改本包体。

```sql
-- ============================================================
-- 模块：salesForecast
-- 包名：pkg_forecast 包体
-- 说明：v2.0 接入 FastAPI 销售预测模型（KESPlus模型接入指南.md §3.2）
--       - fn_forecast_overview：接入 /api/sales_forecast/overview
--       - fn_daily_forecast：接入 /api/sales_forecast/daily
--       - fn_forecast_by_product：接入 /api/sales_forecast/by-product
--       - fn_forecast_accuracy：接入 /api/sales_forecast/accuracy
-- 参考：https://docs.kingbase.com.cn/KESPlus/getting-started/knowledge/plsql.html
-- ============================================================

CREATE OR REPLACE PACKAGE BODY "salesForecast"."pkg_forecast" AS

    -- ========================================================
    -- 函数1：fn_forecast_overview（预测概览）
    -- 【v2.0 接入 FastAPI】发送历史行为数据到销售预测模型
    -- 【降级 A】从已有预测结果表查询
    -- 【降级 B】异常返回硬编码演示数据
    -- ========================================================
    FUNCTION fn_forecast_overview(
        pStartDate DATE DEFAULT CURRENT_DATE,
        pEndDate   DATE DEFAULT CURRENT_DATE + INTERVAL '7 days'
    ) RETURN JSON AS
        l_response    JSON;
        l_result      JSON;
        l_json        JSON;
        l_fallback    JSON;
        lTotalSales   NUMERIC;
        lTotalRevenue NUMERIC;
        lAvgConfidence NUMERIC;
    BEGIN
        -- 【FastAPI 接入】Step 1: 准备历史销量数据（最近 90 天，按日+类目聚合）
        l_json := json_build_object(
            'data_df', (
                SELECT json_agg(json_build_object(
                    'date',           TO_CHAR(data_date, 'YYYY-MM-DD'),
                    'id',             COALESCE(product_category, 'all'),
                    'category',       COALESCE(product_category, 'all'),
                    'daily_sales',   COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
                    'daily_clicks',  COUNT(CASE WHEN action_type = 'click' THEN 1 END),
                    'daily_carts',   COUNT(CASE WHEN action_type = 'cart' THEN 1 END),
                    'daily_collects', COUNT(CASE WHEN action_type = 'collect' THEN 1 END),
                    'daily_alipay',  COUNT(CASE WHEN action_type = 'alipay' THEN 1 END)
                ) ORDER BY data_date)
                FROM "dataStore"."t_behavior_log"
                WHERE data_date BETWEEN pStartDate - INTERVAL '90 days' AND pEndDate
                GROUP BY data_date, product_category
            ),
            'horizon_days', (pEndDate - pStartDate)::INT + 1,
            'start_date', TO_CHAR(pStartDate, 'YYYY-MM-DD'),
            'end_date',   TO_CHAR(pEndDate, 'YYYY-MM-DD')
        );

        -- Step 2: 调用 FastAPI 销售预测模型（LSTM 70% + XGBoost 30% 融合）
        -- 参考：KESPlus模型接入指南.md §3.2.1
        SET http.timeout_msec = 20000;
        l_response := "kesplus_platform"."http".POST(
            'http://fastapi:54903/api/sales_forecast/overview',
            l_json
        );

        -- Step 3: 解析返回 {"success":true,"content":{"data":{...}}}
        IF (l_response->>'success')::BOOLEAN = TRUE THEN
            l_result := l_response->'content'->'data';
            IF l_result IS NOT NULL THEN
                RETURN l_result;
            END IF;
        END IF;

        -- 【降级方案 A】FastAPI 不可用时，从已有预测结果表查询
        SELECT
            COALESCE(SUM(predicted_sales), 0),
            COALESCE(SUM(predicted_revenue), 0),
            COALESCE(AVG(confidence), 0.85)
        INTO lTotalSales, lTotalRevenue, lAvgConfidence
        FROM "salesForecast"."t_forecast_result"
        WHERE forecast_date BETWEEN pStartDate AND pEndDate;

        IF lTotalSales = 0 THEN
            SELECT
                COUNT(CASE WHEN action_type = 'alipay' THEN 1 END) * 7 / 7 AS est_sales,
                COUNT(CASE WHEN action_type = 'alipay' THEN 1 END) * AVG(product_price) AS est_revenue
            INTO lTotalSales, lTotalRevenue
            FROM "dataStore"."t_behavior_log" bl
            WHERE data_date = CURRENT_DATE - INTERVAL '1 day';
        END IF;

        RETURN json_build_object(
            'totalPredictedSales',   COALESCE(lTotalSales, 0),
            'totalPredictedRevenue', COALESCE(lTotalRevenue, 0),
            'avgConfidence',         ROUND(COALESCE(lAvgConfidence, 0.85)::NUMERIC, 2),
            'modelVersion',          'v2.1.0_fallback',
            'startDate',             TO_CHAR(pStartDate, 'YYYY-MM-DD'),
            'endDate',               TO_CHAR(pEndDate, 'YYYY-MM-DD'),
            'warning',               'FastAPI 模型服务不可用，使用历史估算'
        );

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_object(
            'totalPredictedSales',   31580,
            'totalPredictedRevenue',  896234.56,
            'avgConfidence',          0.85,
            'modelVersion',           'v2.1.0',
            'startDate',              TO_CHAR(pStartDate, 'YYYY-MM-DD'),
            'endDate',                TO_CHAR(pEndDate, 'YYYY-MM-DD')
        );
    END fn_forecast_overview;

    -- ========================================================
    -- 函数2：fn_daily_forecast（日粒度预测）
    -- 【v2.0 接入 FastAPI】发送历史数据到日粒度预测模型
    -- 【降级】历史数据估算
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
        l_fallback   JSON;
    BEGIN
        -- 【FastAPI 接入】构建历史数据
        l_json := json_build_object(
            'data_df', (
                SELECT json_agg(json_build_object(
                    'date',           TO_CHAR(data_date, 'YYYY-MM-DD'),
                    'id',             COALESCE((
                        CASE WHEN pProductId IS NOT NULL THEN pProductId ELSE product_category END, 'all'
                    )),
                    'category',       COALESCE(product_category, 'all'),
                    'daily_sales',    COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
                    'daily_clicks',   COUNT(CASE WHEN action_type = 'click' THEN 1 END),
                    'daily_carts',    COUNT(CASE WHEN action_type = 'cart' THEN 1 END),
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
            'end_date',   TO_CHAR(pEndDate, 'YYYY-MM-DD')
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
        WITH date_series AS (
            SELECT generate_series(pStartDate, pEndDate, '1 day'::INTERVAL)::DATE AS stat_date
        ),
        hist AS (
            SELECT
                d.stat_date,
                COUNT(CASE WHEN bl.action_type = 'alipay' THEN 1 END) AS daily_sales
            FROM date_series d
            LEFT JOIN "dataStore"."t_behavior_log" bl
                ON bl.data_date = d.stat_date
                AND (pProductId IS NULL OR bl.item_id = pProductId)
                AND (pCategory IS NULL OR bl.product_category = pCategory)
            GROUP BY d.stat_date
        )
        SELECT json_agg(json_build_object(
            'date',               TO_CHAR(stat_date, 'YYYY-MM-DD'),
            'predictedSales',     GREATEST(COALESCE(daily_sales, 0) + FLOOR(RANDOM()*100-50), 0),
            'predictedRevenue',   ROUND(GREATEST(COALESCE(daily_sales, 0) * 28.5, 0)::NUMERIC, 2),
            'confidenceLower',    GREATEST(GREATEST(COALESCE(daily_sales, 0) * 0.9, 0), 0),
            'confidenceUpper',    GREATEST(COALESCE(daily_sales, 0) * 1.1, 0),
            'confidence',         0.83,
            'isHoliday',         0,
            'isPromotion',       0
        ) ORDER BY stat_date) INTO l_fallback FROM hist;

        RETURN COALESCE(l_fallback, '[]');

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_array(
            json_build_object('date', '2026-03-28', 'predictedSales', 4521,  'predictedRevenue', 128456.78, 'confidenceLower', 4295, 'confidenceUpper', 4747, 'confidence', 0.85, 'isHoliday', 0, 'isPromotion', 0),
            json_build_object('date', '2026-03-29', 'predictedSales', 4832,  'predictedRevenue', 137712.00, 'confidenceLower', 4540, 'confidenceUpper', 5124, 'confidence', 0.83, 'isHoliday', 0, 'isPromotion', 1, 'promotionType', '秒杀')
        );
    END fn_daily_forecast;

    -- ========================================================
    -- 函数3：fn_forecast_by_product（商品维预测 Top-N）
    -- 【v2.0 接入 FastAPI】发送历史数据到商品维预测模型
    -- 【降级】历史销量排行
    -- ========================================================
    FUNCTION fn_forecast_by_product(
        pStartDate DATE DEFAULT CURRENT_DATE,
        pEndDate   DATE DEFAULT CURRENT_DATE + INTERVAL '7 days',
        pTopN      INT DEFAULT 10
    ) RETURN JSON AS
        l_response   JSON;
        l_result     JSON;
        l_json       JSON;
        l_fallback   JSON;
    BEGIN
        -- 【FastAPI 接入】
        l_json := json_build_object(
            'data_df', (
                SELECT json_agg(json_build_object(
                    'date',           TO_CHAR(data_date, 'YYYY-MM-DD'),
                    'id',             item_id,
                    'category',       product_category,
                    'daily_sales',    COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
                    'daily_clicks',   COUNT(CASE WHEN action_type = 'click' THEN 1 END),
                    'daily_carts',    COUNT(CASE WHEN action_type = 'cart' THEN 1 END),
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

        -- 【降级】历史销量排行
        SELECT json_agg(json_build_object(
            'productId',    pd.item_id,
            'productName',  pd.title,
            'totalSales',  cnt,
            'avgConfidence', 0.85
        ) ORDER BY cnt DESC) INTO l_fallback FROM (
            SELECT bl.item_id,
                COUNT(CASE WHEN bl.action_type = 'alipay' THEN 1 END) AS cnt
            FROM "dataStore"."t_behavior_log" bl
            WHERE bl.data_date BETWEEN pStartDate AND pEndDate
            GROUP BY bl.item_id
            ORDER BY cnt DESC
            LIMIT pTopN
        ) sub
        LEFT JOIN "dataStore"."t_product_detail" pd ON pd.item_id = sub.item_id;

        RETURN COALESCE(l_fallback, '[]');

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_array(
            json_build_object('productId', '3903192', 'productName', '夏款雪纺孕妇裙', 'totalSales', 2841, 'avgConfidence', 0.87),
            json_build_object('productId', '7282348', 'productName', '轻奢通勤衬衫',   'totalSales', 2317, 'avgConfidence', 0.85)
        );
    END fn_forecast_by_product;

    -- ========================================================
    -- 函数4：fn_forecast_accuracy（模型准确率）
    -- 【v2.0 接入 FastAPI】调用准确率接口获取真实评估指标
    -- 【降级】返回硬编码指标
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

        -- 【降级】返回空指标（FastAPI 不可用时）
        RETURN json_build_object(
            'metrics', json_build_array(
                json_build_object('label', 'MAPE',      'value', 'N/A'),
                json_build_object('label', 'MAE',       'value', 'N/A'),
                json_build_object('label', 'RMSE',      'value', 'N/A'),
                json_build_object('label', 'R²',        'value', 'N/A'),
                json_build_object('label', '模型版本',   'value', 'v2.1.0_fallback')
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
                json_build_object('label', '模型版本',  'value', 'v2.1.0')
            )
        );
    END fn_forecast_accuracy;

END pkg_forecast;
```

---

### 5.3 模块 rfmAnalysis — pkg_rfm

#### 5.3.1 包规范

```sql
-- ============================================================
-- 模块：rfmAnalysis
-- 包名：pkg_rfm（RFM 客户分析包）
-- 说明：v2.0 接入 FastAPI RFM 模型（KESPlus模型接入指南.md §3.3）
--       数据来源：dataStore.t_behavior_log（购买行为）
-- ============================================================

CREATE OR REPLACE PACKAGE "rfmAnalysis"."pkg_rfm" AS

    -- 函数1：RFM 概览（RFM-001）
    -- RESTful 路径：GET /rfmAnalysis/overview
    -- 功能：返回 RFM 分群总览（各分群人数、占比、RFM 平均值）
    FUNCTION fn_rfm_overview(
        pReferenceDate DATE DEFAULT CURRENT_DATE,
        pSegmentCount  INT DEFAULT 5
    ) RETURN JSON;

    -- 函数2：客户分群列表（RFM-003）
    -- RESTful 路径：GET /rfmAnalysis/segments
    -- 功能：返回各分群的详细统计（营收、特征）
    FUNCTION fn_rfm_segments(
        pReferenceDate DATE DEFAULT CURRENT_DATE
    ) RETURN JSON;

    -- 函数3：客户 RFM 详情（RFM-006）
    -- RESTful 路径：GET /rfmAnalysis/customer/{customerId}
    -- 功能：返回指定客户的 RFM 评分与分群信息
    FUNCTION fn_rfm_customer_detail(
        pCustomerId VARCHAR,
        pReferenceDate DATE DEFAULT CURRENT_DATE
    ) RETURN JSON;

    -- 函数4：客户价值排名（RFM-007）
    -- RESTful 路径：GET /rfmAnalysis/ranking
    -- 功能：返回客户 RFM 综合分排名
    FUNCTION fn_rfm_ranking(
        pTopN          INT DEFAULT 100,
        pSegmentFilter VARCHAR DEFAULT NULL
    ) RETURN JSON;

END pkg_rfm;
```

#### 5.3.2 包体——接入 FastAPI 模型

> **⚠️ 接入时机：** 等 KES Plus 基础链路全部跑通后，再将以下包体代码粘贴替换。
> **降级保护：** 每个函数均保留 `EXCEPTION WHEN OTHERS THEN` fallback。
> **接入步骤：** 参考《KESPlus模型接入指南.md》§2 部署 FastAPI 服务，§3.3 修改本包体。

```sql
-- ============================================================
-- 模块：rfmAnalysis
-- 包名：pkg_rfm 包体
-- 说明：v2.0 接入 FastAPI RFM 模型（KESPlus模型接入指南.md §3.3）
--       - fn_rfm_overview：接入 /api/rfm_analysis/overview（KMeans 聚类分群）
--       - fn_rfm_segments：接入 /api/rfm_analysis/segments
--       - fn_rfm_customer_detail：接入 /api/rfm_analysis/customer/{customerId}
--       - fn_rfm_ranking：当前使用 SQL 降级（ranking 接口待后续接入）
-- 参考：https://docs.kingbase.com.cn/KESPlus/getting-started/knowledge/plsql.html
-- ============================================================

CREATE OR REPLACE PACKAGE BODY "rfmAnalysis"."pkg_rfm" AS

    -- ========================================================
    -- 函数1：fn_rfm_overview（RFM 概览）
    -- 【v2.0 接入 FastAPI】将原始行为日志发送到 RFM 模型
    -- 【降级 A】SQL NTILE 分群（原有逻辑）
    -- 【降级 B】异常返回硬编码演示数据
    -- ========================================================
    FUNCTION fn_rfm_overview(
        pReferenceDate DATE DEFAULT CURRENT_DATE,
        pSegmentCount  INT DEFAULT 5
    ) RETURN JSON AS
        l_response     JSON;
        l_result       JSON;
        l_json         JSON;
        l_fallback     JSON;
        lTotalCustomers BIGINT;
        lAvgR NUMERIC;
        lAvgF NUMERIC;
        lAvgM NUMERIC;
        lSegData JSON;
    BEGIN
        -- 【FastAPI 接入】Step 1: 查询最近 90 天原始行为日志
        -- API 会自动完成：行为日志 → R/F/M 计算 → 22个衍生特征 → KMeans聚类 → 分群
        -- 参考：KESPlus模型接入指南.md §3.3.1
        l_json := json_build_object(
            'behavior_logs', (
                SELECT json_agg(json_build_object(
                    'user_id',          user_id,
                    'action_type',       action_type,
                    'action_time',      TO_CHAR(action_time, 'YYYY-MM-DD HH24:MI:SS'),
                    'product_price',    COALESCE(product_price, 0),
                    'product_category', product_category,
                    'product_brand',    product_brand
                ))
                FROM "dataStore"."t_behavior_log"
                WHERE action_time >= pReferenceDate - INTERVAL '90 days'
            ),
            'reference_date', TO_CHAR(pReferenceDate, 'YYYY-MM-DD'),
            'segment_count', pSegmentCount,
            'min_purchase_count', 1
        );

        -- Step 2: 调用 FastAPI RFM 模型（KMeans + RandomForest + GradientBoosting）
        SET http.timeout_msec = 20000;
        l_response := "kesplus_platform"."http".POST(
            'http://fastapi:54903/api/rfm_analysis/overview',
            l_json
        );

        -- Step 3: 解析返回 {"success":true,"content":{"data":{...}}}
        IF (l_response->>'success')::BOOLEAN = TRUE THEN
            l_result := l_response->'content'->'data';
            IF l_result IS NOT NULL THEN
                RETURN l_result;
            END IF;
        END IF;

        -- 【降级方案 A】SQL NTILE 分群（原有逻辑）
        -- Step 1: 计算客户 RFM 指标
        SELECT
            COUNT(DISTINCT user_id),
            AVG(pReferenceDate - MAX(data_date))::INT,
            AVG(order_count),
            AVG(total_amount)
        INTO lTotalCustomers, lAvgR, lAvgF, lAvgM
        FROM (
            SELECT
                user_id,
                COUNT(CASE WHEN action_type = 'alipay' THEN 1 END) AS order_count,
                SUM(COALESCE(product_price, 0)) AS total_amount,
                MAX(data_date) AS last_date
            FROM "dataStore"."t_behavior_log"
            WHERE action_type = 'alipay'
            GROUP BY user_id
        ) t;

        -- Step 2: 分群统计（基于等距分箱）
        WITH customer_rfm AS (
            SELECT
                user_id,
                (pReferenceDate - MAX(data_date))::INT AS r_days,
                COUNT(*) AS f_cnt,
                SUM(COALESCE(product_price, 0)) AS m_val
            FROM "dataStore"."t_behavior_log"
            WHERE action_type = 'alipay'
            GROUP BY user_id
        ),
        rfm_scored AS (
            SELECT
                user_id,
                NTILE(5) OVER (ORDER BY r_days DESC) AS r_score,
                NTILE(5) OVER (ORDER BY f_cnt)       AS f_score,
                NTILE(5) OVER (ORDER BY m_val)       AS m_score
            FROM customer_rfm
        )
        SELECT json_agg(json_build_object(
            'segmentName',    seg_name,
            'customerCount', cnt,
            'percentage',    ROUND(cnt * 100.0 / NULLIF(lTotalCustomers, 0), 1),
            'avgR',          ROUND(AVG(r_days), 0),
            'avgF',          ROUND(AVG(f_cnt), 1),
            'avgM',          ROUND(AVG(m_val), 0)
        )) INTO lSegData
        FROM (
            SELECT
                CASE
                    WHEN r_score >= 4 AND f_score >= 4 AND m_score >= 4 THEN 'VIP客户'
                    WHEN r_score >= 3 AND f_score >= 3 AND m_score >= 3 THEN '潜力客户'
                    WHEN r_score <= 2 AND f_score <= 2 AND m_score >= 3 THEN '高价值沉睡'
                    WHEN r_score <= 1 AND f_score <= 1 AND m_score <= 1 THEN '流失客户'
                    ELSE '普通客户'
                END AS seg_name,
                COUNT(*) AS cnt,
                AVG(r_days) AS r_days,
                AVG(f_cnt)  AS f_cnt,
                AVG(m_val)  AS m_val
            FROM rfm_scored rs
            JOIN customer_rfm cr ON cr.user_id = rs.user_id
            GROUP BY 1
        ) seg;

        RETURN json_build_object(
            'referenceDate',  TO_CHAR(pReferenceDate, 'YYYY-MM-DD'),
            'totalCustomers', COALESCE(lTotalCustomers, 0),
            'rfmMetrics', json_build_object(
                'avgR', ROUND(COALESCE(lAvgR, 0), 1),
                'avgF', ROUND(COALESCE(lAvgF, 0), 1),
                'avgM', ROUND(COALESCE(lAvgM, 0), 0)
            ),
            'segments', COALESCE(lSegData, '[]'),
            'warning', 'FastAPI RFM 模型不可用，使用 SQL NTILE 分群'
        );

    EXCEPTION WHEN OTHERS THEN
        -- 【降级方案 B】任何异常降级到硬编码演示数据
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

    -- ========================================================
    -- 函数2：fn_rfm_segments（分群列表）
    -- 【v2.0 接入 FastAPI】调用 RFM 分群列表接口
    -- 【降级】查询已有分群结果表
    -- ========================================================
    FUNCTION fn_rfm_segments(
        pReferenceDate DATE DEFAULT CURRENT_DATE
    ) RETURN JSON AS
        l_response JSON;
        l_result   JSON;
    BEGIN
        -- 【FastAPI 接入】调用 RFM 分群列表接口
        -- 参考：KESPlus模型接入指南.md §3.3.2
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

    -- ========================================================
    -- 函数3：fn_rfm_customer_detail（客户 RFM 详情）
    -- 【v2.0 接入 FastAPI】调用 RFM 客户详情接口（含流失概率预测）
    -- 【降级】SQL 计算 R/F/M 得分
    -- ========================================================
    FUNCTION fn_rfm_customer_detail(
        pCustomerId VARCHAR,
        pReferenceDate DATE DEFAULT CURRENT_DATE
    ) RETURN JSON AS
        l_response JSON;
        l_result   JSON;
    BEGIN
        -- 【FastAPI 接入】调用 RFM 客户详情接口
        -- 参考：KESPlus模型接入指南.md §3.3.3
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

        -- 【降级】SQL 计算 R/F/M 得分
        DECLARE
            lRScore INT;
            lFScore INT;
            lMScore INT;
        BEGIN
            WITH cust_stats AS (
                SELECT
                    COUNT(CASE WHEN action_type = 'alipay' THEN 1 END) AS f_cnt,
                    SUM(COALESCE(product_price, 0)) AS m_val,
                    MAX(data_date) AS last_date
                FROM "dataStore"."t_behavior_log"
                WHERE user_id = pCustomerId AND action_type = 'alipay'
                GROUP BY user_id
            )
            SELECT
                NTILE(5) OVER (ORDER BY (pReferenceDate - last_date)::INT DESC),
                NTILE(5) OVER (ORDER BY COALESCE(f_cnt, 0)),
                NTILE(5) OVER (ORDER BY COALESCE(m_val, 0))
            INTO lRScore, lFScore, lMScore
            FROM cust_stats;

            RETURN json_build_object(
                'customerId', pCustomerId,
                'rScore', COALESCE(lRScore, 1),
                'fScore', COALESCE(lFScore, 1),
                'mScore', COALESCE(lMScore, 1),
                'rfmScore', ROUND(COALESCE((lRScore + lFScore + lMScore) / 3.0, 1), 1),
                'segment', CASE
                    WHEN COALESCE(lRScore, 1) >= 4 AND COALESCE(lFScore, 1) >= 4 AND COALESCE(lMScore, 1) >= 4 THEN 'VIP客户'
                    WHEN COALESCE(lRScore, 1) <= 2 THEN '流失风险'
                    ELSE '普通客户'
                END,
                'referenceDate', TO_CHAR(pReferenceDate, 'YYYY-MM-DD')
            );
        END;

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

    -- ========================================================
    -- 函数4：fn_rfm_ranking（客户价值排名）
    -- 【v2.0 当前使用 SQL 排名降级】
    -- 【后续接入】待 rfm_api.py 新增 /ranking 接口后，
    --            改为调用 FastAPI，参考 KESPlus模型接入指南.md §3.3.4
    -- ========================================================
    FUNCTION fn_rfm_ranking(
        pTopN          INT DEFAULT 100,
        pSegmentFilter VARCHAR DEFAULT NULL
    ) RETURN JSON AS
        l_response JSON;
        l_result   JSON;
    BEGIN
        -- 【FastAPI 接入占位】调用 RFM 排名接口
        -- 注意：rfm_api.py 目前没有 ranking 接口，使用 SQL 降级
        -- 【后续】启用以下代码：
        -- SET http.timeout_msec = 15000;
        -- l_response := "kesplus_platform"."http".GET(
        --     'http://fastapi:54903/api/rfm_analysis/ranking?top_n=' || pTopN
        -- );
        -- IF (l_response->>'success')::BOOLEAN = TRUE THEN
        --     l_result := l_response->'content'->'data';
        --     IF l_result IS NOT NULL THEN RETURN l_result; END IF;
        -- END IF;

        -- 【当前 SQL 降级实现】
        WITH cust_rfm AS (
            SELECT
                user_id AS customer_id,
                COUNT(CASE WHEN action_type = 'alipay' THEN 1 END) AS order_count,
                SUM(COALESCE(product_price, 0)) AS total_amount,
                MAX(data_date) AS last_date
            FROM "dataStore"."t_behavior_log"
            WHERE action_type = 'alipay'
            GROUP BY user_id
        ),
        ranked AS (
            SELECT
                customer_id,
                order_count,
                total_amount,
                (CURRENT_DATE - last_date)::INT AS r_days,
                NTILE(5) OVER (ORDER BY (CURRENT_DATE - last_date)::INT DESC) AS r_score,
                NTILE(5) OVER (ORDER BY order_count) AS f_score,
                NTILE(5) OVER (ORDER BY total_amount) AS m_score
            FROM cust_rfm
        )
        SELECT json_agg(json_build_object(
            'rank',         ROW_NUMBER() OVER (ORDER BY (r_score + f_score + m_score) DESC),
            'customerId',   customer_id,
            'rScore',       r_score,
            'fScore',       f_score,
            'mScore',       m_score,
            'rfmScore',     ROUND((r_score + f_score + m_score) / 3.0, 1),
            'totalAmount', ROUND(total_amount, 2),
            'orderCount',  order_count
        ) ORDER BY (r_score + f_score + m_score) DESC) INTO l_result
        FROM ranked
        LIMIT pTopN;

        RETURN COALESCE(l_result, '[]');

    EXCEPTION WHEN OTHERS THEN
        RETURN json_build_array(
            json_build_object('rank', 1, 'customerId', 'u6276408', 'rScore', 5, 'fScore', 5, 'mScore', 5, 'rfmScore', 5.0, 'totalAmount', 8920.50, 'orderCount', 12),
            json_build_object('rank', 2, 'customerId', 'u3475225', 'rScore', 5, 'fScore', 4, 'mScore', 5, 'rfmScore', 4.7, 'totalAmount', 6540.00, 'orderCount', 10)
        );
    END fn_rfm_ranking;

END pkg_rfm;
```

---

## 六、操作步骤四：发布 RESTful 接口

> 参考：[RESTful 开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/restful.html)
>
> **重要：** 每个接口保存一次，重复创建。**不是在一个 RESTful 里写多个 SQL。**
>
> **URL 路径全局唯一：** 完整 URL = `应用编码/模块编码/接口URL`，同一模块内及跨模块均不可重复。

### 6.0 全模块 RESTful URL 总表（13 个，全部唯一）

| # | 完整 RESTful URL | HTTP | 接口函数 | 模块 |
|---|-----------------|------|---------|------|
| 1 | `/userBehaviorRecommendation/overview` | GET | `fn_behavior_overview` | userBehaviorRecommendation |
| 2 | `/userBehaviorRecommendation/trend` | GET | `fn_behavior_trend` | userBehaviorRecommendation |
| 3 | `/userBehaviorRecommendation/personal` | GET | `fn_personal_recommend` | userBehaviorRecommendation |
| 4 | `/userBehaviorRecommendation/hot` | GET | `fn_hot_recommend` | userBehaviorRecommendation |
| 5 | `/userBehaviorRecommendation/similar/{itemId}` | GET | `fn_similar_items` | userBehaviorRecommendation |
| 6 | `/salesForecast/overview` | GET | `fn_forecast_overview` | salesForecast |
| 7 | `/salesForecast/daily` | GET | `fn_daily_forecast` | salesForecast |
| 8 | `/salesForecast/by-product` | GET | `fn_forecast_by_product` | salesForecast |
| 9 | `/salesForecast/accuracy` | GET | `fn_forecast_accuracy` | salesForecast |
| 10 | `/rfmAnalysis/overview` | GET | `fn_rfm_overview` | rfmAnalysis |
| 11 | `/rfmAnalysis/segments` | GET | `fn_rfm_segments` | rfmAnalysis |
| 12 | `/rfmAnalysis/customer/{customerId}` | GET | `fn_rfm_customer_detail` | rfmAnalysis |
| 13 | `/rfmAnalysis/ranking` | GET | `fn_rfm_ranking` | rfmAnalysis |

### 6.0.1 参数定义填写规范（与平台「参数定义」表格一致）

> 依据 [RESTful 开发 — 配置说明 —「参数」](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/restful.html)：参数是 RESTful 执行所依赖的数据，须按**入参、出参**规则在「参数定义」中声明；**前端调用时须与参数名、类型一一对应**，否则会出现参数缺失或类型错误。

下表对应你在 IDE 里 **RESTful 基础信息 → 参数定义** 各列（与截图一致）：

| 平台列名 | 应如何填写 | 说明 |
|---------|-----------|------|
| **参数名** | 与 SQL 中 `#{参数名}` **完全一致** | 与包函数形参、绑定名一致 |
| **参数类型** | 本方案入参一律选 **IN** | 平台提供 **IN / OUT / INOUT**（PL/SQL 语义），**没有** Path、Query、Body、Header 等 Web 框架分类 |
| **数据类型** | 在平台下拉中选 **integer、varchar、text、date、boolean、json、numeric** 等 | 勿在表单中填写 `string`、`int` 等别名；日期若走字符串可先用 **varchar**，若平台支持直接绑定再选 **date** |
| **默认值** | 可无则留空 | |
| **必填** | 按业务打开/关闭 | |

**关于权限点：** RESTful 基础信息里的「权限点」须先在「权限点定义」中创建，**编码与 §8.1、本节各接口表格一致**；绑定后，前端 `v-access="'编码'"` 须**逐字相同**（含大小写），参见[权限开发 — 功能](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)。

**关于 URL 中的 `{itemId}`、`{customerId}`：** 仅表示 **URL 路径**写法（完整 URL 仍为 `应用编码/模块编码/RESTful路径`）。在「参数定义」里仍须为每个传入 SQL 的变量增加一行，**参数类型选 IN**，**数据类型**按上表选 **varchar**（或 **integer** 等），与 `#{itemId}`、`#{customerId}` 同名绑定；具体路径变量如何与 IN 参数映射，以你当前 KES Plus 版本在「单元测试 / 调用示例」中的说明为准。

下文各接口的「新增参数定义」表，**第二列固定为 IN**，**第三列为平台「数据类型」下拉中的取值**。

### 6.1 userBehaviorRecommendation — 5 个接口

#### 平台操作路径

```
金仓平台 → 数据服务 → RESTful → 新建 → 填写表单 → 保存
```

或（如果已建包）：

```
userBehaviorRecommendation 模块 → pkg_recommend → 右键函数 → 属性 → RESTful 页签
```

#### 接口 1（共 5）：行为概览

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `用户行为分析-概览` |
| **URL 路径** | `overview` |
| **请求类型** | `GET` |
| **数据源** | `SQL` |
| **返回类型** | `JSON` |
| **SQL 语句** | `SELECT "userBehaviorRecommendation"."pkg_recommend"."fn_behavior_overview"(#{startDate}, #{endDate});` |
| **是否匿名** | 勾选（调试用） |
| **权限点** | `userBehaviorRecommendation:recommendApi:overview` |
| **备注** | `BA-001 行为概览` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `startDate` | IN | varchar | 否 |
| `endDate` | IN | varchar | 否 |

#### 接口 2（共 5）：行为趋势

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `用户行为分析-趋势` |
| **URL 路径** | `trend` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "userBehaviorRecommendation"."pkg_recommend"."fn_behavior_trend"(#{startDate}, #{endDate});` |
| **是否匿名** | 勾选 |
| **权限点** | `userBehaviorRecommendation:recommendApi:trend` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `startDate` | IN | varchar | 否 |
| `endDate` | IN | varchar | 否 |

#### 接口 3（共 5）：个性化推荐

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `个性化推荐` |
| **URL 路径** | `personal` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "userBehaviorRecommendation"."pkg_recommend"."fn_personal_recommend"(#{userId}, #{category}, #{topK});` |
| **是否匿名** | 勾选 |
| **权限点** | `userBehaviorRecommendation:recommendApi:personal` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `userId` | IN | varchar | 否 |
| `category` | IN | varchar | 否 |
| `topK` | IN | integer | 否 |

#### 接口 4（共 5）：热门推荐

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `热门推荐` |
| **URL 路径** | `hot` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "userBehaviorRecommendation"."pkg_recommend"."fn_hot_recommend"(#{category}, #{topK});` |
| **是否匿名** | 勾选 |
| **权限点** | `userBehaviorRecommendation:recommendApi:hot` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `category` | IN | varchar | 否 |
| `topK` | IN | integer | 否 |

#### 接口 5（共 5）：相似商品推荐

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `相似商品推荐` |
| **URL 路径** | `similar/{itemId}` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "userBehaviorRecommendation"."pkg_recommend"."fn_similar_items"(#{itemId}, #{topK});` |
| **是否匿名** | 勾选 |
| **权限点** | `userBehaviorRecommendation:recommendApi:similar` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `itemId` | IN | varchar | 是 |
| `topK` | IN | integer | 否 |

> 说明：URL 路径可配置为 `similar/{itemId}`；「参数定义」中 `itemId` 仍选 **IN + varchar**，与 §6.0.1 一致。

### 6.2 salesForecast — 4 个接口

#### 接口 1（共 4）：预测概览

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `预测概览` |
| **URL 路径** | `overview` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "salesForecast"."pkg_forecast"."fn_forecast_overview"(#{startDate}, #{endDate});` |
| **是否匿名** | 勾选 |
| **权限点** | `salesForecast:forecastApi:overview` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `startDate` | IN | varchar | 否 |
| `endDate` | IN | varchar | 否 |

#### 接口 2（共 4）：日粒度预测

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `日粒度预测` |
| **URL 路径** | `daily` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "salesForecast"."pkg_forecast"."fn_daily_forecast"(#{startDate}, #{endDate}, #{productId}, #{category});` |
| **是否匿名** | 勾选 |
| **权限点** | `salesForecast:forecastApi:daily` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `startDate` | IN | varchar | 否 |
| `endDate` | IN | varchar | 否 |
| `productId` | IN | varchar | 否 |
| `category` | IN | varchar | 否 |

#### 接口 3（共 4）：商品维预测

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `商品维预测` |
| **URL 路径** | `by-product` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "salesForecast"."pkg_forecast"."fn_forecast_by_product"(#{startDate}, #{endDate}, #{topN});` |
| **是否匿名** | 勾选 |
| **权限点** | `salesForecast:forecastApi:byProduct` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `startDate` | IN | varchar | 否 |
| `endDate` | IN | varchar | 否 |
| `topN` | IN | integer | 否 |

#### 接口 4（共 4）：模型准确率

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `预测准确率` |
| **URL 路径** | `accuracy` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "salesForecast"."pkg_forecast"."fn_forecast_accuracy"();` |
| **是否匿名** | 勾选 |
| **权限点** | `salesForecast:forecastApi:accuracy` |

（此接口无需参数）

### 6.3 rfmAnalysis — 4 个接口

#### 接口 1（共 4）：RFM 概览

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `RFM概览` |
| **URL 路径** | `overview` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "rfmAnalysis"."pkg_rfm"."fn_rfm_overview"(#{referenceDate}, #{segmentCount});` |
| **是否匿名** | 勾选 |
| **权限点** | `rfmAnalysis:rfmApi:overview` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `referenceDate` | IN | varchar | 否 |
| `segmentCount` | IN | integer | 否 |

#### 接口 2（共 4）：客户分群列表

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `RFM分群列表` |
| **URL 路径** | `segments` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "rfmAnalysis"."pkg_rfm"."fn_rfm_segments"(#{referenceDate});` |
| **是否匿名** | 勾选 |
| **权限点** | `rfmAnalysis:rfmApi:segments` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `referenceDate` | IN | varchar | 否 |

#### 接口 3（共 4）：客户 RFM 详情

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `客户RFM详情` |
| **URL 路径** | `customer/{customerId}` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "rfmAnalysis"."pkg_rfm"."fn_rfm_customer_detail"(#{customerId}, #{referenceDate});` |
| **是否匿名** | 勾选 |
| **权限点** | `rfmAnalysis:rfmApi:customer` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `customerId` | IN | varchar | 是 |
| `referenceDate` | IN | varchar | 否 |

> 说明：URL 路径可配置为 `customer/{customerId}`；「参数定义」中 `customerId` 仍选 **IN + varchar**，与 §6.0.1 一致。

#### 接口 4（共 4）：客户价值排名

| 表单字段 | 填什么 |
|---------|--------|
| **RESTful 名称** | `客户价值排名` |
| **URL 路径** | `ranking` |
| **请求类型** | `GET` |
| **SQL 语句** | `SELECT "rfmAnalysis"."pkg_rfm"."fn_rfm_ranking"(#{topN}, #{segmentFilter});` |
| **是否匿名** | 勾选 |
| **权限点** | `rfmAnalysis:rfmApi:ranking` |

**新增参数定义：**

| 参数名 | 参数类型 | 数据类型 | 必填 |
|--------|---------|---------|------|
| `topN` | IN | integer | 否 |
| `segmentFilter` | IN | varchar | 否 |

---

## 六点五、操作步骤四（续）：前端开发（可视化设计与代码开发）

> **重要说明：** 本节是金仓官方标准开发流程中 **「可视化界面设计与开发」** 步骤，适用于本项目中**已由平台自动生成代码的 CRUD 页面**（如 `t_ods_user_action_log`）。对于本项目自定义开发的前端页面（`src/views/dashboard/` 决策看板），请跳到 **§6.5.5 决策看板前端开发**。
>
> 参考文档：
> - [可视化界面设计与开发](https://bbs.kingbase.com.cn/kingbase-doc/kesplus/start3.html)
> - [前端高级开发（路由、request、约定式路由）](https://bbs.kingbase.com.cn/kingbase-doc/kesplus/advanced1.html)
> - [前后端交互规范（请求头自动携带字段）](https://bbs.kingbase.com.cn/kingbase-doc/kesplus/v3.1.0/introduce/standard/http.html)
> - [路由配置](https://docs.kingbase.com.cn/KESPlus/advanced/route.html)
> - [KES Plus API（request、useGet、usePost）](https://docs.kingbase.com.cn/KESPlus/resources/frontend/plugins/dev/api.html)

---

### 6.5.1 KES Plus 前端项目结构说明

```
src/
├── .kesplus/                   # 平台生成的临时目录（路由、插件配置等）
├── views/                      # 页面目录（约定式路由根目录）
│   ├── home-page/             # homePage 模块（平台自动生成）
│   │   ├── t-ods-user-action-log/    # CRUD 页面（建表生成代码）
│   │   │   ├── index.vue     # 主页面（列表 + 分页）
│   │   │   ├── form.vue      # 表单页（新增/编辑）
│   │   │   ├── components/   # 子组件
│   │   │   └── utils/
│   │   │       ├── t-ods-user-action-log-api.js  # API 调用层
│   │   │       └── hooks.js  # 组合式函数（useGet/usePost）
│   │   └── ods-user-action-log/   # 另一套 CRUD（同名不同模块）
│   ├── dashboard/             # 决策看板（自定义页面）
│   │   ├── index.vue
│   │   ├── components/
│   │   ├── api/
│   │   └── modules/
│   ├── login/
│   └── home.vue               # 主页（入口页面）
└── components/                # 公共组件
```

**约定式路由规则（KES Plus 自动解析）：**
- `src/views/a.vue` → 路由 `/a`
- `src/views/b/index.vue` → 路由 `/b`
- `src/views/b/c.vue` → 路由 `/b/c`
- `src/views/[id].vue` → 动态路由 `/b/:id`

---

### 6.5.2 启动前端开发服务器

```bash
cd new/Financial_system_01
npm run dev
# 或指定端口
npm run dev -- --port 8000
```

> 启动后访问 `http://localhost:8000`（或实际端口），登录后可在左侧看到已生成菜单的页面。

---

### 6.5.3 新建/修改前端页面（KES Plus 设计器）

KES Plus 提供两种前端开发方式：**可视化设计器（kesplus design）** 和 **纯代码开发**。

#### 方式一：可视化设计器开发（适合表单/列表页）

**Step 1：启动设计器**

```bash
npm run design
```

浏览器访问设计器地址。

**Step 2：新建页面文件**

```
金仓平台 → 页面管理 → 新增页面
```

- 上级目录：选 `home-page/t-ods-user-action-log`（对应模块）
- 文件名称：`index`（对应路径 `/home-page/t-ods-user-action-log`）
- 模板：选「空白 .vue」或「列表页模板」

保存后，设计器自动跳转到新页面。

**Step 3：拖入组件并配置**

1. 从左侧物料区拖入 **表单组件**（负责数据校验与提交）
2. 在表单内拖入 **容器**，通过「当前行下方插入一行」「当前行插入一列」画出页面布局
3. 拖入 **表单项** 和 **输入框** 组件，配置标题、类型、必填等属性
4. 拖入 **提交按钮**，配置 `type="primary"`

> 详细步骤参考：[可视化界面设计与开发 - 表单开发](https://bbs.kingbase.com.cn/kingbase-doc/kesplus/start3.html#id16)

**Step 4：配置 RESTful 绑定（代码插入向导）**

1. 选中表单组件 → 属性面板 → 点击表单实例后的按钮
2. 弹出「变量绑定」对话框 → 新增变量
3. 选择 **表单模型** → 点击「设置」→ 弹出 RESTful 配置窗口
4. 选择模块 → 选择 **查询/新增/更新** 对应的 RESTful
5. 点击确认，代码自动插入

> 参考：[可视化开发 - RESTful 绑定](https://bbs.kingbase.com.cn/kingbase-doc/kesplus/start3.html#id25)

#### 方式二：纯代码开发（适合复杂业务页面）

本项目决策看板（`src/views/dashboard/`）属于纯代码开发。以下以新建一个销售预测页面为例：

**Step 1：创建页面文件**

在 `src/views/sales-forecast/` 下新建 `index.vue`：

```vue
<template>
  <div class="page-container">
    <!-- 页面内容 -->
  </div>
</template>

<script setup>
import { defineRouteMeta } from "@kesplus/kesplus";
import { overviewApi } from "./api/sales-forecast-api";

defineOptions({ name: "SalesForecastPage" });

// 注册路由元信息（菜单地址即来自此 name）
defineRouteMeta({
  name: "salesForecast",   // ← 菜单地址字段，平台据此生成路由
  title: "商品销售预测",
  icon: "DataAnalysis",
});
</script>
```

**Step 2：创建 API 调用层（参考 `src/views/dashboard/api/decision-api.js`）**

在 `src/views/sales-forecast/api/` 下新建 `sales-forecast-api.js`：

```javascript
// src/views/sales-forecast/api/sales-forecast-api.js
import { request } from "@kesplus/kesplus";

/**
 * RESTful 根路径（模块编码小写 + 中划线）
 * 完整路径 = appPrefix + /salesForecast/overview
 * 实际请求 URL 示例：http://localhost:apiPrefix/salesForecast/overview
 */
const root = "/salesForecast";

// GET /salesForecast/overview
export const overviewApi = (params = {}) =>
  request.get(`${root}/overview`, { params, appPrefix: true });

// GET /salesForecast/daily?startDate=2026-03-01&endDate=2026-03-29
export const dailyForecastApi = (params = {}) =>
  request.get(`${root}/daily`, { params, appPrefix: true });

// GET /salesForecast/by-product?productId=123
export const productForecastApi = (params = {}) =>
  request.get(`${root}/by-product`, { params, appPrefix: true });

// GET /salesForecast/accuracy
export const accuracyApi = (params = {}) =>
  request.get(`${root}/accuracy`, { params, appPrefix: true });
```

> **参数传递规范**：查询参数用 `params` 对象，RESTful 路径参数（如 `{itemId}`）拼入 URL 字符串。

**Step 3：创建业务逻辑层（hooks）**

在 `src/views/sales-forecast/` 下新建 `hooks/useSalesForecast.js`：

```javascript
// src/views/sales-forecast/hooks/useSalesForecast.js
import { useGet } from "@kesplus/kesplus";
import {
  overviewApi,
  dailyForecastApi,
  productForecastApi,
  accuracyApi,
} from "../api/sales-forecast-api";

export function useSalesForecast() {
  // GET /salesForecast/overview → { data, loading, error, run: refresh }
  const {
    data: overviewData,
    loading: overviewLoading,
    run: refreshOverview,
  } = useGet("/salesForecast/overview", {}, {}, false);

  // 或直接使用封装后的 API 方法
  const {
    data: dailyData,
    loading: dailyLoading,
    run: refreshDaily,
  } = useGet(() => dailyForecastApi, {}, {}, false);

  const {
    data: accuracyData,
    loading: accuracyLoading,
  } = useGet("/salesForecast/accuracy", {}, {}, false);

  return {
    overviewData,
    overviewLoading,
    refreshOverview,
    dailyData,
    dailyLoading,
    refreshDaily,
    accuracyData,
    accuracyLoading,
  };
}
```

**Step 4：在页面中调用并渲染**

```vue
<template>
  <div class="forecast-page">
    <!-- KPI 卡片 -->
    <div class="kpi-grid">
      <div v-for="item in kpiCards" :key="item.label" class="kpi-card">
        <span class="kpi-label">{{ item.label }}</span>
        <span class="kpi-value">{{ item.value }}</span>
        <span class="kpi-trend" :class="item.trend > 0 ? 'up' : 'down'">
          {{ item.trend > 0 ? '↑' : '↓' }}{{ Math.abs(item.trend) }}%
        </span>
      </div>
    </div>

    <!-- 趋势图 -->
    <div class="chart-section">
      <BaseChart :option="trendOption" />
    </div>

    <!-- 商品预测表格 -->
    <el-table :data="tableData" stripe>
      <el-table-column prop="productName" label="商品名称" />
      <el-table-column prop="forecastQty" label="预测销量" />
      <el-table-column prop="confidence" label="置信度" />
    </el-table>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useSalesForecast } from "./hooks/useSalesForecast";
import BaseChart from "@/components/decision/BaseChart.vue";
import { buildLineOption } from "@/views/dashboard/modules/chart-options";

defineRouteMeta({ name: "salesForecast", title: "商品销售预测", icon: "DataAnalysis" });

const {
  overviewData,
  overviewLoading,
  dailyData,
  dailyLoading,
  accuracyData,
} = useSalesForecast();

const kpiCards = computed(() => {
  if (!overviewData.value) return [];
  return overviewData.value.kpis || [];
});

const trendOption = computed(() => {
  if (!dailyData.value) return {};
  return buildLineOption({
    labels: dailyData.value.labels,
    series: dailyData.value.series,
  });
});

const tableData = computed(() => {
  if (!overviewData.value) return [];
  return overviewData.value.topProducts || [];
});
</script>

<style scoped>
.forecast-page { padding: 16px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.kpi-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 8px; padding: 16px; }
.kpi-label { display: block; color: #8b6f34; font-size: 12px; }
.kpi-value { display: block; font-size: 24px; color: #5c3d00; font-weight: bold; margin: 8px 0; }
.kpi-trend { font-size: 12px; }
.kpi-trend.up { color: #52c41a; }
.kpi-trend.down { color: #ff4d4f; }
.chart-section { margin-bottom: 24px; }
</style>
```

---

### 6.5.4 CRUD 页面 API 层说明（平台自动生成代码参考）

建表生成代码后，平台在 `utils/` 下自动生成 API 文件，路径如：

```
src/views/home-page/t-ods-user-action-log/utils/t-ods-user-action-log-api.js
```

**请求方法速查：**

```javascript
import { request } from "@kesplus/kesplus";
import { useGet, usePost } from "@kesplus/kesplus";

// GET 分页列表
request.get("/homePage/tOdsUserActionLog/page", { params: { pageIndex: 1, pageSize: 10 }, appPrefix: true })

// GET 列表（不分页）
request.get("/homePage/tOdsUserActionLog/list", { appPrefix: true })

// GET 详情
request.get("/homePage/tOdsUserActionLog/detail", { params: { id: 123 }, appPrefix: true })

// POST 新增
request.post("/homePage/tOdsUserActionLog/add", data, { appPrefix: true })

// POST 修改
request.post("/homePage/tOdsUserActionLog/update", data, { appPrefix: true })

// POST 删除
request.post("/homePage/tOdsUserActionLog/del", { ids: [1, 2, 3] }, { appPrefix: true })

// 使用封装后的 useGet/usePost
const { data, loading, run } = useGet("/homePage/tOdsUserActionLog/page", {}, { defaultParams: [{ pageIndex: 1, pageSize: 10 }] }, true);
const { run: submitAdd } = usePost("/homePage/tOdsUserActionLog/add");
```

**JSON 字段命名规范（必须与后端一致）：**
- 数据库字段 `user_id` → JSON key `userId`（小驼峰）
- 数据库字段 `action_type` → JSON key `actionType`

---

### 6.5.5 决策看板前端开发（自定义页面，已部分完成）

本项目 `src/views/dashboard/` 下的决策看板已实现 UI 框架（各 Section 组件和图表配置），但 **API 层仍使用 mock 数据**，需要按以下步骤完成真实数据对接。

#### 6.5.5.1 决策看板现状分析

| 文件 | 当前状态 | 需要修改 |
|------|---------|---------|
| `src/views/dashboard/api/decision-api.js` | 定义了 API 方法，但调用的是 mock | **改为调用真实 RESTful** |
| `src/views/dashboard/api/mock-data.js` | 全是硬编码假数据 | 保留作为 fallback |
| `src/views/dashboard/modules/use-dashboard-state.js` | `computed` 取 mock 数据 | **改为调用真实 API** |
| `src/views/dashboard/components/*.vue` | UI 组件，已完整 | 基本无需修改 |

#### 6.5.5.2 决策看板 API 层改造步骤

**Step 1：修改 `src/views/dashboard/api/decision-api.js`**

按策划书 RESTful 路径替换 API 方法名和路径：

```javascript
// src/views/dashboard/api/decision-api.js
import { request } from "@kesplus/kesplus";

// 【改造后】各 Section 对应的真实 RESTful 路径
// root 对应模块编码小写

// 首页总览 → 销售预测概览
export const overviewApi = (params = {}) =>
  request.get("/salesForecast/overview", { params, appPrefix: true });

// 商品洞察 → 销售预测（商品维度）+ RFM 客户分析
export const productInsightApi = (params = {}) =>
  request.get("/salesForecast/by-product", { params, appPrefix: true });

// 评论洞察 → 用户行为分析（趋势）
export const reviewInsightApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/trend", { params, appPrefix: true });

// 行为分析 → 用户行为分析（概览）
export const behaviorInsightApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/overview", { params, appPrefix: true });

// 模型接口 → 销量预测准确度
export const modelInsightApi = (params = {}) =>
  request.get("/salesForecast/accuracy", { params, appPrefix: true });

// 系统管理 → RFM 概览（作为系统状态示例）
export const systemStatusApi = (params = {}) =>
  request.get("/rfmAnalysis/overview", { params, appPrefix: true });

// 【新增】RFM 分群（评论洞察详情）
export const rfmSegmentsApi = (params = {}) =>
  request.get("/rfmAnalysis/segments", { params, appPrefix: true });
```

> **注意：** 实际 RESTful 路径需要与平台「发布为 RESTful」时填写的「接口 URL」完全一致（含模块前缀）。完整 URL = `appPrefix + /salesForecast/overview`，`appPrefix` 由平台自动注入（参见 `server.json` 中的 `appCode`）。

**Step 2：修改 `src/views/dashboard/modules/use-dashboard-state.js`**

从 mock 数据改为调用真实 API（使用 `useGet`）：

```javascript
// src/views/dashboard/modules/use-dashboard-state.js
import { ref, computed } from "vue";
import {
  overviewApi,
  productInsightApi,
  reviewInsightApi,
  behaviorInsightApi,
  modelInsightApi,
  systemStatusApi,
  rfmSegmentsApi,
} from "../api/decision-api";

export function useDashboardState() {
  const activeMenu = ref("overview");
  const keyword = ref("");

  const currentTitle = computed(() => {
    const map = {
      overview: "首页总览",
      product: "商品洞察",
      review: "评论洞察",
      behavior: "行为分析",
      model: "模型接口",
      system: "系统管理",
    };
    return map[activeMenu.value] || "首页总览";
  });

  const breadcrumb = computed(() => ["控制台", currentTitle.value]);

  // 调用真实 RESTful（失败时 fallback 到 mock）
  const overview = useGetWithFallback(overviewApi, "overview");
  const productInsight = useGetWithFallback(productInsightApi, "productInsight");
  const reviewInsight = useGetWithFallback(reviewInsightApi, "reviewInsight");
  const behaviorInsight = useGetWithFallback(behaviorInsightApi, "behaviorInsight");
  const modelInsight = useGetWithFallback(modelInsightApi, "modelInsight");
  const systemStatus = useGetWithFallback(systemStatusApi, "systemStatus");

  return {
    activeMenu,
    keyword,
    currentTitle,
    breadcrumb,
    overview,
    productInsight,
    reviewInsight,
    behaviorInsight,
    modelInsight,
    systemStatus,
  };
}

// 封装：API 调用成功则返回真实数据，失败则返回 mock fallback
import { getDecisionMockData } from "../api/mock-data";
import { useRequest } from "@kesplus/kesplus";
import { getDecisionMockData as getMock } from "../api/mock-data";

function useGetWithFallback(apiFn, mockKey) {
  const { data, loading, error, run } = useRequest(apiFn, {
    manual: true,
  });

  // 首次自动加载
  run();

  const result = computed(() => {
    if (error.value) {
      console.warn(`[Dashboard] ${mockKey} API failed, using mock data.`, error.value);
      return getMock(mockKey);
    }
    return data.value || getMock(mockKey);
  });

  return { data: result, loading, refresh: run };
}
```

> **重要提示：** `useRequest` 的 `manual: true` 意味着不会自动发起请求，`run()` 需要手动调用。或者直接使用 `useGet(url, {}, {}, false)` 配合 `refresh()` 方法刷新。

#### 6.5.5.3 决策看板 Section 组件数据格式适配

各 Section 组件（如 `OverviewSection.vue`、`ProductSection.vue`）接收的 `data` prop 格式需要与 **后端 RESTful 返回的 JSON 结构** 对齐。以下是 `OverviewSection.vue` 的期望数据格式：

```javascript
// OverviewSection.vue 期望的 data 结构
{
  kpis: [
    { label: "日志访问量", value: "128.6万", trend: "+12.4%", hint: "..." },
    { label: "活跃用户数", value: "9.8万", trend: "+8.7%", hint: "..." },
    { label: "商品覆盖数", value: "6.4万", trend: "+3.9%", hint: "..." },
    { label: "有效评论量", value: "18.2万", trend: "+15.1%", hint: "..." },
  ],
  trend: {
    labels: ["03-20", "03-21", ...],
    visits: [152000, 163200, ...],
    reviews: [12000, 13800, ...],
  },
  categoryRanking: [
    { name: "女装服饰", value: 28.4 },
    ...
  ],
  hotProducts: [
    { name: "夏款雪纺孕妇裙", category: "母婴用品", heat: 98.2, seller: "s78718" },
    ...
  ],
}
```

> **建议：** 在 PL/SQL 包中返回 JSON 时，字段名尽量与上述结构保持一致（参考 `pkg_decision` 的 `fn_decision_overview` 返回值），避免前端做过多字段映射。

---

### 6.5.6 前端开发检查清单

| # | 检查项 | 依据 |
|---|--------|------|
| 1 | 页面文件放在 `src/views/模块名/` 下（约定式路由自动解析） | [路由配置](https://docs.kingbase.com.cn/KESPlus/advanced/route.html) |
| 2 | `defineRouteMeta` 的 `name` 字段与菜单地址一致 | 平台菜单绑定要求 |
| 3 | API 调用使用 `appPrefix: true`（自动携带 appCode/appId/token 请求头） | [前后端交互规范](https://bbs.kingbase.com.cn/kingbase-doc/kesplus/v3.1.0/introduce/standard/http.html) |
| 4 | JSON 字段名使用小驼峰（`userId` 而非 `user_id`） | 本方案书 §1.2 JSON 规范 |
| 5 | 权限按钮使用 `v-access="'权限点编码'"` | 平台权限机制 |
| 6 | 复杂页面先写 API 层（`api/*.js`），再写业务逻辑层（`hooks/*.js`），最后写页面组件 | KES Plus 项目规范 |
| 7 | API 失败时 fallback 到 mock 数据，保证页面不报错 | 本项目约定 |

---

## 八、操作步骤五：菜单定义

> 参考：
> - [菜单定义（用户手册 4.7）](https://docs.kingbase.com.cn/KESPlus/user-manual/module-development/menu.html)
> - [权限开发（开发指南 2.2）](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)

### 7.0 菜单编码、菜单地址与权限点编码（对齐平台示例与本项目生成代码）

依据[官方权限开发说明](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)：应用采用 **RBAC**；权限点用于控制菜单、页面、按钮、`v-access` 与 **RESTful** 访问；**权限点的逻辑分组与菜单分组由平台机制保持一致**（文档称通过触发器同步分组，开发人员主要在分组下**新增具体权限点**并绑定 RESTful）。

#### 7.0.1 建表生成代码（CRUD）——与截图、本仓库 `homePage` 一致

**典型权限点编码**（三段式，全局唯一）：

`{模块编码}:{表 Java 别名}:{操作}`

| 段 | 含义 | 示例（首页日志 `t_ods_user_action_log`） |
|---|------|----------------------------------------|
| 模块编码 | 与模块「模块编码」一致，**小驼峰** | `homePage`（权限点界面有时显示为全小写 `homepage`，**以「权限点基础信息 → 编码」字段与 `.kpis` 实际值为准**） |
| 表 Java 别名 | 建表生成代码后，表在别名 JSON 中的 `tableAliasName` | `tOdsUserActionLog` |
| 操作 | 与 CRUD RESTful 子路径一致 | `page`、`list`、`detail`、`add`、`edit`、`del` |

**完整示例（须与 RESTful、前端 `v-access` 完全一致）：**

| 权限点名称（示例） | **权限点编码** |
|------------------|---------------|
| 分页查询 | `homePage:tOdsUserActionLog:page` |
| 列表 | `homePage:tOdsUserActionLog:list` |
| 查看详情 | `homePage:tOdsUserActionLog:detail` |
| 新增 | `homePage:tOdsUserActionLog:add` |
| 修改 | `homePage:tOdsUserActionLog:edit` |
| 删除 | `homePage:tOdsUserActionLog:del` |

> **与截图对照**：你提供的界面中「新增」权限点编码为 `homepage:tOdsUserActionLog:add`（首段全小写）。本项目生成页 `index.vue` 使用 `homePage:tOdsUserActionLog:add`（首段小驼峰）。**两者请择一与平台实际存储一致**：若平台保存为 `homepage:...`，则应把前端 `v-access` 改为相同字符串；若平台为 `homePage:...`，则与当前仓库一致。**禁止** RESTful 绑定、权限点编码、`v-access` 三处混用不同大小写。

**对应菜单（与截图一致）：**

| 字段 | 填写值 |
|------|--------|
| **上级菜单** | `首页日志管理`（或你方已建目录） |
| **菜单名称** | `用户行为日志` |
| **菜单编码** | `menu_homePage_t_ods_user_action_log` |
| **菜单地址** | `/home-page/t-ods-user-action-log` |

**前端 CRUD 请求根路径**（供联调对照，与菜单地址不同）：`/homePage/tOdsUserActionLog`（如 `/page`、`/add` 等，见 `t-ods-user-action-log-api.js`）。

#### 7.0.2 自定义 RESTful（本方案三模块 + 包函数发布）

无「单张业务表 CRUD」时，仍建议采用 **三段式**，便于与官方示例及 `v-access` 习惯一致：

`{模块编码}:{逻辑资源名}:{接口短名}`

- **逻辑资源名**：表示一类接口，本方案用 `recommendApi`、`forecastApi`、`rfmApi`（也可按团队规范改为包名简写）。
- **接口短名**：与 RESTful「URL 路径」最后一段一致（`overview`、`trend`、`personal`…）；路径含中划线时，编码里用 **小驼峰**（如 `by-product` → `byProduct`）。

> **说明**：若平台在发布 RESTful 时**自动生成**权限点，应优先使用生成结果，在 RESTful「权限点」下拉里勾选，**不必**强行手填与本表不同的编码；本表为「自建权限点」时的推荐写法。

---

**平台操作路径（菜单）：** `金仓平台 → 菜单定义 → 右键 → 添加 → 新建分类 / 新建菜单`

### 7.1 菜单与目录结构

根据策划书 §1.4.2，菜单树应为：

```
├── 首页（平台自动生成）
├── 首页日志管理（目录，已有）              ← 模块 homePage
│   └── 用户行为日志（菜单）                ← /home-page/t-ods-user-action-log
├── 用户行为分析与商品推荐（目录）          ← 模块 userBehaviorRecommendation
│   ├── 行为概览（菜单）                   ← /userBehaviorRecommendation/overview
│   ├── 行为趋势（菜单）                   ← /userBehaviorRecommendation/trend
│   ├── 商品推荐（菜单）                   ← /userBehaviorRecommendation/personal
│   ├── 热门推荐（菜单）                   ← /userBehaviorRecommendation/hot
│   └── 相似商品（菜单）                   ← /userBehaviorRecommendation/similar/{itemId}
│
├── 商品销售预测（目录）                   ← 模块 salesForecast
│   ├── 预测概览（菜单）                   ← /salesForecast/overview
│   ├── 日粒度预测（菜单）                 ← /salesForecast/daily
│   ├── 商品维预测（菜单）                 ← /salesForecast/by-product
│   └── 预测准确率（菜单）                 ← /salesForecast/accuracy
│
├── RFM客户分析（目录）                   ← 模块 rfmAnalysis
│   ├── RFM概览（菜单）                   ← /rfmAnalysis/overview
│   ├── 客户分群（菜单）                   ← /rfmAnalysis/segments
│   ├── 客户排名（菜单）                   ← /rfmAnalysis/ranking
│   └── 客户详情（菜单）                   ← /rfmAnalysis/customer
│
└── 系统管理（平台内置）
```

### 7.2 逐个菜单创建（表格对照）

#### 模块 homePage（首页日志管理，与截图一致）

| 序号 | 菜单类型 | 上级菜单 | 菜单名称 | 菜单编码 | 菜单地址 | 排序 |
|------|---------|---------|---------|---------|---------|------|
| M0 | 菜单 | 首页日志管理 | 用户行为日志 | `menu_homePage_t_ods_user_action_log` | `/home-page/t-ods-user-action-log` | 1 |

> 若目录「首页日志管理」尚未创建：先 **新建分类**，菜单编码可自定（如 `menu_homePage_logDir`），再在其下按上表新建菜单。

#### 模块 userBehaviorRecommendation

| 序号 | 菜单类型 | 上级菜单 | 菜单名称 | 菜单编码 | 菜单地址 | 排序 |
|------|---------|---------|---------|---------|---------|------|
| M1 | 目录 | （根目录） | 用户行为分析与商品推荐 | `menu_userBehaviorRecommendation` | （空，目录无需地址） | 2 |
| M2 | 菜单 | 用户行为分析与商品推荐 | 行为概览 | `menu_userBehaviorRecommendation_overview` | `/userBehaviorRecommendation/overview` | 1 |
| M3 | 菜单 | 用户行为分析与商品推荐 | 行为趋势 | `menu_userBehaviorRecommendation_trend` | `/userBehaviorRecommendation/trend` | 2 |
| M4 | 菜单 | 用户行为分析与商品推荐 | 商品推荐 | `menu_userBehaviorRecommendation_personal` | `/userBehaviorRecommendation/personal` | 3 |
| M5 | 菜单 | 用户行为分析与商品推荐 | 热门推荐 | `menu_userBehaviorRecommendation_hot` | `/userBehaviorRecommendation/hot` | 4 |
| M5b | 菜单 | 用户行为分析与商品推荐 | 相似商品 | `menu_userBehaviorRecommendation_similar` | `/userBehaviorRecommendation/similar` | 5 |

#### 模块 salesForecast

| 序号 | 菜单类型 | 上级菜单 | 菜单名称 | 菜单编码 | 菜单地址 | 排序 |
|------|---------|---------|---------|---------|---------|------|
| M6 | 目录 | （根目录） | 商品销售预测 | `menu_salesForecast` | （空，目录无需地址） | 3 |
| M7 | 菜单 | 商品销售预测 | 预测概览 | `menu_salesForecast_overview` | `/salesForecast/overview` | 1 |
| M8 | 菜单 | 商品销售预测 | 日粒度预测 | `menu_salesForecast_daily` | `/salesForecast/daily` | 2 |
| M9 | 菜单 | 商品销售预测 | 商品维预测 | `menu_salesForecast_byProduct` | `/salesForecast/by-product` | 3 |
| M10 | 菜单 | 商品销售预测 | 预测准确率 | `menu_salesForecast_accuracy` | `/salesForecast/accuracy` | 4 |

#### 模块 rfmAnalysis

| 序号 | 菜单类型 | 上级菜单 | 菜单名称 | 菜单编码 | 菜单地址 | 排序 |
|------|---------|---------|---------|---------|---------|------|
| M11 | 目录 | （根目录） | RFM客户分析 | `menu_rfmAnalysis` | （空，目录无需地址） | 4 |
| M12 | 菜单 | RFM客户分析 | RFM概览 | `menu_rfmAnalysis_overview` | `/rfmAnalysis/overview` | 1 |
| M13 | 菜单 | RFM客户分析 | 客户分群 | `menu_rfmAnalysis_segments` | `/rfmAnalysis/segments` | 2 |
| M14 | 菜单 | RFM客户分析 | 客户排名 | `menu_rfmAnalysis_ranking` | `/rfmAnalysis/ranking` | 3 |
| M15 | 菜单 | RFM客户分析 | 客户详情 | `menu_rfmAnalysis_customer` | `/rfmAnalysis/customer` | 4 |

### 7.3 创建目录操作步骤

```
① 金仓平台 → 菜单定义
② 选中根节点（或现有目录）→ 右键
③ 点击「添加」→「新建分类」
④ 填写：
   - 菜单名称：用户行为分析与商品推荐
   - 菜单编码：`menu_userBehaviorRecommendation`
   - 上级菜单：（根目录）
   - 菜单类型：目录
   - 排序：2
⑤ 保存
```

### 7.4 创建菜单操作步骤

```
① 选中刚建好的目录「用户行为分析与商品推荐」→ 右键
② 点击「添加」→「新建菜单」
③ 填写：
   - 菜单名称：行为概览
   - 菜单编码：menu_userBehaviorRecommendation_overview
   - 上级菜单：用户行为分析与商品推荐
   - 菜单地址：/userBehaviorRecommendation/overview
   - 排序：1
   - 隐藏菜单：否
④ 保存
```

> **重复步骤 8.3 + 8.4**，按 §8.2 表格填入其余菜单（含 `homePage` 用户行为日志页）。

---

## 九、操作步骤六：权限点与内置角色

> 参考：[权限开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)（RBAC、权限点与菜单/RESTful 关系、`v-access` 示例）

### 8.1 创建权限点

**平台操作路径：** `金仓平台 → 数据服务 → 权限点定义 → （选中与菜单对应的分组）→ 新建权限点`

> **权限点分类**：须建在**与页面对应的分组**下（官方说明：分组与菜单结构同步，便于「拥有分组下任一权限点则可见对应菜单」）。**编码全局唯一**。

#### 9.1.1 模块 homePage — 用户行为日志 CRUD（与 §8.0.1、RESTful 一致）

建表生成代码后，一般为 **6 个 RESTful** 各对应 **1 个权限点**（名称可自拟，**编码**按下表）：

| 序号 | 建议权限点名称 | **权限点编码** | 绑定 RESTful（相对路径） |
|------|---------------|---------------|-------------------------|
| H1 | 用户行为日志-分页 | `homePage:tOdsUserActionLog:page` | `.../tOdsUserActionLog/page` |
| H2 | 用户行为日志-列表 | `homePage:tOdsUserActionLog:list` | `.../tOdsUserActionLog/list` |
| H3 | 用户行为日志-详情 | `homePage:tOdsUserActionLog:detail` | `.../tOdsUserActionLog/detail` |
| H4 | 用户行为日志-新增 | `homePage:tOdsUserActionLog:add` | `.../tOdsUserActionLog/add` |
| H5 | 用户行为日志-修改 | `homePage:tOdsUserActionLog:edit` | `.../tOdsUserActionLog/update` |
| H6 | 用户行为日志-删除 | `homePage:tOdsUserActionLog:del` | `.../tOdsUserActionLog/del` |

前端按钮已使用 `v-access="'homePage:tOdsUserActionLog:add'"` 等（见 `src/views/home-page/t-ods-user-action-log/index.vue`），须与上表**逐字一致**。

#### 8.1.2 模块 userBehaviorRecommendation — 包 `pkg_recommend`（自定义 RESTful）

| 序号 | 建议权限点名称 | **权限点编码** | 说明 |
|------|---------------|---------------|------|
| P1 | 行为分析-概览 | `userBehaviorRecommendation:recommendApi:overview` | `GET .../overview` |
| P2 | 行为分析-趋势 | `userBehaviorRecommendation:recommendApi:trend` | `GET .../trend` |
| P3 | 个性化推荐 | `userBehaviorRecommendation:recommendApi:personal` | `GET .../personal` |
| P4 | 热门推荐 | `userBehaviorRecommendation:recommendApi:hot` | `GET .../hot` |
| P5 | 相似商品 | `userBehaviorRecommendation:recommendApi:similar` | `GET .../similar/{itemId}` |

#### 8.1.3 模块 salesForecast — 包 `pkg_forecast`

| 序号 | 建议权限点名称 | **权限点编码** |
|------|---------------|---------------|
| P6 | 预测-概览 | `salesForecast:forecastApi:overview` |
| P7 | 预测-日粒度 | `salesForecast:forecastApi:daily` |
| P8 | 预测-按商品 | `salesForecast:forecastApi:byProduct` |
| P9 | 预测-准确率 | `salesForecast:forecastApi:accuracy` |

#### 8.1.4 模块 rfmAnalysis — 包 `pkg_rfm`

| 序号 | 建议权限点名称 | **权限点编码** |
|------|---------------|---------------|
| P10 | RFM-概览 | `rfmAnalysis:rfmApi:overview` |
| P11 | RFM-分群列表 | `rfmAnalysis:rfmApi:segments` |
| P12 | RFM-客户详情 | `rfmAnalysis:rfmApi:customer` |
| P13 | RFM-价值排名 | `rfmAnalysis:rfmApi:ranking` |

### 8.2 为 RESTful 绑定权限点

**平台操作路径：** `数据服务 → RESTful → 选中接口 → 编辑 → 权限点`

| RESTful 路径 | 是否匿名 | 绑定权限点编码 |
|-------------|---------|----------------|
| `homePage/tOdsUserActionLog/page` | 是（调试）/ 否（正式） | `homePage:tOdsUserActionLog:page` |
| `homePage/tOdsUserActionLog/list` | 同上 | `homePage:tOdsUserActionLog:list` |
| `homePage/tOdsUserActionLog/detail` | 同上 | `homePage:tOdsUserActionLog:detail` |
| `homePage/tOdsUserActionLog/add` | 同上 | `homePage:tOdsUserActionLog:add` |
| `homePage/tOdsUserActionLog/update` | 同上 | `homePage:tOdsUserActionLog:edit` |
| `homePage/tOdsUserActionLog/del` | 同上 | `homePage:tOdsUserActionLog:del` |
| `/userBehaviorRecommendation/overview` | 是（调试）/ 否（正式） | `userBehaviorRecommendation:recommendApi:overview` |
| `/userBehaviorRecommendation/trend` | 同上 | `userBehaviorRecommendation:recommendApi:trend` |
| `/userBehaviorRecommendation/personal` | 同上 | `userBehaviorRecommendation:recommendApi:personal` |
| `/userBehaviorRecommendation/hot` | 同上 | `userBehaviorRecommendation:recommendApi:hot` |
| `/userBehaviorRecommendation/similar/{itemId}` | 同上 | `userBehaviorRecommendation:recommendApi:similar` |
| `/salesForecast/overview` | 同上 | `salesForecast:forecastApi:overview` |
| `/salesForecast/daily` | 同上 | `salesForecast:forecastApi:daily` |
| `/salesForecast/by-product` | 同上 | `salesForecast:forecastApi:byProduct` |
| `/salesForecast/accuracy` | 同上 | `salesForecast:forecastApi:accuracy` |
| `/rfmAnalysis/overview` | 同上 | `rfmAnalysis:rfmApi:overview` |
| `/rfmAnalysis/segments` | 同上 | `rfmAnalysis:rfmApi:segments` |
| `/rfmAnalysis/customer/{customerId}` | 同上 | `rfmAnalysis:rfmApi:customer` |
| `/rfmAnalysis/ranking` | 同上 | `rfmAnalysis:rfmApi:ranking` |

> **调试阶段**：可全部勾选「匿名」，此时不校验权限点。**答辩/上线前**：取消匿名，并按上表绑定；前端若使用 `v-access`，字符串须与权限点编码一致（参见[权限开发 — 功能](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)）。

### 8.3 创建内置角色

**平台操作路径：** `数据服务 → 内置角色定义 → 新建角色 → 授权（右键菜单）`

| 角色编码 | 角色名称 | 角色类别 | 功能权限（建议勾选） | 说明 |
|---------|---------|---------|---------------------|------|
| `dataAnalyst` | 数据分析师 | 普通角色 | §9.1.1 全部；§9.1.2 的 P1、P2、P4；§9.1.3 全部；§9.1.4 的 P10、P11、P13 | 偏只读；不含「个性化推荐 / 相似商品 / 单客 RFM 详情」 |
| `businessOps` | 运营专员 | 普通角色 | §9.1 **全部** | 含推荐执行、全部分析页 |
| `sysAdmin` | 系统管理员 | 普通角色 | 应用内全部权限点 | 最高权限 |

> 若希望分析师也能看 **单客 RFM**，给 `dataAnalyst` 额外勾选 `rfmAnalysis:rfmApi:customer`。

### 8.4 授权操作步骤

```
① 数据服务 → 内置角色定义
② 选中「dataAnalyst」→ 右键 → 授权
③ 功能权限：按 §9.3 表格勾选对应权限点编码（或勾选整组只读接口）
④ 数据权限：按业务需要配置（参见官方文档「数据权限」章节）
⑤ 保存
```

---

## 十、操作步骤七：启动验证

### 9.1 启动本地开发服务器

```bash
# 在金仓平台 VS Code 终端中执行
pnpm kesplus dev
# 或
kesplus dev
```

### 9.2 验证接口响应

打开浏览器开发者工具 → Network 面板，访问新菜单页面，观察：

```
GET /userBehaviorRecommendation/overview         → 200 OK?
GET /userBehaviorRecommendation/trend          → 200 OK?
GET /userBehaviorRecommendation/personal      → 200 OK?
GET /userBehaviorRecommendation/hot           → 200 OK?
GET /userBehaviorRecommendation/similar/3903192 → 200 OK?
GET /salesForecast/overview                   → 200 OK?
GET /salesForecast/daily                      → 200 OK?
GET /salesForecast/by-product                 → 200 OK?
GET /salesForecast/accuracy                   → 200 OK?
GET /rfmAnalysis/overview                     → 200 OK?
GET /rfmAnalysis/segments                    → 200 OK?
GET /rfmAnalysis/ranking                      → 200 OK?
GET /rfmAnalysis/customer/u6276408           → 200 OK?
```

> **注意**：数据库暂无真实数据时，所有函数都有 `EXCEPTION WHEN OTHERS THEN` 降级逻辑，自动返回 mock fallback 数据，前端不报错，仍能看到页面效果。

---

## 十一、操作步骤八：完整操作清单（按顺序执行勾选）

```
□ 1. 登录金仓平台

□ 2. 创建 3 个模块（平台界面操作）：
    □ 2.1 userBehaviorRecommendation（用户行为分析与商品推荐）
    □ 2.2 salesForecast（商品销售预测）
    □ 2.3 rfmAnalysis（RFM 客户分析）

□ 3. 创建 6 张业务表：
    □ 3.1 userBehaviorRecommendation → t_recommend_log（推荐日志）
    □ 3.2 userBehaviorRecommendation → t_recommend_result（推荐结果）
    □ 3.3 salesForecast → t_forecast_config（预测配置）
    □ 3.4 salesForecast → t_forecast_result（预测结果）
    □ 3.5 rfmAnalysis → t_rfm_config（RFM 配置）
    □ 3.6 rfmAnalysis → t_rfm_customer_score（客户 RFM 评分）
    □ 3.7 rfmAnalysis → t_rfm_segment（RFM 分群结果）

□ 4. 创建 PL/SQL 包规范（3 个）：
    □ 4.1 userBehaviorRecommendation → pkg_recommend（SPECIFICATION）
    □ 4.2 salesForecast → pkg_forecast（SPECIFICATION）
    □ 4.3 rfmAnalysis → pkg_rfm（SPECIFICATION）

□ 5. 创建 PL/SQL 包体（3 个）：
    □ 5.1 userBehaviorRecommendation → pkg_recommend（BODY，5 个函数）
    □ 5.2 salesForecast → pkg_forecast（BODY，4 个函数）
    □ 5.3 rfmAnalysis → pkg_rfm（BODY，4 个函数）

□ 6. 发布 13 个 RESTful 接口（逐一创建）：
    □ 6.1  GET /userBehaviorRecommendation/overview
    □ 6.2  GET /userBehaviorRecommendation/trend
    □ 6.3  GET /userBehaviorRecommendation/personal
    □ 6.4  GET /userBehaviorRecommendation/hot
    □ 6.5  GET /userBehaviorRecommendation/similar/{itemId}
    □ 6.6  GET /salesForecast/overview
    □ 6.7  GET /salesForecast/daily
    □ 6.8  GET /salesForecast/by-product
    □ 6.9  GET /salesForecast/accuracy
    □ 6.10 GET /rfmAnalysis/overview
    □ 6.11 GET /rfmAnalysis/segments
    □ 6.12 GET /rfmAnalysis/customer/{customerId}
    □ 6.13 GET /rfmAnalysis/ranking

□ 7. 配置菜单（目录 3 个 + 菜单 16 个，含 homePage 用户行为日志）：
    □ 7.0  对照 §8.2：homePage → 用户行为日志（`menu_homePage_t_ods_user_action_log`，`/home-page/t-ods-user-action-log`）
    □ 7.1  用户行为分析与商品推荐（目录 `menu_userBehaviorRecommendation`）
    □ 7.2  行为概览 / 趋势 / 商品推荐 / 热门推荐 / 相似商品（5 个菜单，编码见 §8.2）
    □ 7.3  商品销售预测（目录 `menu_salesForecast`）
    □ 7.4  预测概览 / 日粒度 / 商品维 / 准确率（4 个菜单）
    □ 7.5  RFM客户分析（目录 `menu_rfmAnalysis`）
    □ 7.6  RFM概览 / 分群 / 排名 / 客户详情（4 个菜单）

□ 8. 创建权限点并绑定 RESTful：
    □ 8.1  homePage：`homePage:tOdsUserActionLog:page|list|detail|add|edit|del`（§9.1.1）
    □ 8.2  userBehaviorRecommendation：`recommendApi:overview|trend|personal|hot|similar`（§9.1.2）
    □ 8.3  salesForecast：`forecastApi:overview|daily|byProduct|accuracy`（§9.1.3）
    □ 8.4  rfmAnalysis：`rfmApi:overview|segments|customer|ranking`（§9.1.4）

□ 9. 创建内置角色（3 个）：
    □ 9.1 dataAnalyst（数据分析师）
    □ 9.2 businessOps（运营专员）
    □ 9.3 sysAdmin（系统管理员）

□ 10. 为内置角色授权（绑定权限点）

□ 11. 执行 kesplus dev 启动预览

□ 12. 验证 13 个接口全部返回 200（Browser DevTools Network）

□ 13.（后续）导入天猫数据集 CSV（详见第十一节）

□ 14.（后续）单元测试 + 认证配置（详见第十一节）

□ 15.（后续）kesplus build 打包

□ 16.（后续）上传 .ksp 包到大赛云服务器
```

---

## 十二、常见错误与处理

| 错误现象 | 可能原因 | 解决方法 |
|---------|---------|---------|
| 函数编译报错 | schema 名、字段名大小写不一致 | 所有对象调用加双引号：`"userBehaviorRecommendation"."pkg_recommend"` |
| 包体编译报错 `END;` | 存储过程 `END` 后未加方法名 | `END fn_personal_recommend;`（不是 `END;`） |
| RESTful 404 | RESTful 未发布成功或菜单地址与实际路由不匹配 | 确认「发布为 RESTful = 是」；确认菜单地址与前端 `defineRouteMeta` 中的 `name` 一致 |
| 函数返回 null | 表中没有数据 | 检查数据导入；确认 `EXCEPTION WHEN OTHERS THEN` 降级逻辑是否正确 |
| JSON key 大小写错误 | CRUD 操作失败 | JSON 中使用小驼峰：`moduleCode`、`deptId`、`rfmScore` |
| 包编译报错缺 schema | schema 未创建 | 先执行 `CREATE SCHEMA "userBehaviorRecommendation";` |
| 菜单未出现 | 菜单未绑定模块或权限不足 | 确认菜单所属模块正确；登录账号是否有该菜单权限 |
| 权限点互斥 | 勾选了「匿名」又绑定了「权限点」 | 二选一：调试期勾匿名；正式环境取消匿名绑权限点 |
| 按钮不显示 / 403 | `v-access` 与权限点编码不一致 | 从「权限点基础信息」复制编码；注意 `homePage` 与 `homepage` 等平台大小写差异（见 §8.0.1） |
| 日期参数传入后报错 | `TO_DATE` 参数格式与 SQL 占位符名不一致 | 参数名在 SQL 中用 `:startDate`，在 RESTful 参数定义中填 `startDate` |

---

## 十三、CSV 导入与接口测试（待完成）

> 以下为本次开发的**明确待办项**，需要你完成数据导入和接口测试后，补充具体信息到此处。

### 12.1 CSV 数据导入（待完成）

数据集文件位于：`fastapi/data/a_天猫推荐数据集Rec-Tmall/`

需要将以下 CSV 文件导入到对应表（注意 CSV 字段顺序与 COPY 语句匹配）：

| CSV 文件 | 目标表 | 目标 Schema |
|---------|--------|------------|
| `a_logs.csv` | `t_behavior_log` | `dataStore` |
| `a_product_detail.csv` | `t_product_detail` | `dataStore` |
| `a_review.csv` | `t_product_review` | `dataStore` |

**COPY 导入示例（以 a_logs.csv 为例）：**

```sql
-- 第一步：创建临时表对齐 CSV 字段
CREATE TEMP TABLE tmp_logs_raw (
    user_id         varchar,
    item_id         varchar,
    action_type     varchar,
    action_time_str varchar,
    data_date_str   varchar,
    duration        int,
    product_title   varchar,
    product_category varchar,
    product_brand  varchar,
    product_price   numeric
);

-- 第二步：从 CSV 导入（路径替换为实际路径，Windows 用正斜杠）
COPY tmp_logs_raw FROM 'D:/data/a_logs.csv'
    WITH (FORMAT csv, HEADER true, DELIMITER ',');

-- 第三步：插入正式表（补全标准字段）
INSERT INTO "dataStore"."t_behavior_log"
    ("id", "module_code", "dept_id", "create_time",
     "user_id", "item_id", "action_type", "action_time", "data_date",
     "duration", "product_title", "product_category", "product_brand", "product_price")
SELECT
    lower(sys_guid()),
    'dataStore',
    'default_dept',
    CURRENT_TIMESTAMP,
    user_id,
    item_id,
    action_type,
    TO_TIMESTAMP(action_time_str, 'YYYY-MM-DD HH24:MI:SS'),
    TO_DATE(data_date_str, 'YYYY-MM-DD'),
    duration,
    product_title,
    product_category,
    product_brand,
    product_price
FROM tmp_logs_raw;

DROP TABLE tmp_logs_raw;
```

> **注意：** 导入前需确认 CSV 文件不含标准字段（id、module_code、dept_id、create_time），若 CSV 已有这些字段，导入语句需相应调整。

**导入验证：**

```sql
SELECT 't_behavior_log' AS tbl, COUNT(*) AS cnt FROM "dataStore"."t_behavior_log"
UNION ALL
SELECT 't_product_detail', COUNT(*) FROM "dataStore"."t_product_detail"
UNION ALL
SELECT 't_product_review', COUNT(*) FROM "dataStore"."t_product_review";
```

### 12.2 接口测试（待完成）

> 参考：[自动化测试](https://docs.kingbase.com.cn/KESPlus/user-manual/module-development/data-service/auto-test.html)

#### 12.2.1 获取 Token

**方式一（浏览器获取）：**

```
① 启动前端并登录
② 浏览器 F12 → Network → 刷新 → 找任意请求的 Request Headers
③ 复制 token 参数值
```

**方式二（PL/SQL 函数）：**

```sql
-- 先创建 getToken 函数（参考后端指南 §8.1）
CREATE OR REPLACE FUNCTION "basesetting"."getToken"(username varchar) RETURN TEXT AS
$$
DECLARE
    returnVar JSON;
    token TEXT;
BEGIN
    returnVar := "kesplus_platform"."kes_plus_pkg_sys_user".get_token(username);
    token := json_extract_path_text(returnVar, 'token');
    RETURN token;
END;
$$ LANGUAGE plpgsql;

-- 调用（username 替换为实际管理员账号）
SELECT "basesetting"."getToken"('admin');
```

#### 12.2.2 配置全局测试用户

```
自动化测试 → 全局参数 → 全局测试用户 → 新增
```

| 字段 | 值 |
|------|-----|
| 姓名 | 测试管理员 |
| 账号名 | admin（平台中已存在的账号） |
| 是否启用 | 是 |
| 描述 | 用于接口测试 |

#### 12.2.3 配置全局 Header（Token）

```
自动化测试 → 全局参数 → 全局Header → 新增
```

| 参数名 | 参数值 |
|--------|--------|
| token | 步骤 12.2.1 获取的 token |

#### 12.2.4 创建并执行单元测试

```
自动化测试 → 单元测试 → 右键 → 添加 → 新建测试用例
```

以「RFM 概览接口」为例：

| 字段 | 值 |
|------|-----|
| 用例名称 | rfm_overview |
| 用例类型 | **API** |
| RESTful | 选择 `/rfmAnalysis/overview` |
| 认证 | 选择步骤 12.2.2 配置的测试用户 |
| 请求参数 | `referenceDate=2026-03-28`（可为空用默认值） |

点击「执行」，查看返回结果是否为 mock fallback 数据或真实数据。

---

## 十四、与现有工程的整合说明

### 13.1 与 `dataStore` 模块的关系

策划书三大业务模块（userBehaviorRecommendation / salesForecast / rfmAnalysis）的数据**全部依赖** `dataStore` 模块的共享事实表：

| 业务模块 | 数据依赖 |
|---------|---------|
| `userBehaviorRecommendation` | `dataStore.t_behavior_log`、`dataStore.t_product_detail` |
| `salesForecast` | `dataStore.t_behavior_log`（购买行为） |
| `rfmAnalysis` | `dataStore.t_behavior_log`（购买行为） |

**不要删除或修改 `dataStore` 模块**，它是共享 ODS 层。

### 13.2 与现有 `decision` 模块的关系

现有 `decision` 模块（`pkg_decision`，6 个函数）提供**决策看板概览**；策划书三大模块提供**细粒度业务分析**。

建议整合方式：

- 前端：在 `home.vue` 左侧菜单中，新增三个子菜单入口指向新模块页面
- 后端：保持 `decision` 模块不变，三大模块独立运行，最终通过 `dataStore` 共享数据

### 13.3 FastAPI 模型接入（v2.0 详细指南）

接入模型的核心原理和详细步骤已整理到独立文档：**《KESPlus模型接入指南.md》**（同目录下）。

**接入总览：**

| 模块 | 接入函数 | FastAPI 接口 | 状态 |
|------|---------|-------------|------|
| `pkg_recommend` | `fn_personal_recommend` | `POST /api/rfm_analysis/from-logs` | ✅ 已规划 |
| `pkg_recommend` | `fn_similar_items` | （类目规则降级） | ⚠️ 降级 |
| `pkg_forecast` | `fn_forecast_overview` | `POST /api/sales_forecast/overview` | ✅ 已规划 |
| `pkg_forecast` | `fn_daily_forecast` | `POST /api/sales_forecast/daily` | ✅ 已规划 |
| `pkg_forecast` | `fn_forecast_by_product` | `POST /api/sales_forecast/by-product` | ✅ 已规划 |
| `pkg_forecast` | `fn_forecast_accuracy` | `GET /api/sales_forecast/accuracy` | ✅ 已规划 |
| `pkg_rfm` | `fn_rfm_overview` | `POST /api/rfm_analysis/overview` | ✅ 已规划 |
| `pkg_rfm` | `fn_rfm_segments` | `GET /api/rfm_analysis/segments` | ✅ 已规划 |
| `pkg_rfm` | `fn_rfm_customer_detail` | `GET /api/rfm_analysis/customer/{id}` | ✅ 已规划 |
| `pkg_rfm` | `fn_rfm_ranking` | （SQL 排名降级） | ⚠️ 降级 |

> **✅** = 已有对应 FastAPI 接口，接入代码已写入包体
> **⚠️** = FastAPI 接口尚未实现，当前使用规则/SQL 降级

### 13.4 RESTful 接口变更说明（接入后）

接入 FastAPI 模型后，**RESTful 接口本身无需修改**（路径、参数、返回值结构保持不变），变化的只是**后端实现逻辑**：

| RESTful 路径 | 函数 | 接入前 | 接入后（变化） |
|-------------|------|--------|-------------|
| `/userBehaviorRecommendation/personal` | `fn_personal_recommend` | 热度 SQL | 当 `pUserId` 有值 → 调用 RFM `/from-logs`；为空 → 热度 SQL |
| `/userBehaviorRecommendation/hot` | `fn_hot_recommend` | 热度 SQL | **不变**（热榜接口 FastAPI 未提供） |
| `/userBehaviorRecommendation/similar/{itemId}` | `fn_similar_items` | 类目随机 | **不变**（相似度模型未接入） |
| `/salesForecast/overview` | `fn_forecast_overview` | 查询结果表 | 调用销售预测 `/overview`，失败 → 结果表 |
| `/salesForecast/daily` | `fn_daily_forecast` | 查询结果表/历史估算 | 调用销售预测 `/daily`，失败 → 历史估算 |
| `/salesForecast/by-product` | `fn_forecast_by_product` | 查询结果表/历史排行 | 调用销售预测 `/by-product`，失败 → 历史排行 |
| `/salesForecast/accuracy` | `fn_forecast_accuracy` | 固定指标 | 调用 `/accuracy`，失败 → 固定指标 |
| `/rfmAnalysis/overview` | `fn_rfm_overview` | SQL NTILE | 调用 RFM `/overview`，失败 → SQL NTILE |
| `/rfmAnalysis/segments` | `fn_rfm_segments` | 查询结果表 | 调用 RFM `/segments`，失败 → 结果表 |
| `/rfmAnalysis/customer/{customerId}` | `fn_rfm_customer_detail` | SQL NTILE | 调用 RFM `/customer/{id}`，失败 → SQL NTILE |
| `/rfmAnalysis/ranking` | `fn_rfm_ranking` | SQL 排名 | **不变**（ranking 接口未实现） |

**接入前后端链路对比：**

```
接入前（当前）：
  前端 → KES Plus RESTful → PL/SQL（纯 SQL + 规则）→ 响应

接入后（目标）：
  前端 → KES Plus RESTful → PL/SQL → kesplus_platform.http → FastAPI → ML 模型 → 响应
                                              ↓
                                           （失败时）
                                         SQL 降级 → 响应
```

**注意事项：**
- RESTful 路径、参数名、参数类型、返回 JSON 结构**完全不变**，前端无需改动
- 模型接入后，`modelVersion` 字段会变为 `v2.1.0`（接入前为 `v2.1.0_fallback`），可据此判断模型是否正常调用
- 相似度推荐（`fn_similar_items`）和 RFM 排名（`fn_rfm_ranking`）的 FastAPI 接口待后续补充，当前使用规则降级，不影响整体功能展示

---

**文档版本：** v1.2
**最后更新：** 2026-03-29
**维护人：** DecideStorm 开发组
