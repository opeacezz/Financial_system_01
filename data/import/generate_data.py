"""
生成 all_in_one_data.py
用法: python all_in_one_data.py
输出: new/Financial_system_01/data/import/01~10_xxx.data
"""
import os, random, csv
from datetime import datetime, timedelta

BASE = "d:/计算机设计大赛/new/Financial_system_01/data/import"
os.makedirs(BASE, exist_ok=True)

TODAY = datetime(2026, 3, 31)

# ── 固定商品池 ──────────────────────────────────────────────────────────────
PRODUCTS = [
    ("3903192","夏款雪纺孕妇裙",   "母婴用品","优衣库",     "seller_ds001","商智云策官方旗舰店","199.00"),
    ("7282348","轻奢通勤衬衫",     "女装服饰","ZARA",      "seller_ds001","商智云策官方旗舰店","259.00"),
    ("5283182","婴儿纯棉连体衣",   "母婴用品","好孩子",    "seller_ds001","商智云策官方旗舰店","89.00"),
    ("5647679","儿童益智积木",     "母婴用品","乐高小颗粒", "seller_ds001","商智云策官方旗舰店","129.00"),
    ("3903193","法式复古连衣裙",   "女装服饰","UR",        "seller_ds001","商智云策官方旗舰店","329.00"),
    ("7282349","商务休闲夹克",     "男装",    "七匹狼",    "seller_ds001","商智云策官方旗舰店","459.00"),
    ("5283183","玻尿酸保湿面膜",   "美妆护肤","珀莱雅",    "seller_ds001","商智云策官方旗舰店","79.00"),
    ("5647680","智能扫地机器人",   "家居百货","科沃斯",    "seller_ds001","商智云策官方旗舰店","2499.00"),
    ("3903194","韩版高腰牛仔裤",   "女装服饰","ONLY",      "seller_ds001","商智云策官方旗舰店","199.00"),
    ("7282350","婴儿腰凳背带",     "母婴用品","Babycare",  "seller_ds001","商智云策官方旗舰店","268.00"),
    ("5283184","氨基酸洁面乳",     "美妆护肤","芙丽芳丝",  "seller_ds001","商智云策官方旗舰店","99.00"),
    ("5647681","多功能收纳盒",     "家居百货","太力",      "seller_ds001","商智云策官方旗舰店","49.90"),
    ("3903195","纯棉圆领T恤",      "男装",    "海澜之家",  "seller_ds001","商智云策官方旗舰店","79.00"),
    ("7282351","蕾丝镂空上衣",     "女装服饰","ochirly",   "seller_ds001","商智云策官方旗舰店","399.00"),
    ("5283185","儿童安全座椅",     "母婴用品","宝贝第一",  "seller_ds001","商智云策官方旗舰店","899.00"),
    ("5647682","气垫BB霜",         "美妆护肤","兰蔻",      "seller_ds001","商智云策官方旗舰店","420.00"),
    ("3903196","不锈钢炒菜锅",     "家居百货","苏泊尔",    "seller_ds001","商智云策官方旗舰店","159.00"),
    ("7282352","运动休闲裤",       "男装",    "安踏",      "seller_ds001","商智云策官方旗舰店","139.00"),
    ("5283186","波西米亚长裙",     "女装服饰","秋水伊人",  "seller_ds001","商智云策官方旗舰店","289.00"),
    ("5647683","儿童电动牙刷",     "母婴用品","舒客",      "seller_ds001","商智云策官方旗舰店","69.00"),
    ("3903197","烟酰胺美白精华",   "美妆护肤","Olay",      "seller_ds001","商智云策官方旗舰店","229.00"),
    ("7282353","落地折叠晾衣架",   "家居百货","盼盼",      "seller_ds001","商智云策官方旗舰店","129.00"),
    ("5283187","羊绒保暖毛衣",     "男装",    "恒源祥",    "seller_ds001","商智云策官方旗舰店","299.00"),
    ("5647684","针织开衫外套",     "女装服饰","乐町",      "seller_ds001","商智云策官方旗舰店","219.00"),
    ("3903198","儿童滑板车",       "母婴用品","永久",      "seller_ds001","商智云策官方旗舰店","199.00"),
    ("7282354","卸妆水大容量",     "美妆护肤","贝德玛",    "seller_ds001","商智云策官方旗舰店","158.00"),
    ("5283188","USB充电台灯",      "家居百货","欧普",      "seller_ds001","商智云策官方旗舰店","89.00"),
    ("5647685","修身直筒西裤",     "男装",    "红豆",      "seller_ds001","商智云策官方旗舰店","179.00"),
    ("3903199","百搭斜挎包",       "女装服饰","稻草人",    "seller_ds001","商智云策官方旗舰店","159.00"),
    ("7282355","儿童图书绘本",     "母婴用品","歪歪兔",    "seller_ds001","商智云策官方旗舰店","39.80"),
    # 额外 20 个商品，补充行为数据丰富度
    ("8900001","便携式榨汁杯",     "家居百货","小熊",      "seller_ds001","商智云策官方旗舰店","89.00"),
    ("8900002","女士斜挎单肩包",   "女装服饰","稻草人",    "seller_ds001","商智云策官方旗舰店","189.00"),
    ("8900003","儿童防蚊裤",       "母婴用品","好孩子",    "seller_ds001","商智云策官方旗舰店","59.00"),
    ("8900004","男士商务皮带",     "男装",    "七匹狼",    "seller_ds001","商智云策官方旗舰店","79.00"),
    ("8900005","保湿润肤身体乳",   "美妆护肤","凡士林",    "seller_ds001","商智云策官方旗舰店","49.00"),
    ("8900006","折叠式电竞桌",     "家居百货","乐歌",      "seller_ds001","商智云策官方旗舰店","699.00"),
    ("8900007","女童公主裙",       "母婴用品","巴拉巴拉",  "seller_ds001","商智云策官方旗舰店","159.00"),
    ("8900008","男士运动袜三双装", "男装",    "李宁",      "seller_ds001","商智云策官方旗舰店","39.00"),
    ("8900009","遮阳防晒帽",       "女装服饰","蕉下",      "seller_ds001","商智云策官方旗舰店","89.00"),
    ("8900010","无线蓝牙耳机",     "家居百货","漫步者",    "seller_ds001","商智云策官方旗舰店","199.00"),
    ("8900011","婴儿湿巾80抽*3包", "母婴用品","babycare",  "seller_ds001","商智云策官方旗舰店","49.00"),
    ("8900012","潮流棒球帽",       "男装",    "New Era",   "seller_ds001","商智云策官方旗舰店","69.00"),
    ("8900013","女士细管口红",     "美妆护肤","完美日记",  "seller_ds001","商智云策官方旗舰店","59.00"),
    ("8900014","智能体重秤",       "家居百货","小米",      "seller_ds001","商智云策官方旗舰店","99.00"),
    ("8900015","新生儿礼盒套装",   "母婴用品","贝亲",      "seller_ds001","商智云策官方旗舰店","299.00"),
    ("8900016","加绒保暖内衣套装", "男装",    "恒源祥",    "seller_ds001","商智云策官方旗舰店","129.00"),
    ("8900017","便携洗漱收纳包",   "家居百货","不莱玫",    "seller_ds001","商智云策官方旗舰店","45.00"),
    ("8900018","儿童卡通保温杯",   "母婴用品","膳魔师",    "seller_ds001","商智云策官方旗舰店","89.00"),
    ("8900019","素颜隔离霜50ml",  "美妆护肤","兰芝",      "seller_ds001","商智云策官方旗舰店","149.00"),
    ("8900020","男士纯棉背心",     "男装",    "海澜之家",  "seller_ds001","商智云策官方旗舰店","39.00"),
]

