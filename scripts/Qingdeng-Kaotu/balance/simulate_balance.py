#!/usr/bin/env python3
"""
《青灯考途》路线 A（Dream Quest / 月圆之夜模型）数值平衡与蒙特卡洛模拟引擎 (v0.5.0 校准版)
- 支持 v0.4.0（旧版）与 v0.5.0（路线 A 重构版）双版本对照模拟
- 计算全 36 张卡牌的「折算等效行动力 (EAP)」与「模型价值比 (Efficiency)」
- 跑批模拟：初始牌组、随机抓牌组、4 大流派卡组对战三幕杂兵/精英/首领/隐藏首领
- 极端卡组压测：极简无限流、纯防御反伤流、燃血高爆发流
"""

import json
import math
import random
from typing import Dict, List, Tuple

# ============================================================================
# 1. 路线 A 单卡价值基准（原子折算系数，单位：等效行动力 EAP）
# ============================================================================
EAP_WEIGHTS = {
    "card_slot_cost": 0.50,     # 打出 1 张牌占用 1 个抽牌/手牌位的机会成本
    "dmg": 1.0 / 6.0,           # 1 点普通伤害 = 0.1667 EAP (基准: 0费打3伤 = 0.50 EAP)
    "pierce_dmg": 0.217,        # 1 点穿刺伤害 = 1.30× 普伤
    "armor": 0.150,             # 1 点浩然气(护甲) = 0.90× 普伤
    "draw": 0.500,              # 抽 1 张牌 = 0.50 EAP (与卡牌位成本严格守恒)
    "ap_gain": 1.000,           # 回复 1 点行动力 = 1.00 EAP
    "vuln": 0.350,              # 1 层破绽 (+50% 非毒伤)
    "poison": 0.260,            # 1 层墨毒 (按剩余 2.5 回合穿刺折现)
    "shatter": 0.060,           # 击碎 1 点敌方护甲 (情境收益)
    "hp_self_loss": -0.250,     # 自损 1 点生命 (路线 A 血量稀缺)
    "equip_turn_mult": 3.0,     # 器物每回合效果按 3.0 回合等效折现
    "exhaust_bonus_cost": -0.20,  # 耗尽牌允许 +0.20 EAP 强度预算（等价成本减免）
}

