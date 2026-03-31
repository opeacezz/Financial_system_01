-- ============================================================
-- DecideStorm 数据导入脚本（字段已对照平台截图修正）
-- 文件路径: data/import.sql
-- 目标: 将模拟数据导入到 KES Plus 五大 Schema 的业务表
-- 顺序: 先 dataStore 四张大样本表（a_*.data）→ 再 04→…→10
-- ============================================================
--
-- 【重要】请先将下方的 C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import/ 替换为实际路径
-- Windows 路径示例: D:/计算机设计大赛/new/Financial_system_01/data/import/
--
-- 替换方法：将 C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import/ 全部替换为实际路径字符串
-- 示例: 'D:/计算机设计大赛/new/Financial_system_01/data/import/'

-- ============================================================
-- 第一批：dataStore 四张表（大样本 CSV：a_*.data）
-- 说明：表结构须与下列 COPY 列名一致（与 CSV 表头一致）。
-- 若 TRUNCATE 报外键错误，请先在依赖这些表的其他 Schema 中清空或解除依赖后再执行。
-- ============================================================

-- 先清空四张表内全部数据（仅这四张；RESTART IDENTITY 重置自增序列，如有）
-- 不使用 CASCADE，避免误清空引用本表的其他 Schema；若报外键错误再按需处理依赖表
TRUNCATE TABLE
    "dataStore"."t_behavior_stats",
    "dataStore"."t_behavior_log",
    "dataStore"."t_product_review",
    "dataStore"."t_product_detail"
RESTART IDENTITY;

-- ===== 1. dataStore.t_product_detail ← a_product_detail.data =====
-- CSV 列: item_id, title, pict_url, category_code, category_name, brand_id, brand_name, seller_id, seller_name, price, update_time

COPY "dataStore"."t_product_detail"
    ("item_id", "title", "pict_url", "category_code", "category_name", "brand_id", "brand_name", "seller_id", "seller_name", "price", "update_time")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//a_product_detail.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 2. dataStore.t_behavior_log ← a_logs.data =====
-- CSV 列: user_id, item_id, action_type, action_time, data_date, duration, product_title, product_category, product_brand, product_price
-- action_type: click / cart / collect / alipay

COPY "dataStore"."t_behavior_log"
    ("user_id", "item_id", "action_type", "action_time", "data_date", "duration", "product_title", "product_category", "product_brand", "product_price")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//a_logs.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 3. dataStore.t_product_review ← a_review.data =====
-- CSV 列: item_id, rater_uid, feedback, sentiment, update_time

COPY "dataStore"."t_product_review"
    ("item_id", "rater_uid", "feedback", "sentiment", "update_time")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//a_review.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 4. dataStore.t_behavior_stats ← a_stat.data =====
-- CSV 列: stat_date, stat_type, target_id, target_name, click_count, cart_count, order_count, collect_count, unique_users, update_time

COPY "dataStore"."t_behavior_stats"
    ("stat_date", "stat_type", "target_id", "target_name", "click_count", "cart_count", "order_count", "collect_count", "unique_users", "update_time")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//a_stat.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ============================================================
-- 第二批：userBehaviorRecommendation（用户行为分析与商品推荐）
-- 依赖: dataStore.t_behavior_log, dataStore.t_product_detail
-- ============================================================

-- ===== 4. userBehaviorRecommendation.t_recommend_log（推荐日志表）=====
-- 表字段（11列，与截图一致）:
-- id, module_code, dept_id, create_time, user_id, scene, request_time, result_count, model_version, duration_ms, client_ip
-- 数据文件: 04_userBehaviorRecommendation_t_recommend_log.data（15条记录）
-- scene 取值: home(首页推荐) / product(商品详情推荐) / similar(相似商品推荐)

COPY "userBehaviorRecommendation"."t_recommend_log"
    ("id", "module_code", "dept_id", "create_time", "user_id", "scene",
     "request_time", "result_count", "model_version", "duration_ms", "client_ip")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//04_userBehaviorRecommendation_t_recommend_log.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 5. UserBehaviorRecommendation.t_recommend_result（推荐结果表）=====