PRODUCT_MAP = {p[0]: p for p in PRODUCTS}
CATEGORIES = ["母婴用品","女装服饰","美妆护肤","家居百货","男装"]

# ── 固定用户池 ──────────────────────────────────────────────────────────────
USERS = [f"u{random.randint(1000000,9999999)}" for _ in range(80)]
# 保留核心用户，其余随机生成
CORE_USERS = ["u6276408","u8901234","u2345678","u3456789","u4567890",
              "u5678901","u6789012","u7890123","u8901235","u9012345",
              "u0123456","u1234567","u2345679","u3456790","u4567891",
              "u5678902","u6789013","u7890124","u8901236","u9012346",
              "u0123457","u1234568","u2345680","u3456791","u4567892",
              "u5678903","u6789014","u7890125","u8901237","u9012347",
              "u7900126","u0123458","u1234569","u2345681","u3456792",
              "u4567893","u5678904","u6789015","u7890126","u8901238",
              "u9012348","u0123459","u1234570","u2345682","u3456793",
              "u4567894","u5678905","u6789016","u7890127","u8901239",
              "u9012349","u0123460","u1234571"]
USERS = list(dict.fromkeys(CORE_USERS + USERS))  # 去重保留顺序

ACTION_TYPES = ["click","cart","collect","alipay"]
ACTION_WEIGHTS = [0.45, 0.25, 0.10, 0.20]  # click/cart/collect/alipay 概率