# ============================================================================
# 2. 卡牌数据库：v0.4.0 vs v0.5.0 (路线 A 校准版)
# ============================================================================
# (id, name, type, starter, maxStar,
#  v4_cost, v4_val, v4_sec, v4_rem,
#  v5_cost, v5_val, v5_sec, v5_rem,
#  effectKey, archetype, note)
CARDS_SPEC = [
    # --- 初始 6 张 ---
    ("jiechi_ji", "戒尺击", "attack", True, 3,
     [0,0,0], [3,5,7], [0,0,0], False,
     [0,0,0], [3,4,6], [0,0,0], False,
     "dmg", "通用/基础", "0费补刀基准卡，1★精确锚定0.50 EAP"),
    ("zheng_yiguan", "正衣冠", "action", True, 3,
     [1,1,1], [5,8,12], [0,0,0], False,
     [1,1,1], [7,10,14], [0,0,0], False,
     "armor", "铁壁/基础", "1费防御基准卡，适度抬升以支撑1AP前期生存"),
    ("jiu_langhao", "旧狼毫", "equip", True, 3,
     [0,0,0], [2,4,6], [0,0,0], False,
     [0,0,0], [1,2,3], [0,0,0], False,
     "equip_turn_dmg", "器物/基础", "唯一免费输出初始器物，下调为每回合1/2/3伤"),
    ("fanshu", "翻书", "action", True, 3,
     [1,1,1], [2,3,3], [0,0,1], False,
     [1,1,1], [2,3,4], [0,0,0], False,
     "draw_ap", "过牌/基础", "移除3★回1AP防极简无限流，改为纯过牌2/3/4"),
    ("haoran_qishou", "浩然起手", "action", True, 3,
     [1,1,1], [4,6,9], [1,1,1], False,
     [1,1,1], [5,7,10], [1,1,1], False,
     "armor_draw", "铁壁/过牌", "攻守兼备的1费过牌防，微调1★甲量至5"),
    ("yili_xiangdai", "以礼相待", "counter", True, 3,
     [0,0,0], [4,6,9], [999,999,999], False,
     [1,1,1], [4,6,8], [8,12,16], False,
     "counter_negate", "反制/基础", "升1费且抵挡设上限(8/12/16)，杜绝0费全免Boss蓄力"),

    # --- 装备 7 张 ---
    ("duanxi_yan", "端溪砚", "equip", False, 3,
     [0,0,0], [3,5,8], [0,0,0], False,
     [1,1,1], [3,5,7], [0,0,0], False,
     "equip_turn_armor", "器物/铁壁", "升1费，每回合稳定+3/5/7甲，消除0费白嫖超模"),
    ("huizhou_mo", "徽州墨", "equip", False, 3,
     [0,0,0], [2,3,5], [0,0,0], False,
     [1,1,1], [1,2,2], [0,0,0], False,
     "equip_atk_buff", "连击核心", "升1费+封顶加成(1/2/2，3★附带0费装备)，防多段失控"),
    ("xuanzhi_juan", "宣纸卷", "equip", False, 3,
     [0,0,0], [2,3,5], [0,0,0], False,
     [1,1,1], [1,2,3], [0,0,0], False,
     "equip_turn_per_equip", "器物核心", "升1费，每件器物1/2/3伤，3装备打3/6/9"),
    ("qingtong_zhenzhi", "青铜镇纸", "equip", False, 3,
     [0,0,0], [3,5,7], [0,0,0], False,
     [1,1,1], [2,4,6], [0,0,0], False,
     "equip_thorns", "反伤/铁壁", "升1费(2/4/6穿刺反伤)，既可打反伤又不至于0费超模"),
    ("zhenhun_yuyin", "镇魂玉印", "equip", False, 3,
     [0,0,0], [8,14,24], [0,0,0], False,
     [1,1,1], [8,14,22], [0,0,0], False,
     "equip_retain_armor", "铁壁核心", "留甲引擎升1费，配合浩然反震形成完整闭环"),
    ("qingdeng_tongzhan", "青铜提灯", "equip", False, 3,
     [0,0,0], [1,2,3], [0,0,0], False,
     [1,1,1], [1,1,2], [0,0,0], False,
     "equip_turn_vuln", "破绽核心", "自动挂破绽引擎升1费，1★/2★1层、3★2层"),
    ("yuanmo_guyan", "怨墨古砚", "equip", False, 3,
     [0,0,0], [2,3,5], [0,0,0], False,
     [1,1,1], [1,2,3], [0,0,0], False,
     "equip_action_poison", "墨毒核心", "行动牌挂毒引擎升1费，压低为1/2/3层控住后期指数爆炸"),

    # --- 攻击 11 张 ---
    ("kouzhu", "口诛", "attack", False, 3,
     [0,0,0], [3,5,8], [0,0,0], False,
     [0,0,0], [2,3,5], [0,0,0], False,
     "atk_combo_draw", "连击/过牌", "0费连击过牌，降伤且加「每回合限触发1次抽牌」防无限"),
    ("bifa", "笔伐", "attack", False, 3,
     [0,0,0], [2,4,6], [2,2,2], False,
     [0,0,0], [1,2,3], [2,2,2], False,
     "atk_multi", "连击/多段", "0费2段普攻，裸打2/4/6偏低，吃徽州墨与破绽起飞"),
    ("zheshan_jingfeng", "折扇惊风", "attack", False, 3,
     [0,0,0], [2,3,4], [3,3,3], False,
     [1,1,1], [2,3,4], [3,3,3], False,
     "atk_multi", "连击终结", "3段乘区终结技升1费，裸打6/9/12，配合徽州墨打12/15/18"),
    ("yiqi_zaidao", "以器载道", "attack", False, 3,
     [0,0,0], [4,6,9], [0,0,0], False,
     [1,1,1], [4,6,8], [0,0,0], False,
     "atk_per_equip", "器物终结", "原0费超模王升1费，3装备打12/18/24符合1费爆发"),
    ("zhengqi_fanzhen", "正气反震", "attack", False, 3,
     [0,0,0], [1,1,2], [0,0,0], False,
     [1,1,1], [1,1,1], [0,4,8], False,
     "atk_armor_slam", "铁壁终结", "升1费且移除3★翻倍，改为2★/3★先加4/8甲再等额砸击"),
    ("dianjing_yiji", "点睛一击", "attack", False, 3,
     [0,0,0], [4,6,9], [0,0,0], False,
     [1,1,1], [6,8,11], [0,0,0], False,
     "atk_vuln_ap", "破绽节奏", "改1费：敌有破绽返还1AP(净0费打6/8/11)，杜绝净增AP永动机"),
    ("mo_ran_shigu", "墨染蚀骨", "attack", False, 3,
     [0,0,0], [2,4,6], [3,5,7], False,
     [1,1,1], [3,5,7], [4,6,8], False,
     "atk_poison", "墨毒输出", "升1费并提毒层至4/6/8，作为主力挂毒牌"),
    ("podun_zhuiying", "破盾追影", "attack", False, 3,
     [0,0,0], [4,6,9], [10,16,24], False,
     [1,1,1], [5,8,11], [10,16,24], False,
     "atk_shatter", "破甲对策", "升1费并提穿刺伤至5/8/11，专克画皮客与老僧"),
    ("shengsi_bifeng", "生死笔锋", "attack", False, 3,
     [0,0,0], [9,13,18], [2,2,1], False,
     [1,1,1], [11,15,20], [3,3,2], False,
     "atk_blood_pierce", "燃血爆发", "升1费且自损提至3/3/2血，形成真实战损博弈"),
    ("wenxin_zhenya", "文心镇压", "attack", False, 3,
     [0,0,0], [3,5,8], [0,0,0], False,
     [1,1,1], [5,7,10], [0,0,0], False,
     "atk_gain_armor", "攻防一体", "升1费，攻防同值5/7/10，稳健过渡神卡"),
    ("lianshu_lianzhan", "连书连斩", "attack", False, 3,
     [0,0,0], [2,3,5], [0,0,0], False,
     [0,0,0], [1,2,3], [0,0,0], False,
     "atk_scale_turn", "连击成长", "保留0费成长打击，基数降至1/2/3，第3张打3/6/9"),

    # --- 行动 8 张 ---
    ("huihao_chongwen", "挥毫重温", "action", False, 3,
     [1,1,1], [1,1,2], [0,1,1], False,
     [1,1,1], [1,1,2], [0,1,1], False,
     "retrigger_equips", "器物爆发", "保持1费，依赖器物槽成型的高收益技能"),
    ("bolan_qunshu", "博览群书", "action", False, 3,
     [1,1,1], [5,8,12], [0,0,0], True,
     [1,1,1], [6,9,13], [0,0,0], True,
     "armor_temp_equip", "器物/铁壁", "一次性补器物+加甲，微调1★甲量"),
    ("lishen_shouzheng", "立身守正", "action", False, 3,
     [1,1,0], [2,2,2], [0,0,0], True,
     [1,1,1], [2,2,2], [0,0,0], True,
     "double_armor", "铁壁爆发", "3★保持1费(耗尽)，防止0费翻倍接反震秒杀"),
    ("mingxin_jianxing", "明心见性", "action", False, 3,
     [1,1,0], [2,3,3], [2,2,2], False,
     [1,1,1], [2,3,3], [2,2,2], False,
     "draw_cleanse", "净化/过牌", "3★保持1费(附带+4甲)，杜绝0费无限过牌"),
    ("qingdeng_zhaopo", "青灯照破", "action", False, 3,
     [1,1,0], [2,3,5], [1,1,2], False,
     [1,1,1], [2,3,4], [1,1,2], False,
     "apply_vuln_draw", "破绽/过牌", "3★保持1费，防止0费抽2+5破绽无限循环"),
    ("ranshou_jieli", "燃寿借力", "action", False, 3,
     [1,1,1], [6,9,13], [0,0,0], False,
     [1,1,1], [5,8,11], [0,0,0], True,
     "exhaust_ap_burst", "多AP爆发", "改为耗尽+略降单点伤害(5/8/11)，防反复刷牌"),
    ("zhusha_dianjing", "朱砂点睛", "action", False, 3,
     [1,1,0], [1,2,3], [0,0,0], False,
     [1,1,1], [1,2,3], [0,0,0], True,
     "upgrade_hand_temp", "升星辅助", "改为1费耗尽，防后期0费反复全场满星"),
    ("duanmo_cuixin", "断墨催心", "action", False, 3,
     [1,1,1], [1,2,2], [2,2,2], False,
     [1,1,1], [1,1,2], [2,3,3], False,
     "trigger_poison", "墨毒终结", "2★改为结算1次+3毒，3★结算2次+3毒，平滑曲线"),

    # --- 反制 1 张 ---
    ("zhaoyao_gujing", "照妖古镜", "counter", False, 3,
     [0,0,0], [3,4,6], [0,0,0], False,
     [1,1,1], [2,3,4], [0,0,0], False,
     "counter_mirror", "反制对策", "升1费，反制非攻+破绽+抽1，避免0费白嫖打断"),

    # --- 特殊 & 诅咒 3 张 ---
    ("chiyan_fu", "赤焰符", "special", False, 1,
     [0,0,0], [14,14,14], [0,0,0], True,
     [0,0,0], [12,12,12], [0,0,0], True,
     "pierce_dmg", "奇遇奖励", "一次性奖励符箓(耗尽)，12穿刺"),
    ("wangnian", "妄念", "curse", False, 1,
     [1,1,1], [3,3,3], [0,0,0], True,
     [1,1,1], [3,3,3], [0,0,0], True,
     "curse_wangnian", "诅咒", "1费祛除否则扣3血，在1AP起步下压迫感极强"),
    ("zhaohun_zhiqian", "招魂纸钱", "curse", False, 1,
     [1,1,1], [2,2,2], [0,0,0], True,
     [1,1,1], [2,2,2], [0,0,0], True,
     "curse_paper", "诅咒", "1费焚毁否则攻击-2，逼迫玩家取舍AP"),
]