-- 表字段（12列，与截图一致）:
-- id, module_code, dept_id, create_time, log_id, user_id, item_id, rank, score, reason, source, feedback
-- 数据文件: 05_userBehaviorRecommendation_t_recommend_result.data（20条记录）
-- source 取值: rule(规则推荐) / cf(协同过滤) / collab(内容推荐)
-- feedback 取值: click(点击) / cart(加购) / buy(购买) / none(无反馈)

COPY "userBehaviorRecommendation"."t_recommend_result"
    ("id", "module_code", "dept_id", "create_time", "log_id", "user_id", "item_id",
     "rank", "score", "reason", "source", "feedback")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//05_userBehaviorRecommendation_t_recommend_result.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ============================================================
-- 第三批：salesForecast（商品销售预测）
-- 依赖: dataStore.t_behavior_log, t_forecast_config
-- ============================================================

-- ===== 6. salesForecast.t_forecast_config（预测配置表）=====
-- 表字段（12列，与截图一致）:
-- id, module_code, dept_id, create_time, config_name, target_type, target_id, horizon_days, model_type, history_days, status, last_run_time
-- 数据文件: 06_salesForecast_t_forecast_config.data（10条配置）
-- target_type 取值: overall(整体) / product(商品) / category(类目)
-- model_type 取值: lightgbm / arima / prophet
-- status 取值: active(启用) / inactive(停用)

COPY "salesForecast"."t_forecast_config"
    ("id", "module_code", "dept_id", "create_time", "config_name", "target_type",
     "target_id", "horizon_days", "model_type", "history_days", "status", "last_run_time")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//06_salesForecast_t_forecast_config.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 7. salesForecast.t_forecast_result（预测结果表）=====
-- 表字段（17列，与截图一致）:
-- id, module_code, dept_id, create_time, config_id, forecast_date, target_id, target_name,
-- predicted_sales, confidence_lower, confidence_upper, confidence, model_version, run_time,
-- is_holiday, is_promotion, promotion_type
-- 数据文件: 07_salesForecast_t_forecast_result.data（33条预测记录）
-- is_holiday 取值: 0(否) / 1(是节假日)
-- is_promotion 取值: 0(否) / 1(有促销活动)
-- promotion_type 取值: 秒杀 / 节日促销 / 满减 等

COPY "salesForecast"."t_forecast_result"
    ("id", "module_code", "dept_id", "create_time", "config_id", "forecast_date",
     "target_id", "target_name", "predicted_sales", "confidence_lower", "confidence_upper",
     "confidence", "model_version", "run_time", "is_holiday", "is_promotion", "promotion_type")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//07_salesForecast_t_forecast_result.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ============================================================
-- 第四批：rfmAnalysis（RFM 客户分析）
-- 依赖: dataStore.t_behavior_log, t_rfm_config
-- ============================================================

-- ===== 8. rfmAnalysis.t_rfm_config（RFM 配置表）=====
-- 表字段（12列，与截图一致）:
-- id, module_code, dept_id, create_time, config_name, reference_date, segment_count,
-- r_weight, f_weight, m_weight, last_run_time, status
-- 数据文件: 08_rfmAnalysis_t_rfm_config.data（3条配置）
-- segment_count 取值: 3(粗分群) / 5(标准) / 8(精细)
-- r_weight / f_weight / m_weight 为各维度权重，默认1.0

COPY "rfmAnalysis"."t_rfm_config"
    ("id", "module_code", "dept_id", "create_time", "config_name", "reference_date",
     "segment_count", "r_weight", "f_weight", "m_weight", "last_run_time", "status")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//08_rfmAnalysis_t_rfm_config.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 9. rfmAnalysis.t_rfm_customer_score（客户 RFM 评分表）=====
-- 表字段（16列，与截图一致）:
-- id, module_code, dept_id, create_time, config_id, customer_id, last_order_date, order_count,
-- total_amount, r_days, r_score, f_score, m_score, rfm_score, segment_code, segment_name
-- 数据文件: 09_rfmAnalysis_t_rfm_customer_score.data（29条客户评分）
-- r_score / f_score / m_score 取值: 1-5 分（5=最好，1=最差）
-- rfm_score 为综合评分 = R*w1 + F*w2 + M*w3 归一化
-- segment_code / segment_name 分群编码和名称