def pick_action():
    return random.choices(ACTION_TYPES, weights=ACTION_WEIGHTS)[0]

def d8(days_offset):
    return (TODAY - timedelta(days=90) + timedelta(days=days_offset)).strftime("%Y-%m-%d")

def ts(day_offset, hour=None, minute=None):
    base = TODAY - timedelta(days=90) + timedelta(days=day_offset)
    h = hour if hour is not None else random.randint(8, 21)
    m = minute if minute is not None else random.randint(0, 59)
    s = random.randint(0, 59)
    return base.replace(hour=h, minute=m, second=s).strftime("%Y-%m-%d %H:%M:%S")


# ═══════════════════════════════════════════════════════════════════════════════
# 01 – t_product_detail
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 01_dataStore_t_product_detail.data ...")
rows = [["id","module_code","dept_id","item_id","title","pict_url",
         "category_code","category_name","brand_id","brand_name",
         "seller_id","seller_name","price","update_time"]]
for i, p in enumerate(PRODUCTS, 1):
    item_id, title, cat, brand, sid, sname, price = p
    rows.append([
        f'"pd{i:03d}"', '"dataStore"', '"default_dept"',
        f'"{item_id}"', f'"{title}"',
        f'"https://img.example.com/item/{item_id}.jpg"',
        f'"{cat[:4]}"', f'"{cat}"',
        f'"BR_{brand[:4].upper()}"', f'"{brand}"',
        f'"{sid}"', f'"{sname}"',
        f'"{price}"',
        f'"2026-01-15 {10+i:02d}:00:00"'
    ])
with open(f"{BASE}/01_dataStore_t_product_detail.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 02 – t_behavior_log  （核心：覆盖 90 天，每天多条，alipay 有购买）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 02_dataStore_t_behavior_log.data ...")
rows = [["id","module_code","dept_id","user_id","item_id","action_type",
         "action_time","data_date","duration","product_title",
         "product_category","product_brand","product_price"]]
cnt = 0
# 90 天，每天平均 ~8 条 action，核心用户更活跃
for day in range(90):
    date_str  = d8(day)
    date_short = date_str[:10]
    # 每天活跃用户数：8~15 人
    n_users = random.randint(8, 15)
    active_users = random.sample(USERS, min(n_users, len(USERS)))
    for uid in active_users:
        # 每个用户 1~4 条 action
        n_actions = random.choices([1,2,3,4], weights=[0.2,0.3,0.3,0.2])[0]
        seen_items = set()
        for _ in range(n_actions):
            prod = random.choice(PRODUCTS)
            item_id = prod[0]
            if item_id in seen_items and random.random() < 0.7:
                item_id = random.choice(PRODUCTS)[0]
            seen_items.add(item_id)
            prod = PRODUCT_MAP[item_id]
            action = pick_action()
            cnt += 1
            hour = random.randint(8, 22)
            minute = random.randint(0, 59)
            second = random.randint(0, 59)
            atime = f"{date_short} {hour:02d}:{minute:02d}:{second:02d}"
            duration = random.randint(20, 120)
            rows.append([
                f'"bl{cnt:05d}"', '"dataStore"', '"default_dept"',
                f'"{uid}"', f'"{item_id}"',
                f'"{action}"',
                f'"{atime}"',
                f'"{date_short}"',
                str(duration),
                f'"{prod[1]}"',
                f'"{prod[2]}"',
                f'"{prod[3]}"',
                f'"{prod[6]}"'
            ])

with open(f"{BASE}/02_dataStore_t_behavior_log.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条，覆盖 {TODAY - timedelta(days=90):%Y-%m-%d} ~ {TODAY:%Y-%m-%d}")