# ============================================================================
# 3. 怪物数据库：v0.4.0 vs v0.5.0 (TTK 校准版)
# ============================================================================
ENEMIES_SPEC = {
    "weasel": {
        "name": "讨封黄皮子", "act": 1, "tier": "normal", "passive": "weasel_armor",
        "v4_hp": 26, "v5_hp": 28, "init_armor": 0,
        "v4_intents": [("attack", 5, 1, 0), ("armor", 6, 1, 0), ("attack", 8, 1, 0)],
        "v5_intents": [("attack", 6, 1, 0), ("armor", 5, 1, 0), ("attack", 8, 1, 0)],
    },
    "paperman": {
        "name": "纸扎挑夫", "act": 1, "tier": "normal", "passive": "paper_body",
        "v4_hp": 32, "v5_hp": 32, "init_armor": 0,
        "v4_intents": [("multi_attack", 3, 2, 0), ("curse", 1, 1, 0), ("attack", 9, 1, 0)],
        "v5_intents": [("multi_attack", 3, 2, 0), ("curse", 1, 1, 0), ("attack", 8, 1, 0)],
    },
    "shutu": {
        "name": "墨影书童", "act": 1, "tier": "normal", "passive": "ink_leech",
        "v4_hp": 35, "v5_hp": 34, "init_armor": 0,
        "v4_intents": [("attack", 6, 1, 0), ("curse_paper", 1, 1, 0), ("multi_attack", 4, 2, 0)],
        "v5_intents": [("attack", 6, 1, 0), ("curse_paper", 1, 1, 0), ("multi_attack", 4, 2, 0)],
    },
    "bride_puppet": {
        "name": "阴亲纸新娘", "act": 2, "tier": "normal", "passive": "bride_curse",
        "v4_hp": 42, "v5_hp": 48, "init_armor": 0,
        "v4_intents": [("attack", 7, 1, 0), ("armor", 8, 1, 0), ("multi_attack", 5, 2, 0)],
        "v5_intents": [("attack", 8, 1, 0), ("armor", 8, 1, 0), ("multi_attack", 5, 2, 0)],
    },
    "weasel_elder": {
        "name": "雨夜灰狐魅", "act": 2, "tier": "normal", "passive": "mist_dodge",
        "v4_hp": 40, "v5_hp": 46, "init_armor": 0,
        "v4_intents": [("attack", 7, 1, 0), ("armor", 7, 1, 0), ("multi_attack", 4, 2, 0)],
        "v5_intents": [("attack", 8, 1, 0), ("armor", 8, 1, 0), ("multi_attack", 5, 2, 0)],
    },
    "huapi": {
        "name": "画皮客", "act": 2, "tier": "elite", "passive": "huapi_shell",
        "v4_hp": 50, "v5_hp": 68, "init_armor": 12,
        "v4_intents": [("attack", 8, 1, 0), ("armor", 10, 1, 0), ("charge", 18, 1, 12), ("multi_attack", 5, 2, 0)],
        "v5_intents": [("attack", 9, 1, 0), ("armor", 10, 1, 0), ("charge", 20, 1, 14), ("multi_attack", 6, 2, 0)],
    },
    "taoist": {
        "name": "玄尘子", "act": 2, "tier": "elite", "passive": "taoist_ward",
        "v4_hp": 52, "v5_hp": 70, "init_armor": 0,
        "v4_intents": [("attack", 8, 1, 0), ("armor", 9, 1, 0), ("multi_attack", 5, 2, 0)],
        "v5_intents": [("attack", 10, 1, 0), ("armor", 10, 1, 0), ("charge", 20, 1, 14), ("multi_attack", 6, 2, 0)],
    },
    "fox": {
        "name": "幻境魅狐", "act": 2, "tier": "elite", "passive": "fox_charm",
        "v4_hp": 48, "v5_hp": 64, "init_armor": 0,
        "v4_intents": [("attack", 7, 1, 0), ("curse", 1, 1, 0), ("multi_attack", 5, 2, 0)],
        "v5_intents": [("attack", 9, 1, 0), ("curse", 1, 1, 0), ("charge", 19, 1, 13), ("multi_attack", 6, 2, 0)],
    },
    "bell_corpse": {
        "name": "赶尸铃客", "act": 3, "tier": "elite", "passive": "bell_drain",
        "v4_hp": 54, "v5_hp": 92, "init_armor": 0,
        "v4_intents": [("attack", 9, 1, 0), ("curse", 1, 1, 0), ("charge", 19, 1, 12), ("multi_attack", 6, 2, 0)],
        "v5_intents": [("attack", 11, 1, 0), ("curse", 1, 1, 0), ("charge", 24, 1, 18), ("multi_attack", 7, 2, 0)],
    },
    "monk_boss": {
        "name": "无相老僧", "act": 3, "tier": "boss", "passive": "boss_bell",
        "v4_hp": 92, "v5_hp": 168, "init_armor": 0,
        "v4_intents": [("attack", 9, 1, 0), ("curse", 1, 1, 0), ("charge", 22, 1, 14), ("armor", 12, 1, 0)],
        "v5_intents": [("attack", 11, 1, 0), ("curse", 1, 1, 0), ("charge", 25, 1, 18), ("armor", 12, 1, 0)],
        "v4_p2_intents": [("multi_attack", 6, 2, 0), ("curse_paper", 2, 1, 0), ("charge", 26, 1, 16), ("heal", 9, 1, 0)],
        "v5_p2_intents": [("multi_attack", 7, 2, 0), ("curse_paper", 2, 1, 0), ("charge", 28, 1, 20), ("heal", 6, 1, 0)],
    },
    "boss_wenkui": {
        "name": "墨骨文魁", "act": 3, "tier": "hidden_boss", "passive": "wenkui_ink",
        "v4_hp": 108, "v5_hp": 188, "init_armor": 10,
        "v4_intents": [("attack", 11, 1, 0), ("armor", 12, 1, 0), ("charge", 24, 1, 15), ("multi_attack", 6, 2, 0)],
        "v5_intents": [("attack", 13, 1, 0), ("armor", 14, 1, 0), ("charge", 29, 1, 21), ("multi_attack", 7, 2, 0)],
    },
    "boss_jiuwei": {
        "name": "九尾赤魅", "act": 3, "tier": "hidden_boss", "passive": "jiuwei_flame",
        "v4_hp": 102, "v5_hp": 178, "init_armor": 0,
        "v4_intents": [("multi_attack", 6, 2, 0), ("curse_paper", 1, 1, 0), ("charge", 25, 1, 15), ("heal", 10, 1, 0)],
        "v5_intents": [("multi_attack", 7, 2, 0), ("curse_paper", 1, 1, 0), ("charge", 28, 1, 20), ("heal", 8, 1, 0)],
    },
}