COPY "rfmAnalysis"."t_rfm_customer_score"
    ("id", "module_code", "dept_id", "create_time", "config_id", "customer_id",
     "last_order_date", "order_count", "total_amount", "r_days",
     "r_score", "f_score", "m_score", "rfm_score", "segment_code", "segment_name")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//09_rfmAnalysis_t_rfm_customer_score.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ===== 10. rfmAnalysis.t_rfm_segment（RFM 分群结果表）=====
-- 表字段（14列，与截图一致）:
-- id, module_code, dept_id, create_time, config_id, segment_code, segment_name,
-- customer_count, percentage, avg_r_days, avg_order_count, avg_total_amount,
-- total_revenue, characteristics
-- 数据文件: 10_rfmAnalysis_t_rfm_segment.data（5条分群统计）

COPY "rfmAnalysis"."t_rfm_segment"
    ("id", "module_code", "dept_id", "create_time", "config_id", "segment_code",
     "segment_name", "customer_count", "percentage", "avg_r_days",
     "avg_order_count", "avg_total_amount", "total_revenue", "characteristics")
FROM 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/data/import//10_rfmAnalysis_t_rfm_segment.data'
WITH (FORMAT csv, HEADER true, DELIMITER ',', NULL 'NULL');


-- ============================================================
-- 导入验证查询
-- 执行完所有 COPY 后，运行以下 SQL 验证数据量
-- ============================================================

SELECT 'dataStore.t_product_detail'    AS tbl, COUNT(*) AS cnt FROM "dataStore"."t_product_detail"
UNION ALL
SELECT 'dataStore.t_behavior_log',      COUNT(*) FROM "dataStore"."t_behavior_log"
UNION ALL
SELECT 'dataStore.t_product_review',     COUNT(*) FROM "dataStore"."t_product_review"
UNION ALL
SELECT 'dataStore.t_behavior_stats',    COUNT(*) FROM "dataStore"."t_behavior_stats"
UNION ALL
SELECT 'userBehaviorRecommendation.t_recommend_log',   COUNT(*) FROM "userBehaviorRecommendation"."t_recommend_log"
UNION ALL
SELECT 'userBehaviorRecommendation.t_recommend_result',COUNT(*) FROM "userBehaviorRecommendation"."t_recommend_result"
UNION ALL
SELECT 'salesForecast.t_forecast_config',  COUNT(*) FROM "salesForecast"."t_forecast_config"
UNION ALL
SELECT 'salesForecast.t_forecast_result', COUNT(*) FROM "salesForecast"."t_forecast_result"
UNION ALL
SELECT 'rfmAnalysis.t_rfm_config',         COUNT(*) FROM "rfmAnalysis"."t_rfm_config"
UNION ALL
SELECT 'rfmAnalysis.t_rfm_customer_score', COUNT(*) FROM "rfmAnalysis"."t_rfm_customer_score"
UNION ALL
SELECT 'rfmAnalysis.t_rfm_segment',         COUNT(*) FROM "rfmAnalysis"."t_rfm_segment";

-- ============================================================
-- 预期结果（第一批 a_*.data，约 1500 行/文件，以实际 CSV 为准）
--  dataStore.t_product_detail       → 与 a_product_detail.data 行数一致（约 1500）
--  dataStore.t_behavior_log         → 与 a_logs.data 行数一致
--  dataStore.t_product_review       → 与 a_review.data 行数一致
--  dataStore.t_behavior_stats       → 与 a_stat.data 行数一致
--  userBehaviorRecommendation.t_recommend_log     → 15条
--  userBehaviorRecommendation.t_recommend_result  → 20条
--  salesForecast.t_forecast_config    → 10条
--  salesForecast.t_forecast_result     → 33条
--  rfmAnalysis.t_rfm_config            → 3条
--  rfmAnalysis.t_rfm_customer_score    → 29条
--  rfmAnalysis.t_rfm_segment           → 5条
-- ============================================================