# ═══════════════════════════════════════════════════════════════════════════════
# 03 – t_product_review  （100 条，覆盖近 90 天）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 03_dataStore_t_product_review.data ...")
POSITIVE = [
    "质量很好，穿上很舒服，尺码标准，推荐购买",
    "版型很正，面料舒适透气，穿出气质，会回购",
    "纯棉材质很柔软，不刺激皮肤，做工精细，非常满意",
    "设计精致，颜色鲜艳没有异味，宝宝玩得很开心",
    "款式时尚优雅，面料有质感，穿着很显瘦",
    "质量不错，面料挺括有型，性价比高",
    "精华液很多，补水效果好，用完皮肤很水润",
    "清洁效果很好，噪音小，智能规划路线，很好用",
    "遮瑕效果好，质地轻薄不闷痘，色号自然",
    "材质厚实，导热均匀，不粘锅效果好，清洗方便",
]
NEUTRAL = [
    "面料柔软透气，版型宽松舒适，颜色正，好搭配",
    "设计精致，面料轻薄凉爽，很适合夏天穿",
    "面料透气弹性好，版型修身显腿长，运动穿很舒服",
    "飘逸大方，材质轻盈，穿上很有女人味",
    "泡沫丰富，温和不刺激，洗得干净不紧绷",
    "设计合理，容量大，收纳方便，节省空间",
    "刷毛柔软温和，续航时间长，宝宝喜欢刷牙了",
    "美白效果明显，质地清爽不黏腻，用了皮肤变亮",
    "承重能力强，收放灵活，晾晒方便，节省阳台空间",
    "材质保暖厚实，手感柔软，款式经典百搭",
]
NEGATIVE = [
    "质量一般，和图片有差异，尺码偏小",
    "面料偏薄，透肉，不推荐购买",
    "掉色严重，洗过一次就变色了",
    "做工粗糙，线头多，细节处理不好",
    "性价比一般，价格偏贵，不值得",
]
rows = [["id","dept_id","module_code","item_id","rater_uid","feedback","sentiment","update_time"]]
cnt = 0
review_users = random.sample(USERS, 60)
for i, uid in enumerate(review_users):
    prod = random.choice(PRODUCTS)
    sentiment = random.choices(["positive","neutral","negative"], weights=[0.7, 0.2, 0.1])[0]
    if sentiment == "positive":
        feedback = random.choice(POSITIVE)
    elif sentiment == "neutral":
        feedback = random.choice(NEUTRAL)
    else:
        feedback = random.choice(NEGATIVE)
    day = random.randint(0, 89)
    date_str = d8(day)
    cnt += 1
    rows.append([
        f'"rv{cnt:04d}"', '"default_dept"', '"dataStore"',
        f'"{prod[0]}"', f'"{uid}"',
        f'"{feedback}"',
        f'"{sentiment}"',
        f'"{date_str} {random.randint(8,20):02d}:{random.randint(0,59):02d}:00"'
    ])
with open(f"{BASE}/03_dataStore_t_product_review.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 04 – t_recommend_log  （100 条，贯穿整个 90 天）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 04_userBehaviorRecommendation_t_recommend_log.data ...")
SCENES = ["home","product","similar","category","personal"]
rows = [["id","module_code","dept_id","user_id","scene","request_time",
         "result_count","model_version","duration_ms","client_ip"]]
cnt = 0
for i in range(100):
    uid = random.choice(USERS)
    scene = random.choice(SCENES)
    day = random.randint(0, 89)
    date_str = d8(day)
    hour = random.randint(8, 22)
    minute = random.randint(0, 59)
    second = random.randint(0, 59)
    req_time = f"{date_str} {hour:02d}:{minute:02d}:{second:02d}"
    cnt += 1
    result_count = random.choices([5,8,10], weights=[0.2,0.3,0.5])[0]
    duration_ms = random.randint(25, 120)
    ip_num = random.randint(1, 200)
    rows.append([
        f'"rl{cnt:04d}"',
        '"userBehaviorRecommendation"', '"default_dept"',
        f'"{uid}"', f'"{scene}"',
        f'"{req_time}"',
        str(result_count),
        '"v2.1.0"',
        str(duration_ms),
        f'"192.168.1.{ip_num}"'
    ])
with open(f"{BASE}/04_userBehaviorRecommendation_t_recommend_log.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 05 – t_recommend_result  （每条 log 5~10 条推荐结果）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 05_userBehaviorRecommendation_t_recommend_result.data ...")
REASONS = ["平台热销商品","高转化率推荐","同类商品热卖","用户常购买","相似偏好推荐",
           "品牌热销","搭配推荐","同类商品","热门搭配","你可能喜欢",
           "相似商品","同品牌推荐","同类热卖","搭配套餐","热销推荐",
           "平台热卖","益智玩具","母婴热卖","同类推荐","家长常买",
           "爆款推荐","新品上市","限时优惠","收藏加购"]