# ============================================================================
# 4. 单卡折算等效行动力 (EAP) 计算器
# ============================================================================
def compute_card_eap(spec, version: str, star: int = 1) -> Tuple[float, float, float]:
    cid, name, ctype, starter, max_star, v4c, v4v, v4s, v4r, v5c, v5v, v5s, v5r, ek, arch, note = spec
    idx = min(star - 1, max_star - 1)
    cost = v4c[idx] if version == "v4" else v5c[idx]
    val = v4v[idx] if version == "v4" else v5v[idx]
    sec = v4s[idx] if version == "v4" else v5s[idx]
    rem = v4r if version == "v4" else v5r

    w = EAP_WEIGHTS
    if ctype == "curse":
        return (cost + w["card_slot_cost"], -val * w["dmg"], -1.0)

    cost_eap = max(0.30, cost + w["card_slot_cost"] + (w["exhaust_bonus_cost"] if rem else 0.0))

    out = 0.0
    if ek == "dmg":
        out = val * w["dmg"]
    elif ek == "pierce_dmg":
        out = val * w["pierce_dmg"]
    elif ek == "armor":
        out = val * w["armor"]
    elif ek == "draw_ap":
        out = val * w["draw"] + sec * w["ap_gain"]
    elif ek == "armor_draw":
        out = val * w["armor"] + sec * w["draw"]
    elif ek == "counter_negate":
        expected_blk = min(sec, 12.0 if sec >= 999 else float(sec)) * 0.85
        out = expected_blk * w["armor"] + val * w["dmg"]
    elif ek == "counter_mirror":
        out = 0.70 + val * w["vuln"] + 1.0 * w["draw"]
    elif ek == "equip_turn_dmg":
        out = val * w["dmg"] * w["equip_turn_mult"]
    elif ek == "equip_turn_armor":
        out = val * w["armor"] * w["equip_turn_mult"]
    elif ek == "equip_atk_buff":
        out = val * w["dmg"] * 5.4
    elif ek == "equip_turn_per_equip":
        out = (val * 2.5) * w["dmg"] * w["equip_turn_mult"]
    elif ek == "equip_thorns":
        out = val * w["pierce_dmg"] * 3.5
    elif ek == "equip_retain_armor":
        out = min(val, 14) * 0.6 * w["armor"] * 2.0
    elif ek == "equip_turn_vuln":
        out = val * w["vuln"] * 2.5
    elif ek == "equip_action_poison":
        out = val * w["poison"] * 3.0
    elif ek == "atk_combo_draw":
        out = val * w["dmg"] + 0.55 * w["draw"]
    elif ek == "atk_multi":
        out = (val * sec) * w["dmg"] * 1.15
    elif ek == "atk_per_equip":
        out = (val * 2.5) * w["dmg"]
    elif ek == "atk_armor_slam":
        out = ((9.0 + sec) * val) * w["dmg"] + sec * w["armor"]
    elif ek == "atk_vuln_ap":
        out = val * w["dmg"] + 0.65 * w["ap_gain"]
    elif ek == "atk_poison":
        out = val * w["dmg"] + sec * w["poison"]
    elif ek == "atk_shatter":
        out = val * w["pierce_dmg"] + min(sec, 10) * 0.5 * w["shatter"]
    elif ek == "atk_blood_pierce":
        out = val * w["pierce_dmg"] + sec * w["hp_self_loss"]
    elif ek == "atk_gain_armor":
        out = val * w["dmg"] + val * w["armor"]
    elif ek == "atk_scale_turn":
        out = (val * 2.5) * w["dmg"]
    elif ek == "retrigger_equips":
        out = val * 5.5 * w["dmg"] + sec * w["draw"]
    elif ek == "armor_temp_equip":
        out = val * w["armor"] + 0.65
    elif ek == "double_armor":
        out = 9.0 * w["armor"]
    elif ek == "draw_cleanse":
        extra = (4 * w["armor"]) if (version == "v5" and star == 3) else 0.0
        out = val * w["draw"] + 0.35 + extra
    elif ek == "apply_vuln_draw":
        out = val * w["vuln"] + sec * w["draw"]
    elif ek == "exhaust_ap_burst":
        out = (val * w["pierce_dmg"] + w["draw"]) * 1.1
    elif ek == "upgrade_hand_temp":
        out = val * 0.40 + 1.0 * w["draw"]
    elif ek == "trigger_poison":
        out = sec * w["poison"] + val * (5.0 + sec) * w["pierce_dmg"] * 0.85

    return (round(cost_eap, 2), round(out, 2), round(out / cost_eap, 2))


# ============================================================================
# 5. 战斗蒙特卡洛模拟器
# ============================================================================
CARD_LOOKUP = {c[0]: c for c in CARDS_SPEC}

def get_card_attrs(cid: str, star: int, version: str):
    c = CARD_LOOKUP[cid]
    idx = min(star - 1, c[4] - 1)
    if version == "v4":
        return {"id": cid, "type": c[2], "cost": c[5][idx], "val": c[6][idx], "sec": c[7][idx], "rem": c[8], "ek": c[13], "star": star, "maxStar": c[4]}
    else:
        return {"id": cid, "type": c[2], "cost": c[9][idx], "val": c[10][idx], "sec": c[11][idx], "rem": c[12], "ek": c[13], "star": star, "maxStar": c[4]}


