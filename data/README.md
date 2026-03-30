# DecideStorm 数据导入指南（v2.0 — 字段已对照平台截图修正）

> 版本：v2.0（字段已按平台截图修正）
> 日期：2026-03-29
> 依据：平台截图（t_behavior_log / t_product_detail / t_product_review / t_recommend_log / t_recommend_result / t_forecast_config / t_forecast_result / t_rfm_config / t_rfm_customer_score / t_rfm_segment）

---

## 一、数据文件总览

数据文件统一存放在 `data/import/` 目录下，共 **10 个 `.data` 文件 + 1 个 `import.sql` 脚本**：

| 序号 | 文件名 | 目标 Schema | 目标表 | 数据量 |
|:---:|--------|------------|--------|:------:|
| 1 | `01_dataStore_t_product_detail.data` | `dataStore` | `t_product_detail` | 30条 |
| 2 | `02_dataStore_t_behavior_log.data` | `dataStore` | `t_behavior_log` | 186条 |
| 3 | `03_dataStore_t_product_review.data` | `dataStore` | `t_product_review` | 25条 |
| 4 | `04_userBehaviorRecommendation_t_recommend_log.data` | `userBehaviorRecommendation` | `t_recommend_log` | 15条 |
| 5 | `05_userBehaviorRecommendation_t_recommend_result.data` | `userBehaviorRecommendation` | `t_recommend_result` | 20条 |
| 6 | `06_salesForecast_t_forecast_config.data` | `salesForecast` | `t_forecast_config` | 10条 |
| 7 | `07_salesForecast_t_forecast_result.data` | `salesForecast` | `t_forecast_result` | 33条 |
| 8 | `08_rfmAnalysis_t_rfm_config.data` | `rfmAnalysis` | `t_rfm_config` | 3条 |
| 9 | `09_rfmAnalysis_t_rfm_customer_score.data` | `rfmAnalysis` | `t_rfm_customer_score` | 29条 |
| 10 | `10_rfmAnalysis_t_rfm_segment.data` | `rfmAnalysis` | `t_rfm_segment` | 5条 |

---

## 二、各表实际字段（对照平台截图）

### 2.1 dataStore 模块

**t_product_detail（商品详情表）— 8列**
> id, module_code, dept_id, create_time, item_id, title, category_name, brand_name

**t_behavior_log（用户行为日志表）— 8列**
> id, module_code, dept_id, create_time, user_id, item_id, action_type, action_time
- action_type: `click`(点击) / `cart`(加购) / `collect`(收藏) / `alipay`(购买)

**t_product_review（商品评论表）— 10列**
> id, module_code, dept_id, create_time, item_id, review_content, review_score, user_id, review_time, helpful_count
- review_score: 1-5 分

### 2.2 userBehaviorRecommendation 模块

**t_recommend_log（推荐日志表）— 11列**
> id, module_code, dept_id, create_time, user_id, scene, request_time, result_count, model_version, duration_ms, client_ip
- scene: `home`(首页推荐) / `product`(商品详情推荐) / `similar`(相似商品推荐)

**t_recommend_result（推荐结果表）— 12列**
> id, module_code, dept_id, create_time, log_id, user_id, item_id, rank, score, reason, source, feedback
- source: `rule`(规则推荐) / `cf`(协同过滤) / `collab`(内容推荐)
- feedback: `click` / `cart` / `buy` / `none`

### 2.3 salesForecast 模块

**t_forecast_config（预测配置表）— 12列**
> id, module_code, dept_id, create_time, config_name, target_type, target_id, horizon_days, model_type, history_days, status, last_run_time
- target_type: `overall`(整体) / `product`(商品) / `category`(类目)
- model_type: `lightgbm` / `arima` / `prophet`
- status: `active` / `inactive`

**t_forecast_result（预测结果表）— 17列**
> id, module_code, dept_id, create_time, config_id, forecast_date, target_id, target_name, predicted_sales, confidence_lower, confidence_upper, confidence, model_version, run_time, is_holiday, is_promotion, promotion_type
- is_holiday: `0`(否) / `1`(节假日)
- is_promotion: `0`(否) / `1`(有促销)
- promotion_type: 秒杀 / 节日促销 / 满减 等

### 2.4 rfmAnalysis 模块

**t_rfm_config（RFM 配置表）— 12列**
> id, module_code, dept_id, create_time, config_name, reference_date, segment_count, r_weight, f_weight, m_weight, last_run_time, status
- segment_count: `3`(粗分群) / `5`(标准) / `8`(精细)

**t_rfm_customer_score（客户 RFM 评分表）— 16列**
> id, module_code, dept_id, create_time, config_id, customer_id, last_order_date, order_count, total_amount, r_days, r_score, f_score, m_score, rfm_score, segment_code, segment_name
- r_score / f_score / m_score: `1-5` 分（5=最好）
- segment_name: 重要价值客户 / 重要保持客户 / 重要发展客户 / 一般价值客户 / 一般客户

**t_rfm_segment（RFM 分群结果表）— 14列**
> id, module_code, dept_id, create_time, config_id, segment_code, segment_name, customer_count, percentage, avg_r_days, avg_order_count, avg_total_amount, total_revenue, characteristics

---

## 三、导入步骤

### 3.1 修改路径

在执行 `data/import.sql` 之前，将所有 `{DATA_PATH}` 替换为实际路径。

示例（金仓平台 Windows 环境）：
```sql
-- 将：
FROM '{DATA_PATH}/01_dataStore_t_product_detail.data'
-- 替换为：
FROM 'D:/计算机设计大赛/new/Financial_system_01/data/import/01_dataStore_t_product_detail.data'
```

### 3.2 按顺序执行

**第一批（基础数据层，最先导入）**
1. `t_product_detail`（30条商品）
2. `t_behavior_log`（186条行为）
3. `t_product_review`（25条评论）

**第二批（userBehaviorRecommendation）**
4. `t_recommend_log`（15条）
5. `t_recommend_result`（20条）

**第三批（salesForecast）**
6. `t_forecast_config`（10条）
7. `t_forecast_result`（33条）

**第四批（rfmAnalysis）**
8. `t_rfm_config`（3条）
9. `t_rfm_customer_score`（29条）
10. `t_rfm_segment`（5条）

---

## 四、常见问题

### Q1: COPY 导入失败，报错 "file not found"
**解决**：Windows 路径使用正斜杠 `/`，确保路径不含中文和空格。

### Q2: COPY 导入失败，报错 "missing data for column"
**解决**：检查 .data 文件的列顺序是否与 COPY 语句中的字段列表完全一致。

### Q3: 中文乱码
**解决**：确保 .data 文件保存为 UTF-8 编码；在 COPY 语句中添加 `ENCODING 'UTF8'`。

### Q4: 外键约束报错
**解决**：确保按顺序导入（先导入被引用的表，如 `t_forecast_config` 在 `t_forecast_result` 之前）。

---

## 五、导入后的下一步

1. 执行验证查询确认数据量
2. 启动 `kesplus dev` 验证接口返回真实数据
3. 测试各模块前端页面图表渲染