SOURCES = ["rule","rule","rule","rule","rule","collaborative","collaborative","ml","ml","hybrid"]
FEEDBACKS = ["none","none","none","none","click","cart","collect","click","none","cart"]
rows = [["id","module_code","dept_id","log_id","user_id","item_id","rank",
         "score","reason","source","feedback"]]
cnt = 0
for rl_idx in range(1, 101):
    log_id = f"rl{rl_idx:04d}"
    uid = random.choice(USERS)
    n_recs = random.choices([5,8,10], weights=[0.2,0.3,0.5])[0]
    recommended = random.sample(PRODUCTS, min(n_recs, len(PRODUCTS)))
    for rank, prod in enumerate(recommended, 1):
        cnt += 1
        score = round(random.uniform(0.70, 0.99), 4)
        reason = random.choice(REASONS)
        source = random.choice(SOURCES)
        feedback = random.choice(FEEDBACKS)
        rows.append([
            f'"rr{cnt:05d}"',
            '"userBehaviorRecommendation"', '"default_dept"',
            f'"{log_id}"', f'"{uid}"',
            f'"{prod[0]}"',
            str(rank),
            str(score),
            f'"{reason}"',
            f'"{source}"',
            f'"{feedback}"'
        ])
with open(f"{BASE}/05_userBehaviorRecommendation_t_recommend_result.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 06 – t_forecast_config  （保持原有配置不变）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 06_salesForecast_t_forecast_config.data ...")
rows = [["id","dept_id","module_code","config_name","target_type","target_id",
         "horizon_days","model_type","history_days","status","last_run_time"]]
configs = [
    ("fc001","整体销量预测配置","overall","",     "7",  "lightgbm","30","active"),
    ("fc002","母婴用品销量预测","category","母婴用品","7","lightgbm","30","active"),
    ("fc003","女装服饰销量预测","category","女装服饰","7","lightgbm","30","active"),
    ("fc004","美妆护肤销量预测","category","美妆护肤","7","lightgbm","30","active"),
    ("fc005","家居百货销量预测","category","家居百货","7","lightgbm","30","active"),
    ("fc006","男装销量预测",    "category","男装",  "7","lightgbm","30","active"),
    ("fc007","重点商品销量预测","product","3903192","14","arima","60","active"),
    ("fc008","重点商品销量预测","product","7282348","14","arima","60","active"),
    ("fc009","月度预测配置",    "overall","",      "30","prophet","90","inactive"),
    ("fc010","周度预测配置",    "overall","",       "7","lightgbm","14","active"),
]
run_time = "2026-03-29 00:00:00"
for cfg in configs:
    rows.append([
        f'"{cfg[0]}"', '"default_dept"', '"salesForecast"',
        f'"{cfg[1]}"', f'"{cfg[2]}"', f'"{cfg[3]}"',
        f'"{cfg[4]}"', f'"{cfg[5]}"', f'"{cfg[6]}"', f'"{cfg[7]}"',
        f'"{run_time}"'
    ])
with open(f"{BASE}/06_salesForecast_t_forecast_config.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 07 – t_forecast_result  （90 天历史 + 14 天未来预测，覆盖 fc001~fc006）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 07_salesForecast_t_forecast_result.data ...")
rows = [["id","dept_id","module_code","config_id","forecast_date","target_id",
         "target_name","predicted_sales","confidence_lower","confidence_upper",
         "confidence","predicted_revenue","model_version","run_time",
         "is_holiday","is_promotion","promotion_type"]]