def simulate_one_battle(
    deck_spec: List[Tuple[str, int]],
    enemy_id: str,
    version: str,
    player_max_hp: int,
    max_ap: int,
    draw_count: int,
    equip_slots: int,
    pre_equip_limit: int,
    blessings: List[str] = None,
    rng: random.Random = None,
) -> Dict:
    if rng is None:
        rng = random.Random()
    blessings = set(blessings or [])
    e = ENEMIES_SPEC[enemy_id]

    p_hp = player_max_hp
    e_hp = e["v4_hp"] if version == "v4" else e["v5_hp"]
    e_max_hp = e_hp
    e_armor = e["init_armor"]
    e_vuln = 0
    e_poison = 0
    e_phase = 1
    intent_idx = 0
    pid = e["passive"]

    equips = []
    draw_pile = []
    for cid, star in deck_spec:
        inst = {"id": cid, "star": star, "temp": False}
        if CARD_LOOKUP[cid][2] == "equip" and len(equips) < min(equip_slots, pre_equip_limit):
            equips.append(inst)
        else:
            draw_pile.append(inst)
    rng.shuffle(draw_pile)
    discard_pile = []
    hand = []

    p_armor = 0
    active_counter = None
    battle_skill_cd = 0
    bs_cd_max = 2 if version == "v4" else 3
    max_hand = 6 + (1 if "canpo_liandeng" in blessings else 0)

    if "xie_shen_qi" in blessings:
        p_hp = max(1, p_hp - 3)
    if "gudeng_zhaoying" in blessings:
        e_hp = max(0, e_hp - 6)

    def get_intent():
        if e_phase == 2 and ("v5_p2_intents" in e):
            lst = e["v4_p2_intents"] if version == "v4" else e["v5_p2_intents"]
        else:
            lst = e["v4_intents"] if version == "v4" else e["v5_intents"]
        t, v, hits, thr = lst[intent_idx % len(lst)]
        if pid == "huapi_shell" and e_armor > 0 and t in ("attack", "charge"):
            v += 3
        return (t, v, hits, thr)

    def draw(n):
        for _ in range(n):
            if len(hand) >= max_hand:
                break
            if not draw_pile:
                if not discard_pile:
                    break
                draw_pile.extend(discard_pile)
                discard_pile.clear()
                rng.shuffle(draw_pile)
            hand.append(draw_pile.pop())

    def get_ink_bonus():
        b = 0
        for eq in equips:
            a = get_card_attrs(eq["id"], eq["star"], version)
            if a["ek"] == "equip_atk_buff":
                b += a["val"]
        return b

    def get_retain_cap():
        cap = 6 if "jinzhong_yuyin" in blessings else 0
        for eq in equips:
            a = get_card_attrs(eq["id"], eq["star"], version)
            if a["ek"] == "equip_retain_armor":
                cap += a["val"]
        return cap

    turn = 0
    max_turns = 25
    max_cards_single_turn = 0
    charge_broken_count = 0
    charge_seen_count = 0

    while p_hp > 0 and e_hp > 0 and turn < max_turns:
        turn += 1
        intent = get_intent()
        charge_remain = intent[3] if intent[0] == "charge" else 0
        charge_stunned = False
        if intent[0] == "charge":
            charge_seen_count += 1

        if turn > 1:
            p_armor = min(p_armor, get_retain_cap())

        ap = max_ap + (1 if "canpo_liandeng" in blessings else 0) + (1 if "xie_shen_qi" in blessings else 0)
        if pid == "bell_drain" and len(equips) == 0:
            ap = max(1, ap - 1)
        if battle_skill_cd > 0:
            battle_skill_cd -= 1

        attacks_this_turn = 0
        cards_this_turn = 0
        kouzhu_draw_used = False
        first_armor_used = False
        mist_used = False
        taoist_used = False
        boss_bell_used = False

        def gain_armor(amt):
            nonlocal p_armor, first_armor_used
            if not first_armor_used and "haoran_buqin" in blessings:
                amt = math.ceil(amt * 1.5)
                first_armor_used = True
            p_armor += amt

        def deal_dmg(amt, pierce=False, is_poison=False):
            nonlocal e_hp, e_armor, e_vuln, e_poison, e_phase, mist_used, taoist_used, boss_bell_used
            nonlocal charge_remain, charge_stunned, charge_broken_count
            if amt <= 0 or e_hp <= 0:
                return
            dmg = amt
            if e_vuln > 0 and not is_poison:
                dmg = math.ceil(dmg * 1.5)
            if pid == "paper_body":
                if pierce or is_poison:
                    dmg *= 2
                elif dmg > 6:
                    dmg = 6
            elif pid == "mist_dodge" and not pierce and not is_poison and not mist_used:
                mist_used = True
                dmg = max(1, dmg - 3)
            elif pid == "boss_bell" and e_phase == 1 and not boss_bell_used and dmg >= 10:
                boss_bell_used = True
                dmg = math.ceil(dmg / 2)

            had_armor = e_armor > 0
            rem = dmg
            if not pierce and e_armor > 0:
                blk = min(e_armor, rem)
                e_armor -= blk
                rem -= blk
            e_hp = max(0, e_hp - rem)
            if pid == "huapi_shell" and had_armor and e_armor == 0:
                e_vuln += 2
            if pid == "taoist_ward" and pierce and not taoist_used:
                taoist_used = True
                e_armor += 4
            if "gui_mo_zhan" in blessings and not is_poison and dmg > 0 and e_hp > 0:
                e_poison += 1

            if charge_remain > 0 and not charge_stunned and dmg > 0 and e_hp > 0:
                charge_remain = max(0, charge_remain - dmg)
                if charge_remain == 0:
                    charge_stunned = True
                    charge_broken_count += 1
                    e_vuln += 2
                    if pid == "wenkui_ink":
                        e_hp = max(0, e_hp - 8)

            if enemy_id == "monk_boss" and e_phase == 1 and e_hp > 0 and e_hp <= e_max_hp // 2:
                e_phase = 2
                e_armor += 10

        def trigger_equips():
            nonlocal e_vuln
            for eq in equips:
                a = get_card_attrs(eq["id"], eq["star"], version)
                if a["ek"] == "equip_turn_dmg":
                    deal_dmg(a["val"], False)
                elif a["ek"] == "equip_turn_armor":
                    gain_armor(a["val"])
                elif a["ek"] == "equip_turn_per_equip":
                    deal_dmg(a["val"] * len(equips), False)
                elif a["ek"] == "equip_turn_vuln":
                    e_vuln += a["val"]

        times = 2 if (turn == 1 and "wenfang_sibao" in blessings) else 1
        for _ in range(times):
            trigger_equips()
            if e_hp <= 0:
                break
        if e_hp <= 0:
            break

        d_n = draw_count + (2 if (turn == 1 and "shuji_zhuiyi" in blessings) else 0)
        draw(d_n)
        if pid == "jiuwei_flame":
            hand.append({"id": "wangnian", "star": 1, "temp": True})

        if battle_skill_cd == 0:
            battle_skill_cd = bs_cd_max
            e_vuln += 2
            if version == "v4":
                draw(1)

        incoming = 0
        if intent[0] == "attack":
            incoming = intent[1]
        elif intent[0] == "multi_attack":
            incoming = intent[1] * intent[2]
        elif intent[0] == "charge" and not charge_stunned:
            incoming = intent[1]

        loop_guard = 0
        while e_hp > 0 and p_hp > 0 and loop_guard < 25:
            loop_guard += 1
            playable = []
            for idx, h in enumerate(hand):
                a = get_card_attrs(h["id"], h["star"], version)
                if a["cost"] <= ap:
                    playable.append((idx, h, a))
            if not playable:
                break

            best = None
            best_score = -999
            need_armor = max(0, incoming - p_armor)

            for idx, h, a in playable:
                ek = a["ek"]
                sc = 0.0
                if a["type"] == "equip":
                    sc = 95 if len(equips) < equip_slots else -20
                elif ek == "apply_vuln_draw":
                    sc = 88 if e_vuln == 0 else 55
                elif ek == "draw_cleanse":
                    curses = sum(1 for x in hand if CARD_LOOKUP[x["id"]][2] == "curse")
                    sc = 82 if curses > 0 else 68
                elif ek == "draw_ap":
                    sc = 72
                elif ek == "upgrade_hand_temp":
                    sc = 70
                elif ek == "atk_vuln_ap":
                    sc = 85 if e_vuln > 0 else 30
                elif ek == "counter_negate":
                    sc = 78 if (incoming >= 6 and not active_counter) else 5
                elif ek == "counter_mirror":
                    sc = 76 if (intent[0] in ("armor", "curse", "curse_paper", "heal") and not active_counter) else 5
                elif ek in ("armor", "armor_draw", "armor_temp_equip"):
                    sc = 66 if need_armor > 0 else (35 if ek == "armor_draw" else 15)
                elif ek == "double_armor":
                    sc = 80 if p_armor >= 8 else -10
                elif ek == "atk_armor_slam":
                    sc = 50 + p_armor * 2.5
                elif ek == "trigger_poison":
                    sc = 30 + e_poison * 5.0
                elif ek == "retrigger_equips":
                    sc = 40 + len(equips) * 18
                elif ek == "exhaust_ap_burst":
                    sc = 45 if ap >= 2 else 25
                elif ek == "curse_wangnian":
                    sc = 62 if (ap >= 1 and p_hp <= 18) else 28
                elif ek == "curse_paper":
                    sc = 58 if sum(1 for x in hand if CARD_LOOKUP[x["id"]][2] == "attack") >= 2 else 20
                elif a["type"] in ("attack", "special"):
                    sc = 60 if a["cost"] == 0 else 52
                    if charge_remain > 0 and not charge_stunned:
                        sc += 20
                    if ek == "atk_combo_draw" and attacks_this_turn >= 1:
                        sc += 18
                    if ek == "atk_scale_turn":
                        sc += attacks_this_turn * 6
                    if ek == "atk_blood_pierce" and p_hp <= 8:
                        sc -= 50
                if sc > best_score:
                    best_score = sc
                    best = (idx, h, a)

            if best is None or best_score < 0:
                break

            idx, inst, a = best
            ap_before = ap
            ap -= a["cost"]
            hand.pop(idx)
            cards_this_turn += 1

            if cards_this_turn == 1 and "huxian_canxiang" in blessings:
                p_hp = min(player_max_hp, p_hp + 2)
                draw(1)
            if a["type"] == "action":
                for eq in equips:
                    ea = get_card_attrs(eq["id"], eq["star"], version)
                    if ea["ek"] == "equip_action_poison":
                        e_poison += ea["val"]

            v, s, ek = a["val"], a["sec"], a["ek"]
            ink_b = get_ink_bonus()
            paper_pen = sum(1 for h in hand if h["id"] == "zhaohun_zhiqian") * 2
            atk_mult = 2 if (a["type"] == "attack" and attacks_this_turn == 2 and "zhusha_fengbi" in blessings) else 1
            calc = lambda base: max(0, (base + ink_b - paper_pen)) * atk_mult

            if a["type"] == "equip":
                if len(equips) >= equip_slots:
                    discard_pile.append(equips.pop(0))
                equips.append(inst)
                continue

            if ek == "dmg":
                attacks_this_turn += 1
                deal_dmg(calc(v), False)
            elif ek == "pierce_dmg":
                deal_dmg(v, True)
            elif ek == "armor":
                gain_armor(v)
            elif ek == "draw_ap":
                draw(v)
                ap += s
            elif ek == "armor_draw":
                gain_armor(v)
                draw(s)
            elif ek == "counter_negate":
                active_counter = ("attack", v, s)
            elif ek == "counter_mirror":
                active_counter = ("non_attack", v, 0)
            elif ek == "atk_combo_draw":
                attacks_this_turn += 1
                deal_dmg(calc(v), False)
                if attacks_this_turn >= 2 and (version == "v4" or not kouzhu_draw_used):
                    kouzhu_draw_used = True
                    draw(1)
            elif ek == "atk_multi":
                attacks_this_turn += 1
                for _ in range(s):
                    deal_dmg(calc(v), False)
            elif ek == "atk_per_equip":
                attacks_this_turn += 1
                deal_dmg(max(1, calc(len(equips) * v)), False)
            elif ek == "atk_armor_slam":
                attacks_this_turn += 1
                if s > 0:
                    gain_armor(s)
                deal_dmg(calc(p_armor * v), False)
            elif ek == "atk_vuln_ap":
                attacks_this_turn += 1
                deal_dmg(calc(v), False)
                if e_vuln > 0:
                    ap += 1
            elif ek == "atk_poison":
                attacks_this_turn += 1
                deal_dmg(calc(v), False)
                e_poison += s
            elif ek == "atk_shatter":
                attacks_this_turn += 1
                if e_armor > 0:
                    e_armor = max(0, e_armor - s)
                    if pid == "huapi_shell" and e_armor == 0:
                        e_vuln += 2
                deal_dmg(calc(v), True)
            elif ek == "atk_blood_pierce":
                attacks_this_turn += 1
                p_hp = max(1, p_hp - s)
                deal_dmg(calc(v), True)
            elif ek == "atk_gain_armor":
                attacks_this_turn += 1
                deal_dmg(calc(v), False)
                gain_armor(v)
            elif ek == "atk_scale_turn":
                scaled = (attacks_this_turn + 1) * v
                attacks_this_turn += 1
                deal_dmg(calc(scaled), False)
            elif ek == "retrigger_equips":
                for _ in range(v):
                    trigger_equips()
                if s > 0:
                    draw(s)
            elif ek == "armor_temp_equip":
                gain_armor(v)
                hand.append({"id": "duanxi_yan", "star": 1, "temp": True})
            elif ek == "double_armor":
                if p_armor > 0:
                    gain_armor(p_armor)
            elif ek == "draw_cleanse":
                draw(v)
                if version == "v5" and a["star"] == 3:
                    gain_armor(4)
                cleansed = 0
                for ci in range(len(hand) - 1, -1, -1):
                    if cleansed >= 2:
                        break
                    if CARD_LOOKUP[hand[ci]["id"]][2] == "curse":
                        hand.pop(ci)
                        cleansed += 1
                if cleansed > 0 and pid == "jiuwei_flame":
                    deal_dmg(5 * cleansed, True)
            elif ek == "apply_vuln_draw":
                e_vuln += v
                draw(s)
            elif ek == "exhaust_ap_burst":
                total_spent = ap_before
                ap = 0
                for _ in range(total_spent):
                    deal_dmg(v, True)
                    draw(1)
            elif ek == "upgrade_hand_temp":
                cands = [x for x in hand if x["star"] < CARD_LOOKUP[x["id"]][4]]
                for x in cands[:v]:
                    x["star"] += 1
                draw(1)
            elif ek == "trigger_poison":
                e_poison += s
                for _ in range(v):
                    if e_poison > 0:
                        deal_dmg(e_poison, True, is_poison=True)
            elif ek in ("curse_wangnian", "curse_paper"):
                if pid == "jiuwei_flame":
                    deal_dmg(5, True)

            if not (a["rem"] or inst["temp"]):
                discard_pile.append(inst)

            if e_hp > 0:
                if pid == "weasel_armor" and cards_this_turn % 4 == 0:
                    e_armor += 4
                elif pid == "ink_leech" and a["type"] == "action":
                    e_hp = min(e_max_hp, e_hp + 2)
                elif pid == "fox_charm" and cards_this_turn >= 4:
                    if p_armor > 0:
                        p_armor -= 1
                    else:
                        p_hp = max(0, p_hp - 1)

        max_cards_single_turn = max(max_cards_single_turn, cards_this_turn)
        if e_hp <= 0 or p_hp <= 0:
            break

        if pid == "wenkui_ink" and ap > 0:
            e_armor += 6
        for h in hand:
            if h["id"] == "wangnian":
                p_hp = max(0, p_hp - 3)
        for h in hand:
            if not h["temp"]:
                discard_pile.append(h)
        hand.clear()
        if p_hp <= 0:
            break

        if enemy_id == "monk_boss" and e_phase == 2:
            e_armor += 4
            e_hp = min(e_max_hp, e_hp + (3 if version == "v4" else 2))
        if pid == "bride_curse" and turn % 2 == 0:
            draw_pile.append({"id": "zhaohun_zhiqian", "star": 1, "temp": True})

        if not charge_stunned:
            itype, ival, ihits, _ = intent
            if itype in ("armor", "curse", "curse_paper", "heal") and active_counter and active_counter[0] == "non_attack":
                e_vuln += active_counter[1]
                active_counter = None
                draw(1)
            elif itype in ("attack", "charge", "multi_attack"):
                hits = ihits if itype == "multi_attack" else 1
                first_hit = True
                for _ in range(hits):
                    dmg = ival
                    if active_counter and active_counter[0] == "attack":
                        ref_v, cap = active_counter[1], active_counter[2]
                        active_counter = None
                        blocked = min(dmg, cap)
                        dmg -= blocked
                        deal_dmg(ref_v, False)
                    if first_hit and "qingtong_ling" in blessings:
                        dmg //= 2
                        first_hit = False
                    if dmg > 0:
                        if p_armor > 0:
                            blk = min(p_armor, dmg)
                            p_armor -= blk
                            dmg -= blk
                        if dmg > 0:
                            p_hp = max(0, p_hp - dmg)
                        thorns = sum(get_card_attrs(eq["id"], eq["star"], version)["val"] for eq in equips if get_card_attrs(eq["id"], eq["star"], version)["ek"] == "equip_thorns")
                        if thorns > 0 and e_hp > 0:
                            deal_dmg(thorns, True)
                    if p_hp <= 0 or e_hp <= 0:
                        break
            elif itype == "armor":
                e_armor += ival
            elif itype == "curse":
                for _ in range(ival):
                    draw_pile.append({"id": "wangnian", "star": 1, "temp": True})
            elif itype == "curse_paper":
                for _ in range(ival):
                    draw_pile.append({"id": "zhaohun_zhiqian", "star": 1, "temp": True})
            elif itype == "heal":
                e_hp = min(e_max_hp, e_hp + ival)

        if e_poison > 0 and e_hp > 0:
            deal_dmg(e_poison, True, is_poison=True)
            e_poison = max(0, e_poison - 1)
        if e_vuln > 0 and "pozhan_dongcha" not in blessings:
            e_vuln = max(0, e_vuln - 1)

        intent_idx += 1

    return {
        "win": e_hp <= 0 and p_hp > 0,
        "turns": turn,
        "hp_loss": max(0, player_max_hp - p_hp),
        "max_cards_turn": max_cards_single_turn,
        "charge_broken": charge_broken_count,
        "charge_seen": charge_seen_count,
    }


