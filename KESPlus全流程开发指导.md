# DecideStorm — KES Plus 全流程开发指导手册

> **版本：** v3.0
> **日期：** 2026-03-27
> **项目：** DecideStorm 电子商务智能决策支持系统
> **平台：** KES Plus + KingbaseES V9
> **参考文档：**
> - [模块开发概述](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/modulereadme.html)
> - [函数开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/function.html)
> - [存储过程开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/procedure.html)
> - [包开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/package.html)
> - [RESTful 开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/restful.html)
> - [权限开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)
> - [自动化测试](https://docs.kingbase.com.cn/KESPlus/user-manual/module-development/data-service/auto-test.html)

---

## 目录

1. [现状总览：已完成 vs 未完成](#一现状总览已完成-vs-未完成)
2. [金仓开发规范速查（必须遵守）](#二金仓开发规范速查必须遵守)
3. [全流程开发步骤（按序执行）](#三全流程开发步骤按序执行)
   - [步骤 1：补建缺失的数据表](#步骤-1补建缺失的数据表)
   - [步骤 2：导入原始数据集](#步骤-2导入原始数据集)
   - [步骤 3：创建行为聚合表与 ETL 过程](#步骤-3创建行为聚合表与-etl-过程)
   - [步骤 4：完善 decision 包（补齐 create_time 依赖）](#步骤-4完善-decision-包补齐-create_time-依赖)
   - [步骤 5：修复 RESTful 参数（核心 bug）](#步骤-5修复-restful-参数核心-bug)
   - [步骤 6：配置权限点并绑定接口](#步骤-6配置权限点并绑定接口)
   - [步骤 7：前端联调（mock → 真实接口）](#步骤-7前端联调-mock--真实接口)
   - [步骤 8：单元测试验证（配置认证）](#步骤-8单元测试验证配置认证)
4. [完整 SQL 脚本汇总](#四完整-sql-脚本汇总)
5. [常见问题与解决方案](#五常见问题与解决方案)

---

## 一、现状总览：已完成 vs 未完成

### ✅ 已完成（可直接用）

| 类别 | 内容 | 位置/状态 |
|------|------|----------|
| **应用** | `FinancialSystem01` 应用已创建 | KES Plus 平台 |
| **模块** | `dataStore`、`homePage`、`decision` 三个模块已建 | KES Plus 平台 |
| **表** | `dataStore.t_behavior_log` 已建（含数据） | `new/Financial_system_01/.kesplus/initDB/ddl/table/` |
| **表** | `dataStore.t_product_detail` 已建（但字段可能有缺失） | 同上 |
| **表** | `homePage.t_ods_user_action_log` 已建（CRUD 已生成） | 同上 |
| **包** | `decision.pkg_decision` 已创建（6 个函数均有 EXCEPTION fallback） | `new/Financial_system_01/.kesplus/sql/决策看板/包/pkg_decision.kpkg` |
| **RESTful** | 6 个决策接口已注册（但参数有 bug） | `new/Financial_system_01/.kesplus/sql/决策看板/数据服务/RESTful/*.krsf` |
| **前端页面** | 决策看板 `home.vue` 及各 Section 组件已创建 | `new/Financial_system_01/src/views/home.vue` |
| **前端 API** | `decision-api.js` 已创建 | `new/Financial_system_01/src/views/dashboard/api/decision-api.js` |
| **Mock 数据** | `mock-data.js` 已创建（fallback 兜底） | `new/Financial_system_01/src/views/dashboard/api/mock-data.js` |

### ❌ 未完成（按优先级）

| 优先级 | 任务 | 影响 |
|--------|------|------|
| **P0** | 修复 RESTful 参数 bug（`#{pStartDate}` 应为 `#{startDate}`） | 6 个接口全部报 500 |
| **P0** | 建 `dataStore.t_product_review` 表 | `fn_review_insight` 查不到数据 |
| **P0** | 建 `dataStore.t_behavior_stats` 表 + ETL 过程 | `fn_overview` 等无法聚合 |
| **P0** | 补 `t_product_detail` 的 `create_time` 字段 | 可能有依赖 |
| **P1** | 导入原始数据集（CSV → KingbaseES） | 数据层为空 |
| **P1** | 配置权限点 + 绑定接口 | 接口无法访问 |
| **P1** | 前端联调（mock-data.js → 真实 API） | 页面无真实数据 |
| **P2** | 单元测试 + 认证配置 | 接口无法测试 |

---

## 二、金仓开发规范速查（必须遵守）

### 2.1 命名规范

| 对象 | 规范 | 正确示例 | 错误示例 |
|------|------|---------|---------|
| **应用编码** | 大驼峰（首字母大写） | `FinancialSystem01` | `financial_system_01` |
| **模块编码** | **小驼峰**（首字母小写，无分隔符） | `dataStore`、`homePage`、`decision` | `data_store` |
| **表名** | 下划线命名法，带 `t_` 前缀 | `t_product_detail` | `product_detail` |
| **字段名** | 下划线命名法 | `item_id`、`user_id` | `itemId`、`userId` |
| **函数名** | 小驼峰，`fn_` 前缀 | `fn_get_overview` | `func_overview` |
| **存储过程名** | 小驼峰，`proc_` 前缀 | `proc_insert_log` | `insertLog` |
| **包名** | 小驼峰，`pkg_` 前缀 | `pkg_decision` | `PkgDecision` |
| **RESTful 路径** | 小写，中划线分隔 | `/decision/overview` | `/Decision/Overview` |

### 2.2 JSON 字段命名规范

调用 KES Plus CRUD 方法时，JSON 中的 key 必须用**小驼峰**（与数据库下划线字段对应）：

| 数据库字段 | JSON key |
|-----------|---------|
| `module_code` | `moduleCode` |
| `dept_id` | `deptId` |
| `item_id` | `itemId` |
| `user_id` | `userId` |
| `action_type` | `actionType` |
| `action_time` | `actionTime` |

### 2.3 所有对象调用格式（必须带双引号包裹）

```sql
-- 表调用：必须带 schema 前缀
SELECT * FROM "dataStore"."t_product_detail";

-- 包内函数调用：schema + 包名 + 函数名
SELECT "decision"."pkg_decision"."fn_overview"();

-- 参数占位符：用 $1, $2...（不是 :=）
WHERE id = $1
```

### 2.4 每个业务表必须包含的标准字段

```sql
CREATE TABLE "模块编码"."t_表名" (
    "id"          varchar(32 char) NOT NULL,  -- 主键（UUID）
    "module_code" varchar(50 char) NOT NULL,  -- 模块代码（固定值）
    "dept_id"     varchar(32 char) NOT NULL,  -- 部门ID（必须！用于数据隔离）
    "create_time" datetime NULL,              -- 创建时间
    -- 以下为业务字段
    ...
    CONSTRAINT "t_表名_id_pk" PRIMARY KEY (id)
);
```

---

## 三、全流程开发步骤（按序执行）

---

### 步骤 1：补建缺失的数据表

#### 1.1 建 `t_product_review`（商品评价表）

> **必须！** `fn_review_insight` 函数目前查询这张表，但数据库里还没有。

**平台操作路径：**

```
金仓平台 → dataStore 模块 → 表 → 新建表 → 填写表名
```

**或直接在 SQL 编辑器中执行：**

```sql
-- ============================================================
-- 模块：dataStore
-- 表名：t_product_review（商品评价）
-- 来源：天猫推荐数据集 a_review.csv
-- 说明：存放商品评价数据，供决策看板评论分析板块使用
-- ============================================================
CREATE TABLE "dataStore"."t_product_review" (
    "id"          varchar(32 char) NOT NULL,
    "module_code" varchar(50 char) NOT NULL,
    "dept_id"     varchar(32 char) NOT NULL,
    "create_time" datetime NULL,
    -- 业务字段
    "item_id"     varchar(50 char) NOT NULL,        -- 商品ID
    "rater_uid"   varchar(50 char) NOT NULL,        -- 评价用户ID
    "feedback"    text NULL,                          -- 评价内容/分数
    "sentiment"   varchar(10 char) NULL,             -- 情绪标注：positive/neutral/negative
    "update_time" datetime NULL                      -- 更新时间
);
COMMENT ON TABLE "dataStore"."t_product_review" IS '商品评价表';
COMMENT ON COLUMN "dataStore"."t_product_review"."id" IS '主键';
COMMENT ON COLUMN "dataStore"."t_product_review"."module_code" IS '模块代码';
COMMENT ON COLUMN "dataStore"."t_product_review"."dept_id" IS '部门ID';
COMMENT ON COLUMN "dataStore"."t_product_review"."item_id" IS '商品ID';
COMMENT ON COLUMN "dataStore"."t_product_review"."rater_uid" IS '评价用户ID';
COMMENT ON COLUMN "dataStore"."t_product_review"."feedback" IS '评价内容/分数';
COMMENT ON COLUMN "dataStore"."t_product_review"."sentiment" IS '情绪标注：positive-正向/neutral-中性/negative-负向';
```

#### 1.2 建 `t_behavior_stats`（行为聚合统计表）

> **必须！** `fn_overview` 等函数依赖此表做预聚合，避免前端直查大表。

```sql
-- ============================================================
-- 模块：dataStore
-- 表名：t_behavior_stats（行为聚合统计，按天聚合）
-- 说明：预聚合数据，供决策看板概览板块快速查询
-- ============================================================
CREATE TABLE "dataStore"."t_behavior_stats" (
    "id"          varchar(32 char) NOT NULL,
    "module_code" varchar(50 char) NOT NULL,
    "dept_id"     varchar(32 char) NOT NULL,
    "create_time" datetime NULL,
    -- 业务字段
    "stat_date"   date NOT NULL,                     -- 统计日期
    "stat_type"   varchar(20 char) NOT NULL,        -- 统计类型：overall/category/brand
    "target_id"   varchar(50 char) NULL,            -- 目标ID（类目/品牌ID）
    "target_name" varchar(200 char) NULL,            -- 目标名称
    "click_count" int NULL DEFAULT 0,               -- 点击次数
    "cart_count"  int NULL DEFAULT 0,               -- 加购次数
    "order_count" int NULL DEFAULT 0,               -- 购买次数
    "collect_count" int NULL DEFAULT 0,               -- 收藏次数
    "unique_users" int NULL DEFAULT 0,              -- 独立用户数
    "update_time" datetime NULL                      -- 更新时间
);
COMMENT ON TABLE "dataStore"."t_behavior_stats" IS '行为聚合统计表';
COMMENT ON COLUMN "dataStore"."t_behavior_stats"."stat_date" IS '统计日期';
COMMENT ON COLUMN "dataStore"."t_behavior_stats"."stat_type" IS '统计类型：overall-总览/category-类目/brand-品牌';
COMMENT ON COLUMN "dataStore"."t_behavior_stats"."target_id" IS '目标ID';
COMMENT ON COLUMN "dataStore"."t_behavior_stats"."target_name" IS '目标名称';
```

#### 1.3 确认 `t_product_detail` 字段完整

当前 `t_product_detail` 表可能缺少 `create_time` 字段。执行以下 SQL 检查：

```sql
-- 检查 t_product_detail 所有字段
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'dataStore' AND table_name = 't_product_detail'
ORDER BY ordinal_position;
```

如果 **没有 `create_time`**，补建：

```sql
-- 补建 create_time 字段
ALTER TABLE "dataStore"."t_product_detail"
    ADD COLUMN IF NOT EXISTS "create_time" datetime NULL;
```

#### 1.4 创建主键约束（如缺失）

```sql
-- 给 t_product_review 添加主键约束
ALTER TABLE "dataStore"."t_product_review"
    ADD CONSTRAINT "t_product_review_id_pk" PRIMARY KEY (id);

-- 给 t_behavior_stats 添加主键约束
ALTER TABLE "dataStore"."t_behavior_stats"
    ADD CONSTRAINT "t_behavior_stats_id_pk" PRIMARY KEY (id);
```

---

### 步骤 2：导入原始数据集

#### 2.1 数据集来源

数据集存放在项目目录：`fastapi/data/a_天猫推荐数据集Rec-Tmall/`。

三个核心 CSV 文件：

| CSV 文件 | 对应表 | 说明 |
|---------|--------|------|
| `a_product_detail.csv` | `dataStore.t_product_detail` | 商品主数据 |
| `a_logs.csv` | `dataStore.t_behavior_log` | 用户行为日志 |
| `a_review.csv` | `dataStore.t_product_review` | 商品评价 |

#### 2.2 导入方式（推荐：COPY 命令）

> **前提：** 确保 KingbaseES 服务已启动，且你有数据库连接权限。

在 KingbaseES 的 `ksql` 工具或 KES Plus SQL 编辑器中执行：

```sql
-- ============================================================
-- 第一步：准备数据（生成带标准字段的导入数据）
-- 为每条记录生成 id、module_code、dept_id、create_time
-- ============================================================

-- 【重要】先在 KingbaseES 中创建数据导入临时表（无标准字段，只含业务字段）
-- 以下以 a_logs.csv 为例（其他表同理）

-- 临时表：行为日志原始数据（不含标准字段）
CREATE TEMP TABLE tmp_behavior_log_raw (
    user_id         varchar(50),
    item_id         varchar(50),
    action_type     varchar(20),
    action_time_str varchar(30),
    data_date_str   varchar(10),
    duration        int,
    product_title   varchar(500),
    product_category varchar(200),
    product_brand   varchar(200),
    product_price   numeric(12,2)
);

-- 从 CSV 复制数据（路径替换为你实际的 CSV 文件路径）
COPY tmp_behavior_log_raw FROM '/path/to/a_logs.csv'
    WITH (FORMAT csv, HEADER true, DELIMITER ',');

-- 插入到正式表（补充标准字段）
INSERT INTO "dataStore"."t_behavior_log"
    ("id", "module_code", "dept_id", "create_time",
     "user_id", "item_id", "action_type", "action_time", "data_date",
     "duration", "product_title", "product_category", "product_brand", "product_price")
SELECT
    lower(sys_guid()) AS id,
    'dataStore' AS module_code,
    'default_dept' AS dept_id,
    CURRENT_TIMESTAMP AS create_time,
    user_id,
    item_id,
    action_type,
    TO_TIMESTAMP(action_time_str, 'YYYY-MM-DD HH24:MI:SS') AS action_time,
    TO_DATE(data_date_str, 'YYYY-MM-DD') AS data_date,
    duration,
    product_title,
    product_category,
    product_brand,
    product_price
FROM tmp_behavior_log_raw;

-- 清理临时表
DROP TABLE tmp_behavior_log_raw;
```

> **路径注意：** Windows 系统下 CSV 路径写法如 `D:/data/a_logs.csv` 或 `D:\\data\\a_logs.csv`。

#### 2.3 导入验证

```sql
-- 验证各表数据量
SELECT 't_behavior_log' AS tbl, COUNT(*) AS cnt FROM "dataStore"."t_behavior_log"
UNION ALL
SELECT 't_product_detail', COUNT(*) FROM "dataStore"."t_product_detail"
UNION ALL
SELECT 't_product_review', COUNT(*) FROM "dataStore"."t_product_review";
```

---

### 步骤 3：创建行为聚合表与 ETL 过程

> 这步可选但强烈推荐。不做的话 `fn_overview` 等函数会直接查 `t_behavior_log`（大数据量时慢），但不影响功能。

#### 3.1 创建 ETL 存储过程

```sql
-- ============================================================
-- 模块：dataStore
-- 存储过程：proc_behavior_stats_etl
-- 功能：将 t_behavior_log 按天聚合到 t_behavior_stats
-- 调用方式：CALL "dataStore"."proc_behavior_stats_etl"('2026-03-01', '2026-03-27');
-- ============================================================
CREATE OR REPLACE PROCEDURE "dataStore"."proc_behavior_stats_etl"(
    p_start_date DATE,
    p_end_date   DATE
) AS
DECLARE
    v_id       varchar;
    v_stat_cnt int := 0;
BEGIN
    -- 按日期范围删除旧聚合数据（避免重复）
    DELETE FROM "dataStore"."t_behavior_stats"
    WHERE stat_date BETWEEN p_start_date AND p_end_date
      AND stat_type = 'overall';

    -- 按天聚合总览数据
    INSERT INTO "dataStore"."t_behavior_stats"
        ("id", "module_code", "dept_id", "create_time",
         "stat_date", "stat_type", "target_id", "target_name",
         "click_count", "cart_count", "order_count", "collect_count", "unique_users")
    SELECT
        lower(sys_guid()),
        'dataStore',
        COALESCE(dept_id, 'default_dept'),
        CURRENT_TIMESTAMP,
        data_date,
        'overall',
        NULL,
        '整体',
        COUNT(CASE WHEN action_type = 'click'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'cart'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
        COUNT(CASE WHEN action_type = 'collect' THEN 1 END),
        COUNT(DISTINCT user_id)
    FROM "dataStore"."t_behavior_log"
    WHERE data_date BETWEEN p_start_date AND p_end_date
    GROUP BY data_date, dept_id;

    -- 按天+类目聚合
    INSERT INTO "dataStore"."t_behavior_stats"
        ("id", "module_code", "dept_id", "create_time",
         "stat_date", "stat_type", "target_id", "target_name",
         "click_count", "cart_count", "order_count", "collect_count", "unique_users")
    SELECT
        lower(sys_guid()),
        'dataStore',
        COALESCE(dept_id, 'default_dept'),
        CURRENT_TIMESTAMP,
        data_date,
        'category',
        product_category,
        product_category,
        COUNT(CASE WHEN action_type = 'click'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'cart'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
        COUNT(CASE WHEN action_type = 'collect' THEN 1 END),
        COUNT(DISTINCT user_id)
    FROM "dataStore"."t_behavior_log"
    WHERE data_date BETWEEN p_start_date AND p_end_date
      AND product_category IS NOT NULL
    GROUP BY data_date, dept_id, product_category;

    GET DIAGNOSTICS v_stat_cnt = ROW_COUNT;
    RAISE NOTICE 'ETL 完成，插入了 % 条聚合记录', v_stat_cnt;

END;
$$ LANGUAGE plpgsql;
```

#### 3.2 执行 ETL

```sql
-- 执行 ETL（将历史数据全部聚合，可按需调整日期范围）
CALL "dataStore"."proc_behavior_stats_etl"('2020-01-01', CURRENT_DATE);
```

---

### 步骤 4：完善 decision 包（补齐 create_time 依赖）

当前 `pkg_decision` 中的函数在异常时会返回 fallback mock 数据，这是**设计好的降级策略**。但需要注意：

#### 4.1 确认 fn_overview 中对 create_time 的引用

`fn_overview` 函数里有一处：

```sql
-- 当前代码（第120行附近）：
FROM "dataStore"."t_product_review"
WHERE create_time::DATE BETWEEN pStartDate AND pEndDate
```

`create_time` 字段已在步骤 1.3 补建。如果 `t_product_review` 还没有数据，这行查询返回空，不会报错（EXCEPTION 会兜底）。

#### 4.2 可选优化：让函数在无数据时也返回真实空结构

找到 `pkg_decision` 包中的 EXCEPTION 块，将 fallback 数据改为更接近真实的结构。**建议保留当前的 fallback**，因为它能保证前端在数据库为空时依然能展示 demo 数据，这对答辩演示很有用。

---

### 步骤 5：修复 RESTful 参数（核心 bug）

> ⚠️ **这是导致接口 401/500 的根本原因！**

当前 `.krsf` 文件中 SQL 内容错误：

**错误写法：**

```sql
-- ❌ 错误：用了 JavaScript 参数占位符 #{pStartDate}
SELECT decision.pkg_decision.fn_overview(#{pStartDate},#{pStartDate});
```

**正确写法：**

```sql
-- ✅ 正确：用数据库参数占位符 #{startDate}（与 params 中 name 对应）
SELECT "decision"."pkg_decision"."fn_overview"(#{startDate}, #{endDate});
```

#### 5.1 逐个修复 6 个 .krsf 文件

在 KES Plus 平台中，按以下路径操作：

```
数据服务 → RESTful → 决策看板概览 → 编辑 → SQL 语句
```

将 SQL 内容改为正确格式。以下是每个接口的正确 SQL：

| 接口名称 | RESTful 路径 | 正确 SQL 语句 |
|---------|-------------|-------------|
| 决策看板概览 | `/decision/overview` | `SELECT "decision"."pkg_decision"."fn_overview"(#{startDate}, #{endDate});` |
| 商品分析 | `/decision/product-insight` | `SELECT "decision"."pkg_decision"."fn_product_insight"(#{startDate}, #{endDate});` |
| 评价分析 | `/decision/review-insight` | `SELECT "decision"."pkg_decision"."fn_review_insight"(#{startDate}, #{endDate});` |
| 行为分析 | `/decision/behavior-insight` | `SELECT "decision"."pkg_decision"."fn_behavior_insight"(#{startDate}, #{endDate});` |
| 模型状态 | `/decision/model-insight` | `SELECT "decision"."pkg_decision"."fn_model_insight"(#{modelType});` |
| 系统状态 | `/decision/system-status` | `SELECT "decision"."pkg_decision"."fn_system_status"(#{appCode});` |

同时确认每个接口的**参数定义**中，参数名与 SQL 占位符一致：

```
参数名：startDate    类型：string    来源：query    必填：否
参数名：endDate      类型：string    来源：query    必填：否
```

---

### 步骤 6：配置权限点并绑定接口

#### 6.1 创建权限点

> 参考：[权限开发](https://docs.kingbase.com.cn/KESPlus/getting-started/application-module/permission.html)

**平台操作路径：**

```
数据服务 → 权限点定义 → 新建权限点
```

按以下表格创建权限点：

| 权限点编码 | 权限点名称 | 所属模块 | 说明 |
|-----------|-----------|---------|------|
| `view_decision` | 查看决策看板 | decision | 允许访问决策看板所有接口 |
| `exec_data_import` | 执行数据导入 | dataStore | 允许导入 CSV 数据 |
| `manage_crud` | 管理日志CRUD | homePage | 允许增删改查日志记录 |

#### 6.2 为 RESTful 绑定权限点

**平台操作路径：**

```
数据服务 → RESTful → 决策看板概览 → 编辑 → 权限点
```

| 接口 | 是否匿名 | 权限点 |
|------|---------|--------|
| `/decision/overview` | **是**（调试用） | `view_decision` |
| `/decision/product-insight` | **是** | `view_decision` |
| `/decision/review-insight` | **是** | `view_decision` |
| `/decision/behavior-insight` | **是** | `view_decision` |
| `/decision/model-insight` | **是** | `view_decision` |
| `/decision/system-status` | **是** | `view_decision` |

> **调试阶段用匿名（`is_anonymous=1`），答辩/上线前改为非匿名 + 绑定权限点。**

#### 6.3 创建内置角色（如需要）

```
系统管理 → 内置角色定义 → 新建角色
```

| 角色编码 | 角色名称 | 权限列表 |
|---------|---------|---------|
| `decision_viewer` | 决策看板查看者 | `view_decision` |
| `data_manager` | 数据管理员 | `view_decision`, `exec_data_import`, `manage_crud` |

---

### 步骤 7：前端联调（mock → 真实接口）

当前 `home.vue` 使用 `useDashboardState()` 管理状态。需要确认该 hook 如何切换 mock/真实数据。

#### 7.1 检查 useDashboardState 实现

找到 `src/views/dashboard/modules/use-dashboard-state.js`（或 `.ts`），检查是否有 `mockMode` 开关。

如果有类似以下的逻辑：

```javascript
// 从 mock-data.js 获取
import { getDecisionMockData } from "../api/mock-data.js";

// 切换 mock / 真实数据
if (import.meta.env.VITE_USE_MOCK === "true") {
  overview.value = getDecisionMockData("overview");
} else {
  const res = await overviewApi({ startDate, endDate });
  overview.value = res.data;
}
```

则只需修改环境变量或条件判断即可切换。

#### 7.2 直接联调（去掉 mock）

在 `useDashboardState` 中，将请求改为直接调用真实 API：

```javascript
import {
  overviewApi,
  productInsightApi,
  reviewInsightApi,
  behaviorInsightApi,
  modelInsightApi,
  systemStatusApi,
} from "../api/decision-api.js";

// 获取真实数据
async function fetchOverview() {
  try {
    const res = await overviewApi({
      startDate: dateFormat(subDays(new Date(), 7)),
      endDate: dateFormat(new Date()),
    });
    overview.value = res.data || res; // 视实际返回结构调整
  } catch (e) {
    // 降级到 mock
    overview.value = getDecisionMockData("overview");
  }
}
```

#### 7.3 确认 API 返回结构

KES Plus RESTful 标准返回结构为：

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

如果 `decision-api.js` 用了 `appPrefix: true`，平台会自动处理包装，接口返回可能直接就是数据。需要根据实际测试结果调整前端的 `res.data` 取值路径。

---

### 步骤 8：单元测试验证（配置认证）

> 参考：[自动化测试](https://docs.kingbase.com.cn/KESPlus/user-manual/module-development/data-service/auto-test.html)

#### 8.1 获取 Token

**方式一（推荐）：浏览器获取**

1. 启动前端应用并登录
2. 打开浏览器开发者工具（F12）→ Network 面板
3. 刷新页面，找到任意请求的 Request Headers
4. 复制 `token` 参数的值（约 32 位字符串）

**方式二：PL/SQL 函数获取**

```sql
-- 先创建 getToken 函数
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

-- 调用（username 为平台管理员账号）
SELECT "basesetting"."getToken"('admin');
```

#### 8.2 配置全局测试用户

```
自动化测试 → 全局参数 → 全局测试用户 → 新增
```

| 字段 | 填什么 |
|------|--------|
| 姓名 | 测试管理员 |
| 账号名 | 平台中已存在的账号（如 `admin`） |
| 是否启用 | 是 |
| 描述 | 用于单元测试认证 |

#### 8.3 配置全局 Header（Token）

```
自动化测试 → 全局参数 → 全局Header → 新增
```

| 参数名 | 参数值 |
|--------|--------|
| token | 第 8.1 步获取的 token 值 |

#### 8.4 创建单元测试

```
自动化测试 → 单元测试 → 右键 → 添加 → 新建测试用例
```

以「概览接口」为例：

| 字段 | 填什么 |
|------|--------|
| 用例名称 | decision_overview |
| 用例类型 | **API** |
| RESTful | 选择 `/decision/overview` |
| 认证 | 选择第 8.2 步配置的全局测试用户 |
| 请求参数 | `startDate=2026-03-20`, `endDate=2026-03-27`（可为空用默认值） |

点击「执行」，查看返回结果是否为 mock fallback 数据或真实数据。

---

## 四、完整 SQL 脚本汇总

以下脚本按顺序执行，可一次性完成步骤 1~3 的所有数据库对象创建。

```sql
-- ============================================================
-- DecideStorm 数据库初始化脚本（一次性执行）
-- 执行顺序：① 建表 → ② 补字段 → ③ 建 ETL 过程 → ④ 执行 ETL
-- ============================================================

-- ============================================================
-- 第1段：建表
-- ============================================================

-- 表1：t_product_review（商品评价）
CREATE TABLE IF NOT EXISTS "dataStore"."t_product_review" (
    "id"          varchar(32 char) NOT NULL,
    "module_code" varchar(50 char) NOT NULL,
    "dept_id"     varchar(32 char) NOT NULL,
    "create_time" datetime NULL,
    "item_id"     varchar(50 char) NOT NULL,
    "rater_uid"   varchar(50 char) NOT NULL,
    "feedback"    text NULL,
    "sentiment"   varchar(10 char) NULL,
    "update_time" datetime NULL
);
ALTER TABLE "dataStore"."t_product_review"
    ADD CONSTRAINT "t_product_review_id_pk" PRIMARY KEY (id);

-- 表2：t_behavior_stats（行为聚合统计）
CREATE TABLE IF NOT EXISTS "dataStore"."t_behavior_stats" (
    "id"          varchar(32 char) NOT NULL,
    "module_code" varchar(50 char) NOT NULL,
    "dept_id"     varchar(32 char) NOT NULL,
    "create_time" datetime NULL,
    "stat_date"   date NOT NULL,
    "stat_type"   varchar(20 char) NOT NULL,
    "target_id"   varchar(50 char) NULL,
    "target_name" varchar(200 char) NULL,
    "click_count" int NULL DEFAULT 0,
    "cart_count"  int NULL DEFAULT 0,
    "order_count" int NULL DEFAULT 0,
    "collect_count" int NULL DEFAULT 0,
    "unique_users" int NULL DEFAULT 0,
    "update_time" datetime NULL
);
ALTER TABLE "dataStore"."t_behavior_stats"
    ADD CONSTRAINT "t_behavior_stats_id_pk" PRIMARY KEY (id);

-- ============================================================
-- 第2段：补字段
-- ============================================================

-- 给 t_product_review 补 create_time（如表创建时未包含）
ALTER TABLE "dataStore"."t_product_review"
    ADD COLUMN IF NOT EXISTS "create_time" datetime NULL;

-- 给 t_behavior_stats 补 create_time（如表创建时未包含）
ALTER TABLE "dataStore"."t_behavior_stats"
    ADD COLUMN IF NOT EXISTS "create_time" datetime NULL;

-- 给 t_product_detail 补 create_time（如缺失）
ALTER TABLE "dataStore"."t_product_detail"
    ADD COLUMN IF NOT EXISTS "create_time" datetime NULL;

-- ============================================================
-- 第3段：ETL 存储过程
-- ============================================================

CREATE OR REPLACE PROCEDURE "dataStore"."proc_behavior_stats_etl"(
    p_start_date DATE,
    p_end_date   DATE
) AS
$$
DECLARE
    v_stat_cnt int := 0;
BEGIN
    -- 删除旧聚合数据
    DELETE FROM "dataStore"."t_behavior_stats"
    WHERE stat_date BETWEEN p_start_date AND p_end_date
      AND stat_type = 'overall';

    -- 按天聚合总览
    INSERT INTO "dataStore"."t_behavior_stats"
        ("id", "module_code", "dept_id", "create_time",
         "stat_date", "stat_type", "target_id", "target_name",
         "click_count", "cart_count", "order_count", "collect_count", "unique_users")
    SELECT
        lower(sys_guid()),
        'dataStore',
        COALESCE(dept_id, 'default_dept'),
        CURRENT_TIMESTAMP,
        data_date,
        'overall',
        NULL,
        '整体',
        COUNT(CASE WHEN action_type = 'click'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'cart'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
        COUNT(CASE WHEN action_type = 'collect' THEN 1 END),
        COUNT(DISTINCT user_id)
    FROM "dataStore"."t_behavior_log"
    WHERE data_date BETWEEN p_start_date AND p_end_date
    GROUP BY data_date, dept_id;

    -- 按天+类目聚合
    INSERT INTO "dataStore"."t_behavior_stats"
        ("id", "module_code", "dept_id", "create_time",
         "stat_date", "stat_type", "target_id", "target_name",
         "click_count", "cart_count", "order_count", "collect_count", "unique_users")
    SELECT
        lower(sys_guid()),
        'dataStore',
        COALESCE(dept_id, 'default_dept'),
        CURRENT_TIMESTAMP,
        data_date,
        'category',
        product_category,
        product_category,
        COUNT(CASE WHEN action_type = 'click'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'cart'   THEN 1 END),
        COUNT(CASE WHEN action_type = 'alipay' THEN 1 END),
        COUNT(CASE WHEN action_type = 'collect' THEN 1 END),
        COUNT(DISTINCT user_id)
    FROM "dataStore"."t_behavior_log"
    WHERE data_date BETWEEN p_start_date AND p_end_date
      AND product_category IS NOT NULL
    GROUP BY data_date, dept_id, product_category;

    GET DIAGNOSTICS v_stat_cnt = ROW_COUNT;
    RAISE NOTICE 'ETL 完成，插入了 % 条聚合记录', v_stat_cnt;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 第4段：执行 ETL（将历史数据聚合到 t_behavior_stats）
-- ============================================================
-- 【重要】将日期范围改为你的实际数据范围
CALL "dataStore"."proc_behavior_stats_etl"('2020-01-01', CURRENT_DATE);

-- ============================================================
-- 第5段：验证数据
-- ============================================================
SELECT 't_behavior_log' AS tbl, COUNT(*) AS row_cnt FROM "dataStore"."t_behavior_log"
UNION ALL
SELECT 't_product_detail', COUNT(*) FROM "dataStore"."t_product_detail"
UNION ALL
SELECT 't_product_review', COUNT(*) FROM "dataStore"."t_product_review"
UNION ALL
SELECT 't_behavior_stats', COUNT(*) FROM "dataStore"."t_behavior_stats";
```

---

## 五、常见问题与解决方案

### Q1：RESTful 接口 401 未登录

**原因：** 接口未勾选「匿名」且单元测试未配认证。

**解决：**
1. 勾选 RESTful 的「是否匿名」
2. 或按步骤 8 配置全局测试用户 + Token Header

### Q2：RESTful 接口 500 错误

**原因：** `.krsf` 文件中 SQL 参数占位符写错了（如 `#{pStartDate}`）。

**解决：** 按步骤 5.1 修复所有 6 个接口的 SQL 语句。

### Q3：单元测试的「认证」下拉无数据

**原因：** 全局测试用户列表为空。

**解决：**
1. 在平台「成员管理」中创建用户账号
2. 在「自动化测试 → 全局测试用户」中新增该账号
3. 在「自动化测试 → 全局Header」中添加 `token` 参数

### Q4：pkg_decision 函数执行慢

**原因：** 直接查询 `t_behavior_log` 大表，没有预聚合。

**解决：**
1. 执行步骤 3 的 ETL 过程填充 `t_behavior_stats`
2. 修改 `pkg_decision` 中的查询改为查 `t_behavior_stats`

### Q5：前端请求成功但页面无数据

**原因：** API 返回的 JSON 结构与前端期望不一致（如嵌套层级）。

**解决：**
1. 打开浏览器开发者工具 → Network → 查看接口实际返回
2. 对比 `mock-data.js` 中预期的字段结构
3. 在前端请求代码中调整取值路径（`res.data.xxx` 或 `res.xxx`）

### Q6：CSV 导入失败

**原因：** COPY 命令的路径问题或字段分隔符不匹配。

**解决：**
1. 确认 CSV 文件用逗号分隔，有表头行
2. Windows 路径使用正斜杠：`D:/data/a_logs.csv`
3. 如果 CSV 字段顺序与表列不完全对应，先导入到临时表再 SELECT/INSERT（如步骤 2.2）

### Q7：is_anonymous 和权限点互斥

**原因：** 这是 KES Plus 的设计——匿名接口不需要权限校验，不能同时勾选两者。

**解决：**
- 调试阶段：勾选匿名（快速验证接口）
- 正式环境：取消匿名 + 绑定权限点（安全控制）

---

## 六、联调检查清单

完成所有步骤后，按以下顺序验证：

```
□ 1. SQL 编辑器直接执行包函数，验证返回 JSON
□ 2. RESTful 单元测试，选择认证用户，执行通过
□ 3. 浏览器登录前端，打开决策看板，确认有数据
□ 4. 检查各图表（概览/商品/评价/行为）是否正常渲染
□ 5. 用 Postman/浏览器 DevTools 抓包对比 mock 数据和真实数据
□ 6. 如有必要，将 is_anonymous 改为非匿名，重新绑定权限点
```

---

## 七、后续开发方向（AI 模型接入）

当后端数据层全部就绪后，下一步是接入 FastAPI AI 服务：

### 7.1 推荐接口接入顺序

| 阶段 | 接入接口 | 说明 |
|------|---------|------|
| 阶段一 | `/api/DecideStorm/recommend/user` | 个性化推荐 |
| 阶段二 | `/api/DecideStorm/forecast/daily` | 销量预测 |
| 阶段三 | `/api/DecideStorm/rfm/overview` | RFM 客户分析 |
| 阶段四 | `/api/DecideStorm/review/sentiment` | 评论情绪分析 |

### 7.2 PL/SQL 调用 FastAPI 示例

```sql
-- 在 decision 包中添加 AI 调用函数（未来）
CREATE OR REPLACE FUNCTION "decision"."fn_recommend_for_user"(
    p_user_id VARCHAR
) RETURN JSON AS
$$
DECLARE
    l_response JSON;
    l_result   JSON;
BEGIN
    -- 调用 FastAPI 推荐服务
    l_response := "kesplus_platform"."http".POST(
        'http://fastapi:54903/api/DecideStorm/recommend/user',
        json_build_object(
            'user_id', p_user_id,
            'top_k', 10
        )
    );

    -- 解析返回
    l_result := l_response->'content'->'data';

    RETURN l_result;

EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'error', 'AI 服务调用失败',
            'detail', SQLERRM
        );
END;
$$ LANGUAGE plpgsql;
```

---

> **文档版本：** v3.0
> **最后更新：** 2026-03-27
> **维护人：** DecideStorm 开发组