def gen_forecast(cfg_id, target_id, target_name, days_list, base_sales, confidence):
    """为给定配置生成多天预测数据，含节假日/促销标记"""
    rows_out = []
    for i, day_offset in enumerate(days_list):
        date_str = d8(day_offset)
        sales = int(base_sales * random.uniform(0.92, 1.10))
        lower  = int(sales * 0.90)
        upper  = int(sales * 1.10)
        rev    = round(sales * random.uniform(130, 160), 2)
        # 标记节假日（第 45 天=春节附近）和促销
        is_holiday = 1 if day_offset in [45, 46, 47, 48] else 0
        is_promo   = 1 if random.random() < 0.15 else 0
        promo = random.choice(["秒杀","满减","节日促销","限时折扣",""]) if is_promo else ""
        rows_out.append([
            None,  # id later
            '"default_dept"', '"salesForecast"',
            f'"{cfg_id}"', f'"{date_str[:10]}"',
            f'"{target_id}"', f'"{target_name}"',
            str(sales), str(lower), str(upper),
            str(confidence), str(rev),
            '"v2.1.0"', f'"{date_str[:10]} 00:00:00"',
            str(is_holiday), str(is_promo), f'"{promo}"'
        ])
    return rows_out

cnt = 0
# fc001 整体：90 天历史
fc001_days = list(range(-90, 0))  # 90 天历史
for r in gen_forecast("fc001","all","整体", fc001_days, 4600, 0.85):
    cnt += 1
    r[0] = f'"fr{cnt:05d}"'
    rows.append(r)

# fc002~fc006 各类目：90 天历史
category_cfgs = [
    ("fc002","母婴用品","母婴用品", 1200),
    ("fc003","女装服饰","女装服饰", 890),
    ("fc004","美妆护肤","美妆护肤", 670),
    ("fc005","家居百货","家居百货", 530),
    ("fc006","男装",    "男装",     420),
]
for cfg_id, name, tid, base in category_cfgs:
    for r in gen_forecast(cfg_id, tid, name, fc001_days, base, 0.86):
        cnt += 1
        r[0] = f'"fr{cnt:05d}"'
        rows.append(r)

# fc001 未来 14 天预测
future_days = list(range(0, 14))
for r in gen_forecast("fc001","all","整体", future_days, 4800, 0.84):
    cnt += 1
    r[0] = f'"fr{cnt:05d}"'
    rows.append(r)

# fc002~fc006 未来 7 天
for cfg_id, name, tid, base in category_cfgs:
    for r in gen_forecast(cfg_id, tid, name, future_days[:7], base, 0.85):
        cnt += 1
        r[0] = f'"fr{cnt:05d}"'
        rows.append(r)

with open(f"{BASE}/07_salesForecast_t_forecast_result.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 08 – t_rfm_config  （保持不变）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 08_rfmAnalysis_t_rfm_config.data ...")
rows = [["id","dept_id","module_code","config_name","reference_date",
         "segment_count","r_weight","f_weight","m_weight","last_run_time","status"]]
configs = [
    ("rcfg001","标准RFM配置-5分群","2026-03-29","5","active"),
    ("rcfg002","精细RFM配置-8分群","2026-03-29","8","active"),
    ("rcfg003","历史RFM配置-3分群","2026-01-01","3","inactive"),
]
for cfg in configs:
    rows.append([
        f'"{cfg[0]}"', '"default_dept"', '"rfmAnalysis"',
        f'"{cfg[1]}"', f'"{cfg[2]}"',
        f'"{cfg[3]}"', '"1.00"','"1.00"','"1.00"',
        f'"{cfg[2]} 00:00:00"', f'"{cfg[4]}"'
    ])
with open(f"{BASE}/08_rfmAnalysis_t_rfm_config.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 09 – t_rfm_customer_score  （50 条客户，与行为日志保持一致）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 09_rfmAnalysis_t_rfm_customer_score.data ...")
rows = [["id","dept_id","module_code","config_id","customer_id",
         "last_order_date","order_count","total_amount",
         "r_days","r_score","f_score","m_score","rfm_score",
         "segment_code","segment_name"]]

SEGMENTS = [
    ("S1","重要价值客户",   (1,  5, 5, 14)),
    ("S2","重要保持客户",  (4,  4, 4, 12)),
    ("S3","重要发展客户",  (7,  4, 3, 10)),
    ("S4","一般价值客户",  (15, 3, 2,  7)),
    ("S5","一般客户",      (30, 2, 1,  4)),
]
CUSTOMER_NAMES = USERS[:50]

# 按 RFM 分布分配分群
seg_weights = [0.05, 0.08, 0.17, 0.35, 0.35]  # S1~S5 比例
seg_assignments = []
for uid in CUSTOMER_NAMES:
    seg_code, seg_name, (r_days, r_s, f_s, m_s) = \
        random.choices(SEGMENTS, weights=seg_weights)[0]
    # r_days 决定最后购买日
    last_date = (TODAY - timedelta(days=r_days)).strftime("%Y-%m-%d")
    total_amt = round(random.uniform(200, 4000), 2)
    seg_assignments.append((uid, last_date, r_days, r_s, f_s, m_s, seg_code, seg_name, total_amt))