def make_random_draft_deck(act: int, rng: random.Random) -> List[Tuple[str, int]]:
    unlock_ids = [c[0] for c in CARDS_SPEC if not c[3] and c[2] not in ("curse", "special")]
    deck = list(STARTER_DECK)
    adds = 4 if act == 2 else 6
    for _ in range(adds):
        cid = rng.choice(unlock_ids)
        star = 2 if (act == 3 and rng.random() < 0.55) else (2 if (act == 2 and rng.random() < 0.25) else 1)
        deck.append((cid, star))
    # 模拟精简 1-2 张初始戒尺击
    deck = deck[2:] if act == 3 else deck[1:]
    return deck


def run_batch(label, deck_or_fn, enemy_id, version, hp, ap, draw_n, slots, pre_eq, blessings=None, n=500, seed=42):
    rng = random.Random(seed)
    wins = 0
    turns_list, loss_list, max_ct = [], [], []
    cb, cs = 0, 0
    for _ in range(n):
        dk = deck_or_fn(rng) if callable(deck_or_fn) else deck_or_fn
        res = simulate_one_battle(dk, enemy_id, version, hp, ap, draw_n, slots, pre_eq, blessings, rng)
        if res["win"]:
            wins += 1
            turns_list.append(res["turns"])
            loss_list.append(res["hp_loss"])
        max_ct.append(res["max_cards_turn"])
        cb += res["charge_broken"]
        cs += res["charge_seen"]
    return {
        "label": label, "enemy": ENEMIES_SPEC[enemy_id]["name"], "enemy_id": enemy_id,
        "version": version, "win_rate": round(wins / n * 100, 1),
        "avg_ttk": round(sum(turns_list) / len(turns_list), 2) if turns_list else 25.0,
        "avg_hp_loss": round(sum(loss_list) / len(loss_list), 2) if loss_list else float(hp),
        "avg_max_cards_turn": round(sum(max_ct) / n, 2),
        "break_rate": round(cb / cs * 100, 1) if cs > 0 else -1.0,
    }


STARTER_DECK = [
    ("jiechi_ji",1), ("jiechi_ji",1), ("jiechi_ji",1), ("jiechi_ji",1),
    ("zheng_yiguan",1), ("zheng_yiguan",1), ("jiu_langhao",1),
    ("fanshu",1), ("haoran_qishou",1), ("yili_xiangdai",1),
]
EQUIP_ACT2 = [
    ("jiu_langhao",2), ("duanxi_yan",1), ("xuanzhi_juan",1),
    ("yiqi_zaidao",2), ("yiqi_zaidao",1), ("huihao_chongwen",1),
    ("jiechi_ji",1), ("jiechi_ji",1), ("zheng_yiguan",2),
    ("haoran_qishou",1), ("fanshu",2), ("yili_xiangdai",1), ("wenxin_zhenya",1), ("bolan_qunshu",1)
]
COMBO_ACT2 = [
    ("huizhou_mo",1), ("qingdeng_tongzhan",1),
    ("bifa",2), ("bifa",1), ("zheshan_jingfeng",1), ("kouzhu",2), ("dianjing_yiji",1),
    ("lianshu_lianzhan",1), ("qingdeng_zhaopo",1), ("jiechi_ji",1),
    ("zheng_yiguan",2), ("haoran_qishou",1), ("fanshu",2), ("yili_xiangdai",1)
]
ARMOR_ACT2 = [
    ("duanxi_yan",2), ("zhenhun_yuyin",1), ("qingtong_zhenzhi",1),
    ("zheng_yiguan",2), ("zheng_yiguan",1), ("haoran_qishou",2), ("lishen_shouzheng",1),
    ("zhengqi_fanzhen",2), ("wenxin_zhenya",2), ("yili_xiangdai",1),
    ("fanshu",1), ("jiechi_ji",1), ("jiechi_ji",1), ("mingxin_jianxing",1)
]
POISON_ACT2 = [
    ("yuanmo_guyan",2), ("duanxi_yan",1),
    ("mo_ran_shigu",2), ("mo_ran_shigu",1), ("duanmo_cuixin",2),
    ("fanshu",2), ("mingxin_jianxing",1), ("haoran_qishou",2), ("zheng_yiguan",2),
    ("yili_xiangdai",1), ("qingdeng_zhaopo",1), ("jiechi_ji",1), ("jiechi_ji",1), ("wenxin_zhenya",1)
]
EQUIP_ACT3 = [
    ("jiu_langhao",2), ("duanxi_yan",2), ("xuanzhi_juan",3), ("qingdeng_tongzhan",2),
    ("yiqi_zaidao",3), ("yiqi_zaidao",2), ("huihao_chongwen",2), ("bolan_qunshu",2),
    ("zheng_yiguan",2), ("haoran_qishou",2), ("fanshu",2), ("yili_xiangdai",2),
    ("wenxin_zhenya",2), ("mingxin_jianxing",2), ("podun_zhuiying",2)
]
COMBO_ACT3 = [
    ("huizhou_mo",3), ("qingdeng_tongzhan",2), ("duanxi_yan",2),
    ("bifa",3), ("bifa",2), ("zheshan_jingfeng",3), ("kouzhu",2), ("dianjing_yiji",2),
    ("lianshu_lianzhan",2), ("qingdeng_zhaopo",2), ("zheng_yiguan",2),
    ("haoran_qishou",2), ("fanshu",3), ("yili_xiangdai",2), ("mingxin_jianxing",2)
]
ARMOR_ACT3 = [
    ("duanxi_yan",3), ("zhenhun_yuyin",3), ("qingtong_zhenzhi",2),
    ("zheng_yiguan",3), ("zheng_yiguan",2), ("haoran_qishou",3), ("lishen_shouzheng",2),
    ("zhengqi_fanzhen",3), ("zhengqi_fanzhen",2), ("wenxin_zhenya",3), ("yili_xiangdai",2),
    ("fanshu",2), ("mingxin_jianxing",2), ("podun_zhuiying",2), ("bolan_qunshu",2)
]
POISON_ACT3 = [
    ("yuanmo_guyan",3), ("duanxi_yan",2), ("zhenhun_yuyin",2),
    ("mo_ran_shigu",3), ("mo_ran_shigu",2), ("duanmo_cuixin",3), ("duanmo_cuixin",2),
    ("fanshu",3), ("mingxin_jianxing",2), ("haoran_qishou",3), ("zheng_yiguan",3),
    ("yili_xiangdai",2), ("qingdeng_zhaopo",2), ("wenxin_zhenya",2), ("bolan_qunshu",2)
]