seg_assignments.sort(key=lambda x: ["S1","S2","S3","S4","S5"].index(x[6]))  # 按分群 S1→S5 排序

for i, (uid, last_date, r_days, r_s, f_s, m_s, seg_code, seg_name, total_amt) in enumerate(seg_assignments, 1):
    order_count = f_s * random.randint(1, 4)
    rfm = r_s + f_s + m_s
    rows.append([
        f'"rs{i:03d}"', '"default_dept"', '"rfmAnalysis"', '"rcfg001"',
        f'"{uid}"', f'"{last_date}"', str(order_count), str(total_amt),
        str(r_days), str(r_s), str(f_s), str(m_s), str(rfm),
        f'"{seg_code}"', f'"{seg_name}"'
    ])
with open(f"{BASE}/09_rfmAnalysis_t_rfm_customer_score.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")


# ═══════════════════════════════════════════════════════════════════════════════
# 10 – t_rfm_segment  （5 条，百分比精确汇总自 t_rfm_customer_score）
# ═══════════════════════════════════════════════════════════════════════════════
print("生成 10_rfmAnalysis_t_rfm_segment.data ...")
rows = [["id","dept_id","module_code","config_id","segment_code","segment_name",
         "customer_count","percentage","avg_r_days","avg_order_count",
         "avg_total_amount","total_revenue","characteristics"]]

seg_data = {}  # seg_code → {count, total_r, total_f, total_amt}
for uid, last_date, r_days, r_s, f_s, m_s, seg_code, seg_name, total_amt in seg_assignments:
    if seg_code not in seg_data:
        seg_data[seg_code] = {"count":0,"r_sum":0,"f_sum":0,"amt_sum":0}
    seg_data[seg_code]["count"]  += 1
    seg_data[seg_code]["r_sum"] += r_days
    seg_data[seg_code]["f_sum"] += f_s
    seg_data[seg_code]["amt_sum"] += total_amt

total_cust = len(seg_assignments)
CHAR = {
    "S1": "高消费、高频次、近期活跃，综合价值最高，是核心优质客户群体，需重点维护",
    "S2": "历史消费高但近期有流失风险，需主动触达唤醒，防止流失",
    "S3": "消费能力和频次中等，有较大发展潜力，需重点培养促进升级",
    "S4": "消费能力和频次一般，占比最大，需通过活动激活消费",
    "S5": "新客户或低活跃度客户，消费金额较低，需要引导培养客户粘性",
}
SEG_ORDER = ["S1","S2","S3","S4","S5"]
SEG_NAMES = {
    "S1":"重要价值客户","S2":"重要保持客户","S3":"重要发展客户",
    "S4":"一般价值客户","S5":"一般客户"
}

for idx, seg_code in enumerate(SEG_ORDER, 1):
    d = seg_data.get(seg_code, {"count":0,"r_sum":0,"f_sum":0,"amt_sum":0})
    cnt = d["count"]
    pct = round(cnt / total_cust * 100, 2) if total_cust > 0 else 0
    avg_r  = round(d["r_sum"] / cnt, 2) if cnt > 0 else 0
    avg_f  = round(d["f_sum"] / cnt, 2) if cnt > 0 else 0
    avg_amt = round(d["amt_sum"] / cnt, 2) if cnt > 0 else 0
    total_rev = round(d["amt_sum"], 2)
    rows.append([
        f'"s{idx:03d}"', '"default_dept"', '"rfmAnalysis"', '"rcfg001"',
        f'"{seg_code}"', f'"{SEG_NAMES[seg_code]}"',
        str(cnt), str(pct), str(avg_r), str(avg_f),
        str(avg_amt), str(total_rev),
        f'"{CHAR[seg_code]}"'
    ])
with open(f"{BASE}/10_rfmAnalysis_t_rfm_segment.data","w",encoding="utf-8") as f:
    f.write("\n".join(",".join(r) for r in rows))
print(f"  → {len(rows)-1} 条")

print("\n✅ 全部生成完毕！")
print("请在 KESPlus 数据导入界面重新导入 01~10 .data 文件（按编号顺序）。")