EXTREME_INFINITE = [
    ("fanshu",3), ("fanshu",3), ("qingdeng_zhaopo",3), ("dianjing_yiji",3),
    ("kouzhu",3), ("bifa",3), ("huizhou_mo",2)
]
EXTREME_TURTLE = [
    ("duanxi_yan",3), ("zhenhun_yuyin",3), ("qingtong_zhenzhi",3),
    ("zheng_yiguan",3), ("zheng_yiguan",3), ("haoran_qishou",3),
    ("lishen_shouzheng",2), ("yili_xiangdai",3), ("mingxin_jianxing",2)
]
EXTREME_GLASS = [
    ("huizhou_mo",3), ("qingdeng_tongzhan",2),
    ("shengsi_bifeng",3), ("shengsi_bifeng",3), ("zheshan_jingfeng",3),
    ("ranshou_jieli",3), ("qingdeng_zhaopo",2), ("fanshu",2), ("bifa",2)
]

def main():
    card_audit = []
    for spec in CARDS_SPEC:
        cid, name, ctype = spec[0], spec[1], spec[2]
        c4, o4, e4 = compute_card_eap(spec, "v4", 1)
        c5, o5, e5 = compute_card_eap(spec, "v5", 1)
        c5_2, o5_2, e5_2 = compute_card_eap(spec, "v5", 2)
        c5_3, o5_3, e5_3 = compute_card_eap(spec, "v5", 3)
        card_audit.append({
            "id": cid, "name": name, "type": ctype, "archetype": spec[14],
            "v4_cost": spec[5][0], "v4_val": spec[6][0], "v4_sec": spec[7][0],
            "v4_eap_in": c4, "v4_eap_out": o4, "v4_eff": e4,
            "v5_cost": spec[9][0], "v5_val": spec[10][0], "v5_sec": spec[11][0],
            "v5_val2": spec[10][1], "v5_val3": spec[10][2], "v5_rem": spec[12],
            "v5_eap_in": c5, "v5_eap_out": o5, "v5_eff": e5,
            "v5_eff_2": e5_2, "v5_eff_3": e5_3, "note": spec[15]
        })
    v4_op = [x for x in card_audit if x["type"] not in ("curse", "special") and x["v4_eff"] > 1.35]
    v5_op = [x for x in card_audit if x["type"] not in ("curse", "special") and x["v5_eff"] > 1.35]
    v5_wk = [x for x in card_audit if x["type"] not in ("curse", "special") and x["v5_eff"] < 0.70]
    print("v0.4.0 常规超模卡(>1.35x):", len(v4_op), "张")
    print("v0.5.0 常规超模卡(>1.35x):", len(v5_op), "张 ->", [(x["name"], x["v5_eff"]) for x in v5_op])
    print("v0.5.0 常规废卡(<0.70x):", len(v5_wk), "张 ->", [(x["name"], x["v5_eff"]) for x in v5_wk])

    results = []
    # Act 1
    for eid in ["weasel", "paperman", "shutu"]:
        results.append(run_batch("初始牌组(Act1)", STARTER_DECK, eid, "v4", 38, 2, 3, 2, 2))
        results.append(run_batch("初始牌组(Act1)", STARTER_DECK, eid, "v5", 38, 1, 3, 2, 1))
    # Act 2 Random + 4 Archetypes
    results.append(run_batch("随机抓牌(Act2)", lambda r: make_random_draft_deck(2, r), "bride_puppet", "v5", 46, 2, 3, 3, 1))
    results.append(run_batch("随机抓牌(Act2)", lambda r: make_random_draft_deck(2, r), "huapi", "v5", 46, 2, 3, 3, 1))
    for arch_name, deck in [("器物流", EQUIP_ACT2), ("连击破绽", COMBO_ACT2), ("铁壁反震", ARMOR_ACT2), ("怨墨剧毒", POISON_ACT2)]:
        results.append(run_batch(f"{arch_name}(Act2)", deck, "bride_puppet", "v5", 46, 2, 3, 3, 1))
        results.append(run_batch(f"{arch_name}(Act2)", deck, "huapi", "v5", 46, 2, 3, 3, 1))
    results.append(run_batch("连击破绽(Act2)", COMBO_ACT2, "huapi", "v4", 46, 2, 3, 3, 2))

    # Act 3 Random + 4 Archetypes
    results.append(run_batch("随机抓牌(Act3)", lambda r: make_random_draft_deck(3, r), "bell_corpse", "v5", 56, 2, 4, 3, 1))
    results.append(run_batch("随机抓牌(Act3)", lambda r: make_random_draft_deck(3, r), "monk_boss", "v5", 56, 3, 4, 3, 1, ["jinzhong_yuyin"]))
    for arch_name, deck in [("器物流", EQUIP_ACT3), ("连击破绽", COMBO_ACT3), ("铁壁反震", ARMOR_ACT3), ("怨墨剧毒", POISON_ACT3)]:
        results.append(run_batch(f"{arch_name}(Act3)", deck, "bell_corpse", "v5", 56, 2, 4, 3, 1))
        results.append(run_batch(f"{arch_name}(Act3)", deck, "monk_boss", "v5", 56, 3, 4, 3, 1, ["jinzhong_yuyin"]))
        results.append(run_batch(f"{arch_name}(地宫)", deck, "boss_wenkui", "v5", 56, 3, 4, 3, 1, ["jinzhong_yuyin"]))
        results.append(run_batch(f"{arch_name}(地宫)", deck, "boss_jiuwei", "v5", 56, 3, 4, 3, 1, ["jinzhong_yuyin"]))
    results.append(run_batch("连击破绽(Act3)", COMBO_ACT3, "monk_boss", "v4", 56, 3, 4, 3, 2, ["jinzhong_yuyin"]))

    print("\n=== 蒙特卡洛跑批结果 (N=500) ===")
    for r in results:
        br_s = f" | 破招:{r['break_rate']}%" if r["break_rate"] >= 0 else ""
        print(f"[{r['version']}] {r['label']:14s} vs {r['enemy']:6s} | 胜:{r['win_rate']:5.1f}% | TTK:{r['avg_ttk']:4.2f} | 损:{r['avg_hp_loss']:5.2f}{br_s}")

    extreme_res = []
    print("\n=== 极端卡组压测 (N=300) ===")
    for name, deck, eid, ap, dr in [
        ("极简无限流(Boss)", EXTREME_INFINITE, "monk_boss", 2, 4),
        ("极简无限流(Act2)", EXTREME_INFINITE, "huapi", 2, 3),
        ("纯防御反伤流(Boss)", EXTREME_TURTLE, "monk_boss", 2, 4),
        ("纯防御反伤流(地宫)", EXTREME_TURTLE, "boss_jiuwei", 2, 4),
        ("燃血高爆发流(Boss)", EXTREME_GLASS, "monk_boss", 2, 4),
        ("燃血高爆发流(精英)", EXTREME_GLASS, "bell_corpse", 2, 4),
    ]:
        r4 = run_batch(name, deck, eid, "v4", 54, ap, dr, 3, 2, n=300)
        r5 = run_batch(name, deck, eid, "v5", 54, ap, dr, 3, 1, n=300)
        extreme_res.extend([r4, r5])
        print(f"  {name:16s} vs {r4['enemy']:5s} | v4: 胜{r4['win_rate']:5.1f}% TTK={r4['avg_ttk']:4.2f} 损{r4['avg_hp_loss']:4.1f} 峰值{r4['avg_max_cards_turn']:4.1f}牌 || v5: 胜{r5['win_rate']:5.1f}% TTK={r5['avg_ttk']:4.2f} 损{r5['avg_hp_loss']:4.1f} 峰值{r5['avg_max_cards_turn']:4.1f}牌")

    with open("artifacts/file_generation/ttl=63d/intermediate/sim_results.json", "w", encoding="utf-8") as f:
        json.dump({"cards": card_audit, "batches": results, "extremes": extreme_res}, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main()
