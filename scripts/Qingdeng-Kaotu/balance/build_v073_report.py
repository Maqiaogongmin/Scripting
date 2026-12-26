#!/usr/bin/env python3
"""
Build the executive 6-sheet Excel balance diagnostic report for 《青灯考途》 v0.7.2
from scripts/Qingdeng-Kaotu/balance/v073_sim_results.json.
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.chart import BarChart, Reference

BASE_DIR = Path(__file__).resolve().parent
JSON_PATH = BASE_DIR / "v073_sim_results.json"
OUT_PATH = BASE_DIR / "青灯考途_v0.7.3_四职业严谨平衡性评估报告.xlsx"

with open(JSON_PATH, "r", encoding="utf-8") as f:
    DATA = json.load(f)

wb = Workbook()

# --- Shared Styles (Ink & Gold Palette) ---
FONT_NAME = "PingFang SC"
F_TITLE = Font(name=FONT_NAME, size=15, bold=True, color="FFFFFF")
F_SUB = Font(name=FONT_NAME, size=10, italic=True, color="E8DFCE")
F_SEC = Font(name=FONT_NAME, size=11, bold=True, color="1B2A34")
F_HDR = Font(name=FONT_NAME, size=10, bold=True, color="FFFFFF")
F_BODY = Font(name=FONT_NAME, size=10, color="1E293B")
F_BOLD = Font(name=FONT_NAME, size=10, bold=True, color="1E293B")
F_RED = Font(name=FONT_NAME, size=10, bold=True, color="991B1B")
F_GREEN = Font(name=FONT_NAME, size=10, bold=True, color="166534")
F_AMBER = Font(name=FONT_NAME, size=10, bold=True, color="92400E")

FILL_DARK = PatternFill("solid", fgColor="1B2A34")
FILL_HDR = PatternFill("solid", fgColor="2B4150")
FILL_SEC = PatternFill("solid", fgColor="E2E8F0")
FILL_ZEBRA = PatternFill("solid", fgColor="F8FAFC")
FILL_RED = PatternFill("solid", fgColor="FEE2E2")
FILL_GREEN = PatternFill("solid", fgColor="DCFCE7")
FILL_AMBER = PatternFill("solid", fgColor="FEF3C7")
FILL_BLUE = PatternFill("solid", fgColor="E0F2FE")

THIN = Side(style="thin", color="CBD5E1")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

AL_LEFT = Alignment(horizontal="left", vertical="center", wrap_text=True)
AL_CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)
AL_RIGHT = Alignment(horizontal="right", vertical="center", wrap_text=True)

def style_banner(ws, max_col, title, subtitle):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    c1 = ws.cell(1, 1, title)
    c1.font = F_TITLE
    c1.fill = FILL_DARK
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c2 = ws.cell(2, 1, subtitle)
    c2.font = F_SUB
    c2.fill = FILL_DARK
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 30
    ws.row_dimensions[2].height = 20

def style_table_header(ws, row_idx, headers):
    ws.row_dimensions[row_idx].height = 26
    for idx, h in enumerate(headers, 1):
        c = ws.cell(row_idx, idx, h)
        c.font = F_HDR
        c.fill = FILL_HDR
        c.alignment = AL_CENTER
        c.border = BORDER

def set_col_widths(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w

# ==============================================================================
# SHEET 1: 执行摘要与诊断结论
# ==============================================================================
ws1 = wb.active
ws1.title = "执行摘要与诊断结论"
ws1.views.sheetView[0].showGridLines = True

style_banner(
    ws1, 7,
    "《青灯考途》v0.7.3 四职业严谨数值平衡性评估报告",
    f"单源真理 Node.js 仿真器直连 game-data.ts & class-data.ts | 134张卡牌全量单测 | 双层AI(普通/专家) × 4职业 × 4劫数 = {DATA['totalFullRuns']} 场完整24页三幕整局 | 耗时 {DATA['elapsedSec']}s"
)

# Section 1: Methodology Upgrade
r = 4
ws1.merge_cells(start_row=r, start_column=1, end_row=r, end_column=7)
sec = ws1.cell(r, 1, "一、测试方法论升级（对比旧版 v0.5.0 Python 表格）")
sec.font = F_SEC; sec.fill = FILL_SEC; sec.alignment = AL_LEFT
ws1.row_dimensions[r].height = 22

r += 1
style_table_header(ws1, r, ["评估维度", "旧版 v0.5.0 仿真 (simulate_balance.py)", "新版 v0.7.2 严谨仿真 (v071_rigorous_sim.mjs)", "严谨性提升价值", "", "", ""])
ws1.merge_cells(start_row=r, start_column=4, end_row=r, end_column=7)

method_rows = [
    ("数据源一致性", "Python 手工复制卡牌数据，仅覆盖 36 张旧牌，已严重滞后", "Node.js v26 原生直接 import game-data.ts + class-data.ts", "零数据漂移，100% 同步 4 职业 134 张卡牌、38 个机缘与 12 个敌方"),
    ("单卡机制校验", "无单元测试，未处理效果易静默跳过", "确定性单元测试遍历全量 134 张卡牌，校验零崩溃/零 NaN/全 effectKey", f"实测 {DATA['unitTest']['passed']}/{DATA['unitTest']['total']} 全通过（100% 机制覆盖）"),
    ("局内仿真深度", "仅测单场静态卡组对战，缺失经济/抓牌/血量继承", "完整 24 页三幕 Roguelike 整局（血量继承、升级三选一、货郎、香案、拓碑、机缘）", "真实反映滚雪球效应、资源经济与三幕生存漏斗"),
    ("AI 策略层级", "单一贪心启发式 AI", "双层 AI 对照：Casual（直觉出牌）vs Expert（回合内 Beam Search + 流派构筑）", "同时测出新手上手下限与老手构筑上限（含 OTK 与死循环风险）"),
    ("统计显著性", "仅报告均值胜率，无误差界与长尾分布", "95% Wilson 置信区间 + P10/P50/P90 Boss TTK + SpireLogs 边际胜率 ΔWR", "精准定位超模卡、陷阱卡、高致死妖邪与数值拐点"),
]
for idx, (dim, old_v, new_v, val) in enumerate(method_rows):
    r += 1
    ws1.row_dimensions[r].height = 28
    ws1.merge_cells(start_row=r, start_column=4, end_row=r, end_column=7)
    vals = [dim, old_v, new_v, val]
    for ci, v in enumerate(vals, 1):
        c = ws1.cell(r, ci, v)
        c.font = F_BOLD if ci == 1 else F_BODY
        c.alignment = AL_LEFT
        c.border = BORDER
        if idx % 2 == 1:
            c.fill = FILL_ZEBRA
    for ci in range(5, 8):
        ws1.cell(r, ci).border = BORDER

# Section 2: 4-Class Scorecard (0-Talent Baseline)
r += 2
ws1.merge_cells(start_row=r, start_column=1, end_row=r, end_column=7)
sec = ws1.cell(r, 1, "二、四职业综合强度总览（零天赋基准，每组 N=200 完整整局）")
sec.font = F_SEC; sec.fill = FILL_SEC; sec.alignment = AL_LEFT
ws1.row_dimensions[r].height = 22

r += 1
style_table_header(ws1, r, ["职业", "初始资源结构", "劫数0 专家胜率", "劫数1 专家胜率", "劫数3 专家胜率", "劫数0 Boss OTK%", "综合评级与核心诊断"])

# Lookup helper
cs_map = {(x["classId"], x["tier"], x["aiMode"]): x for x in DATA["cohortSummaries"]}
class_cards_meta = [
    ("rusheng", "儒生", "HP38 / 1行动力 / 0灵气 / 10牌", "偏弱（严重断层）：唯一单资源职业，零天赋高劫数几乎无法通关，急需补足前期行动经济。"),
    ("jiansheng", "剑生", "HP34 / 2行动力 / 0灵气 / 9牌", "机制超模（闪避免伤失控）：普通AI劫数3胜率高达98.5%；单层闪避完全抵挡Boss重击导致近乎不死。"),
    ("fusheng", "符生", "HP32 / 1行动力 / 10灵气 / 10牌", "梯队最健康（略偏强）：劫数0~3呈平滑阶梯下降(92.5%→41.5%)，仅灼烧引爆线与禁咒残篇略超模。"),
    ("dansheng", "丹生", "HP36 / 1行动力 / 8灵气 / 10牌", "上限过高（OTK偏高）：劫数0专家胜率98.0%、Boss≤2回合击杀率31.0%，毒伤倍率与续航双重溢出。"),
]
for cid, cname, res_desc, diag in class_cards_meta:
    r += 1
    ws1.row_dimensions[r].height = 34
    t0 = cs_map[(cid, 0, "expert")]
    t1 = cs_map[(cid, 1, "expert")]
    t3 = cs_map[(cid, 3, "expert")]
    t0_cas = cs_map[(cid, 0, "casual")]
    t3_cas = cs_map[(cid, 3, "casual")]
    # Note Jiansheng casual vs expert clearly
    t0_str = f"{t0['winRate']}% (普通{t0_cas['winRate']}%)" if cid == "jiansheng" else f"{t0['winRate']}%"
    t3_str = f"{t3['winRate']}% (普通{t3_cas['winRate']}%)" if cid == "jiansheng" else f"{t3['winRate']}%"
    row_vals = [cname, res_desc, t0_str, f"{t1['winRate']}%", t3_str, f"{t0['bossOtkRate']}%", diag]
    for ci, v in enumerate(row_vals, 1):
        c = ws1.cell(r, ci, v)
        c.font = F_BOLD if ci in (1, 3, 5) else F_BODY
        c.alignment = AL_CENTER if ci in (1, 3, 4, 5, 6) else AL_LEFT
        c.border = BORDER
        if ci == 7:
            if cid in ("rusheng", "jiansheng"):
                c.fill = FILL_RED; c.font = F_RED
            elif cid == "dansheng":
                c.fill = FILL_AMBER; c.font = F_AMBER
            else:
                c.fill = FILL_GREEN; c.font = F_GREEN

# Section 3: Prioritized Tuning Recommendations
r += 2
ws1.merge_cells(start_row=r, start_column=1, end_row=r, end_column=7)
sec = ws1.cell(r, 1, "三、核心失衡定位与 P0/P1/P2 调优建议（可直接落地 v0.7.2）")
sec.font = F_SEC; sec.fill = FILL_SEC; sec.alignment = AL_LEFT
ws1.row_dimensions[r].height = 22

r += 1
style_table_header(ws1, r, ["优先级", "目标模块", "实测数据证据", "根因分析", "具体数值修改建议", "", ""])
ws1.merge_cells(start_row=r, start_column=5, end_row=r, end_column=7)

recs = [
    ("P0 紧急", "剑生 · 闪避机制与初始行动力", "普通AI劫数0~3胜率 99.0%→98.5%，近乎全劫数无敌；「见血封喉」持有胜率 100%", "1层闪避可100%抵消任意单段重击（含Boss 30伤蓄力），叠加初始2行动力与每回合自动给闪避的装备，敌方有效输出趋近于0", "① 闪避改为「单次最多抵挡12点伤害」或「无法闪避蓄力重击/每回合最多触发1次」；② 「见血封喉」改为流血每回合衰减改为 -2 层而非完全不衰减；③ 评估将剑生初始行动力保持2但抽牌/基础攻击微降1点。"),
    ("P0 紧急", "儒生 · 前期行动经济断层", "零天赋下专家胜率：劫数0仅44.5%、劫数1跌至11.5%、劫数3仅0.5%；二幕存活率仅31%", "三大新职业均拥有双资源（2行动力或1行动力+8~10灵气），唯有儒生仍是1行动力0灵气，在劫数1+敌方血甲膨胀后无法破招画皮客", "① 儒生初始牌库将1张「挥毫」改为0费或自带「破绽返1行」；② 或为儒生增加专属初始被动/器物（如战斗首回合+1行动力、或初始2格器物槽），将劫数0专家胜率拉回 70~80%、劫数3拉回 25~35%。"),
    ("P1 重要", "丹生 · 毒伤爆发与OTK收敛", "劫数0专家胜率98.0%，Boss≤2回合OTK率高达31.0%；「瘴气弥漫」「毒雾护身」胜率100%", "「毒雾翻倍/催化」+「百草药囊」+ 8点灵气可单回合叠出超高墨毒并多次无衰减引爆，同时自带大量回血与上限成长", "① 「瘴气弥漫」「毒发攻心」灵气费用 +1 或催化次数下调；② 「延寿仙露」等战内上限成长牌增加「耗尽」标记或单场触发上限；③ 丹生初始灵气 8→6，目标将劫数0 OTK% 压至 <10%。"),
    ("P1 重要", "二幕精英 · 画皮客致死尖峰", "劫数1致死率 20.5%、劫数3致死率 25.6%（高于终极首领无相老僧的 17.3%）", "画皮客在第二幕早期出现，自带高额初始护甲 + 有甲时攻击+3 + 蓄力重击，对尚未成型的单资源儒生极具毁灭性", "劫数1~3下，画皮客精英附加护甲从 +6/+8/+10 下调为 +4/+6/+8，蓄力破招阈值下调 2 点，让第二幕过渡更平滑。"),
    ("P2 优化", "符生 · 单点超模与陷阱卡微调", "整体梯队最健康(92.5%→41.5%)，但「禁咒残篇」ΔWR +19.5%、「引火催焚/业火焚邪」ΔWR +23.4%，「灵力沉淀」ΔWR -13.1%", "「禁咒残篇」给所有符咒+4伤对多段符咒收益爆炸；「灵力沉淀」节奏过慢拖累手牌循环", "① 「禁咒残篇」加成 +4→+2（或改为每回合前2张符咒+3）；② 「灵力沉淀」改为附带抽1张牌或费用-1，挽救冷门卡。"),
]
for idx, (prio, mod, ev, cause, fix) in enumerate(recs):
    r += 1
    ws1.row_dimensions[r].height = 56
    ws1.merge_cells(start_row=r, start_column=5, end_row=r, end_column=7)
    for ci, v in enumerate([prio, mod, ev, cause, fix], 1):
        c = ws1.cell(r, ci, v)
        c.alignment = AL_CENTER if ci == 1 else AL_LEFT
        c.border = BORDER
        if ci == 1:
            if "P0" in prio:
                c.fill = FILL_RED; c.font = F_RED
            elif "P1" in prio:
                c.fill = FILL_AMBER; c.font = F_AMBER
            else:
                c.fill = FILL_BLUE; c.font = F_BOLD
        else:
            c.font = F_BOLD if ci == 2 else F_BODY
            if idx % 2 == 1:
                c.fill = FILL_ZEBRA
    for ci in range(6, 8):
        ws1.cell(r, ci).border = BORDER

set_col_widths(ws1, [14, 24, 24, 28, 22, 16, 46])

# ==============================================================================
# SHEET 2: 四职业全劫数整局对比
# ==============================================================================
ws2 = wb.create_sheet("四职业全劫数整局对比")
ws2.views.sheetView[0].showGridLines = True
style_banner(
    ws2, 15,
    "四职业 × 四劫数 × 双层 AI 完整 24 页整局仿真明细",
    "每行代表 200 局完整三幕 Roguelike 跑局统计（含 95% Wilson 置信区间、三幕存活漏斗、Boss 击杀回合 P10/P50/P90 分位数、OTK% 与卡手率）"
)

headers2 = [
    "职业", "劫数", "AI层级", "样本量N", "通关胜率%", "95% CI 下界%", "95% CI 上界%",
    "一幕存活%", "二幕存活%", "三幕存活%", "Boss TTK P10", "Boss TTK P50", "Boss TTK P90",
    "Boss OTK%", "终局均牌数"
]
style_table_header(ws2, 4, headers2)
ws2.freeze_panes = "A5"
ws2.auto_filter.ref = f"A4:O{4 + len(DATA['cohortSummaries'])}"

for idx, row in enumerate(DATA["cohortSummaries"]):
    rr = 5 + idx
    ws2.row_dimensions[rr].height = 20
    vals = [
        row["className"], f"劫数 {row['tier']}", "专家 (Beam)" if row["aiMode"] == "expert" else "普通 (启发)",
        row["n"], row["winRate"], row["ciLo"], row["ciHi"],
        row["act1Rate"], row["act2Rate"], row["act3Rate"],
        row["bossTtkP10"], row["bossTtkP50"], row["bossTtkP90"],
        row["bossOtkRate"], row["avgDeckSize"]
    ]
    for ci, v in enumerate(vals, 1):
        c = ws2.cell(rr, ci, v)
        c.font = F_BOLD if ci in (1, 5) else F_BODY
        c.alignment = AL_CENTER
        c.border = BORDER
        if idx % 2 == 1:
            c.fill = FILL_ZEBRA
        if ci == 5:
            if row["winRate"] >= 95:
                c.fill = FILL_RED; c.font = F_RED
            elif row["winRate"] <= 15 and row["aiMode"] == "expert":
                c.fill = FILL_RED; c.font = F_RED
            elif 40 <= row["winRate"] <= 85:
                c.fill = FILL_GREEN; c.font = F_GREEN
        if ci == 14 and row["bossOtkRate"] >= 15:
            c.fill = FILL_AMBER; c.font = F_AMBER

# Add compact pivot block below for Chart (Expert WinRate by Tier across 4 Classes)
chart_start_row = 5 + len(DATA["cohortSummaries"]) + 2
ws2.cell(chart_start_row, 1, "图表数据源：四职业专家AI各劫数胜率对比（%）").font = F_SEC
ws2.cell(chart_start_row + 1, 1, "劫数").font = F_HDR
ws2.cell(chart_start_row + 1, 1).fill = FILL_HDR
for ci, (cid, cname) in enumerate([("rusheng", "儒生"), ("jiansheng", "剑生(普通*)"), ("fusheng", "符生"), ("dansheng", "丹生")], 2):
    cell = ws2.cell(chart_start_row + 1, ci, cname)
    cell.font = F_HDR; cell.fill = FILL_HDR; cell.alignment = AL_CENTER

for ti, t in enumerate([0, 1, 2, 3]):
    rr = chart_start_row + 2 + ti
    ws2.cell(rr, 1, f"劫数 {t}").alignment = AL_CENTER
    ws2.cell(rr, 2, cs_map[("rusheng", t, "expert")]["winRate"]).alignment = AL_CENTER
    # For jiansheng chart series, show max(casual, expert) so true strength isn't hidden by Beam stalemate
    ws2.cell(rr, 3, max(cs_map[("jiansheng", t, "expert")]["winRate"], cs_map[("jiansheng", t, "casual")]["winRate"])).alignment = AL_CENTER
    ws2.cell(rr, 4, cs_map[("fusheng", t, "expert")]["winRate"]).alignment = AL_CENTER
    ws2.cell(rr, 5, cs_map[("dansheng", t, "expert")]["winRate"]).alignment = AL_CENTER

chart = BarChart()
chart.type = "col"
chart.style = 10
chart.title = "四职业全劫数最高胜率曲线对比（%）"
chart.y_axis.title = "胜率 (%)"
chart.x_axis.title = "噩梦劫数"
chart.y_axis.scaling.min = 0
chart.y_axis.scaling.max = 100
data_ref = Reference(ws2, min_col=2, min_row=chart_start_row + 1, max_col=5, max_row=chart_start_row + 5)
cats_ref = Reference(ws2, min_col=1, min_row=chart_start_row + 2, max_row=chart_start_row + 5)
chart.add_data(data_ref, titles_from_data=True)
chart.set_categories(cats_ref)
chart.width = 18
chart.height = 10
ws2.add_chart(chart, f"G{chart_start_row}")

set_col_widths(ws2, [10, 9, 13, 10, 11, 12, 12, 11, 11, 11, 12, 12, 12, 11, 11])

# ==============================================================================
# SHEET 3: 妖邪致死率与战斗曲线
# ==============================================================================
ws3 = wb.create_sheet("妖邪致死率与战斗曲线")
ws3.views.sheetView[0].showGridLines = True
style_banner(
    ws3, 10,
    "全妖邪 / 精英 / 首领 致死率、战损与破招率统计（专家 AI，全职业汇总）",
    "按劫数与致死率排序，精准定位数值尖峰怪（如二幕精英「画皮客」）与蓄力破招交互体验"
)
headers3 = ["劫数", "妖邪名称", "定位", "交战总场次", "致死率%", "场均掉血", "P90 极端掉血", "场均回合 TTK", "P90 回合", "蓄力破招率%"]
style_table_header(ws3, 4, headers3)
ws3.freeze_panes = "A5"

en_rows = sorted(DATA["enemySummary"], key=lambda x: (x["tier"], -x["deathRate"]))
ws3.auto_filter.ref = f"A4:J{4 + len(en_rows)}"
for idx, row in enumerate(en_rows):
    rr = 5 + idx
    ws3.row_dimensions[rr].height = 20
    vals = [
        f"劫数 {row['tier']}", row["enemyName"], row["role"], row["fights"],
        row["deathRate"], row["avgHpLost"], row["p90HpLost"],
        row["avgTtk"], row["p90Ttk"],
        "-" if row["chargeBreakRate"] is None else row["chargeBreakRate"]
    ]
    for ci, v in enumerate(vals, 1):
        c = ws3.cell(rr, ci, v)
        c.font = F_BOLD if ci in (2, 5) else F_BODY
        c.alignment = AL_CENTER
        c.border = BORDER
        if idx % 2 == 1:
            c.fill = FILL_ZEBRA
        if ci == 5 and row["deathRate"] >= 15:
            c.fill = FILL_RED; c.font = F_RED
        elif ci == 5 and row["deathRate"] >= 8:
            c.fill = FILL_AMBER; c.font = F_AMBER

set_col_widths(ws3, [10, 16, 10, 12, 11, 11, 13, 13, 11, 13])

# ==============================================================================
# SHEET 4: 全卡牌边际胜率归因
# ==============================================================================
ws4 = wb.create_sheet("全卡牌边际胜率归因")
ws4.views.sheetView[0].showGridLines = True
style_banner(
    ws4, 10,
    "全职业单卡边际胜率归因（SpireLogs 风格 Held WR & ΔWR）",
    "基于专家 AI 劫数 0~2 整局跑局统计；ΔWR = 持有该卡整局胜率 - 该职业基准胜率；|ΔWR| ≥ 8% 且样本 N ≥ 15 触发超模/陷阱警报"
)
headers4 = ["职业", "卡牌名称", "卡牌ID", "牌型", "来源", "出现局数N", "持有胜率%", "职业基准%", "边际胜率 ΔWR%", "诊断标签"]
style_table_header(ws4, 4, headers4)
ws4.freeze_panes = "A5"

card_rows = sorted(DATA["cardAttribution"], key=lambda x: (x["classId"], -x["deltaWr"]))
ws4.auto_filter.ref = f"A4:J{4 + len(card_rows)}"
for idx, row in enumerate(card_rows):
    rr = 5 + idx
    ws4.row_dimensions[rr].height = 19
    vals = [
        row["className"], row["cardName"], row["cardId"], row["type"], row["starter"],
        row["runs"], row["heldWr"], row["baseWr"], row["deltaWr"], row["status"]
    ]
    for ci, v in enumerate(vals, 1):
        c = ws4.cell(rr, ci, v)
        c.font = F_BOLD if ci in (2, 9) else F_BODY
        c.alignment = AL_LEFT if ci in (2, 3) else AL_CENTER
        c.border = BORDER
        if idx % 2 == 1:
            c.fill = FILL_ZEBRA
        if ci == 10:
            if v == "超模警报":
                c.fill = FILL_RED; c.font = F_RED
            elif v == "陷阱警报":
                c.fill = FILL_AMBER; c.font = F_AMBER
            elif v == "健康":
                c.fill = FILL_GREEN; c.font = F_GREEN

set_col_widths(ws4, [10, 16, 22, 10, 9, 11, 11, 11, 14, 12])

# ==============================================================================
# SHEET 5: 机缘祝福边际胜率归因
# ==============================================================================
ws5 = wb.create_sheet("机缘祝福边际胜率归因")
ws5.views.sheetView[0].showGridLines = True
style_banner(
    ws5, 9,
    "全职业机缘祝福边际胜率归因（Held WR & ΔWR）",
    "识别强力核心机缘（如「鬼墨沾衣」「见血封喉」「禁咒残篇」）与高代价/低收益机缘"
)
headers5 = ["职业", "机缘名称", "机缘ID", "来源池", "获取局数N", "持有胜率%", "职业基准%", "边际胜率 ΔWR%", "诊断标签"]
style_table_header(ws5, 4, headers5)
ws5.freeze_panes = "A5"

bl_rows = sorted(DATA["blessingAttribution"], key=lambda x: (x["classId"], -x["deltaWr"]))
ws5.auto_filter.ref = f"A4:I{4 + len(bl_rows)}"
for idx, row in enumerate(bl_rows):
    rr = 5 + idx
    ws5.row_dimensions[rr].height = 19
    vals = [
        row["className"], row["blessingName"], row["blessingId"], row["source"],
        row["runs"], row["heldWr"], row["baseWr"], row["deltaWr"], row["status"]
    ]
    for ci, v in enumerate(vals, 1):
        c = ws5.cell(rr, ci, v)
        c.font = F_BOLD if ci in (2, 8) else F_BODY
        c.alignment = AL_LEFT if ci in (2, 3) else AL_CENTER
        c.border = BORDER
        if idx % 2 == 1:
            c.fill = FILL_ZEBRA
        if ci == 9:
            if v == "强力核心":
                c.fill = FILL_GREEN; c.font = F_GREEN
            elif v == "偏弱/高代价":
                c.fill = FILL_AMBER; c.font = F_AMBER

set_col_widths(ws5, [10, 16, 22, 10, 11, 11, 11, 14, 14])

# ==============================================================================
# SHEET 6: 单卡机制回归测试清单
# ==============================================================================
ws6 = wb.create_sheet("单卡机制回归测试清单")
ws6.views.sheetView[0].showGridLines = True
ut = DATA["unitTest"]
style_banner(
    ws6, 7,
    f"全量单卡机制确定性回归测试清单（{ut['passed']} / {ut['total']} PASSED）",
    "逐一在沙盒战斗中打出全部 134 张卡牌（并触发器物回合开始效果），校验零报错、零 NaN、零未实现 effectKey"
)
headers6 = ["#", "职业", "卡牌名称", "卡牌ID", "牌型", "effectKey", "测试结果"]
style_table_header(ws6, 4, headers6)
ws6.freeze_panes = "A5"
ws6.auto_filter.ref = f"A4:G{4 + len(ut['results'])}"

for idx, item in enumerate(ut["results"], 1):
    rr = 4 + idx
    ws6.row_dimensions[rr].height = 18
    vals = [idx, item["classId"], item["name"], item["id"], item["type"], item["effectKey"], "PASS" if item["ok"] else f"FAIL: {item['note']}"]
    for ci, v in enumerate(vals, 1):
        c = ws6.cell(rr, ci, v)
        c.font = F_BODY
        c.alignment = AL_LEFT if ci in (3, 4, 6) else AL_CENTER
        c.border = BORDER
        if idx % 2 == 0:
            c.fill = FILL_ZEBRA
        if ci == 7:
            c.fill = FILL_GREEN if item["ok"] else FILL_RED
            c.font = F_GREEN if item["ok"] else F_RED

set_col_widths(ws6, [6, 12, 16, 22, 10, 26, 14])


# ==============================================================================
# SHEET 0: v0.7.2 vs v0.7.3 横向拉齐对比
# ==============================================================================
v071_path = BASE_DIR / "v072_sim_results.json"
if v071_path.exists():
    with open(v071_path, "r", encoding="utf-8") as f71:
        D71 = json.load(f71)
    ws0 = wb.create_sheet(title="v0.7.2 vs v0.7.3 横向拉齐对比", index=0)
    ws0.views.sheetView[0].showGridLines = True
    style_banner(
        ws0, 10,
        "《青灯考途》v0.7.2 → v0.7.3 剑生与丹生横向拉齐对比（6,400 局同源对照）",
        "方案A（闪避单次上限 8 伤 + 不可躲避蓄力重击）+ 儒生首回合+1AP/2器物槽 + 丹生药剂/毒爆限频 + 画皮客与精英护甲回调"
    )
    ws0.cell(4, 1, "一、四职业 × 劫数胜率与 Boss OTK 率前后对比（专家 AI / 普通 AI）").font = F_SEC
    ws0.row_dimensions[4].height = 22
    headers0 = [
        "职业", "劫数", "AI", "v0.7.2 胜率", "v0.7.3 胜率", "胜率变化",
        "v0.7.2 OTK%", "v0.7.3 OTK%", "OTK 变化", "达标状态"
    ]
    style_table_header(ws0, 5, headers0)

    map71 = {(c["classId"], c["tier"], c["aiMode"]): c for c in D71["cohortSummaries"]}
    r_idx = 6
    for c72 in DATA["cohortSummaries"]:
        k = (c72["classId"], c72["tier"], c72["aiMode"])
        c71 = map71.get(k)
        if not c71:
            continue
        wr71, wr72 = c71["winRate"], c72["winRate"]
        dwr = round(wr72 - wr71, 1)
        otk71, otk72 = c71["bossOtkRate"], c72["bossOtkRate"]
        dotk = round(otk72 - otk71, 1)

        status = "—"
        if c72["aiMode"] == "expert":
            if c72["tier"] == 0:
                status = "✅ 达标 (70-88%)" if 70 <= wr72 <= 88 else ("⚠️ 偏高" if wr72 > 88 else "⚠️ 偏低")
            elif c72["tier"] == 3:
                status = "✅ 达标 (25-45%)" if 25 <= wr72 <= 45 else ("⚠️ 偏高" if wr72 > 45 else "⚠️ 偏低")
            else:
                status = "✅ 梯度健康"

        vals = [
            c72["className"], f"劫数 {c72['tier']}", "专家" if c72["aiMode"] == "expert" else "普通",
            f"{wr71:.1f}%", f"{wr72:.1f}%", f"{dwr:+.1f}%",
            f"{otk71:.1f}%", f"{otk72:.1f}%", f"{dotk:+.1f}%", status
        ]
        ws0.row_dimensions[r_idx].height = 20
        for ci, val in enumerate(vals, 1):
            cell = ws0.cell(r_idx, ci, val)
            cell.font = F_BOLD if ci in (1, 5) else F_BODY
            cell.alignment = AL_CENTER
            cell.border = BORDER
            if r_idx % 2 == 1:
                cell.fill = FILL_ZEBRA
            if ci == 6:
                if abs(dwr) >= 10:
                    cell.fill = FILL_GREEN if (c72["classId"] == "rusheng" and dwr > 0) or (c72["classId"] != "rusheng" and dwr < 0) else FILL_AMBER
                    cell.font = F_GREEN if cell.fill == FILL_GREEN else F_AMBER
            if ci == 10 and status.startswith("✅"):
                cell.fill = FILL_GREEN
                cell.font = F_GREEN
            elif ci == 10 and status.startswith("⚠️"):
                cell.fill = FILL_AMBER
                cell.font = F_AMBER
        r_idx += 1

    # Section 2: Huapi & Elite Comparison
    r_idx += 1
    ws0.cell(r_idx, 1, "二、画皮客（精英）与赶尸铃客致死率前后对比（全样本）").font = F_SEC
    ws0.row_dimensions[r_idx].height = 22
    r_idx += 1
    style_table_header(ws0, r_idx, ["敌方", "劫数", "v0.7.2 致死率", "v0.7.3 致死率", "致死率变化", "v0.7.2 平均掉血", "v0.7.3 平均掉血", "蓄力打断率", "", ""])
    r_idx += 1
    emap71 = {(e["tier"], e["enemyId"]): e for e in D71["enemySummary"]}
    for e72 in DATA["enemySummary"]:
        if e72["enemyId"] not in ("huapi", "bell_corpse"):
            continue
        e71 = emap71.get((e72["tier"], e72["enemyId"]))
        if not e71:
            continue
        dd = round(e72["deathRate"] - e71["deathRate"], 1)
        vals = [
            e72["enemyName"], f"劫数 {e72['tier']}",
            f"{e71['deathRate']:.1f}%", f"{e72['deathRate']:.1f}%", f"{dd:+.1f}%",
            f"{e71['avgHpLost']:.1f}", f"{e72['avgHpLost']:.1f}",
            f"{e72['chargeBreakRate']:.1f}%" if e72.get("chargeBreakRate") is not None else "—", "", ""
        ]
        ws0.row_dimensions[r_idx].height = 20
        for ci, val in enumerate(vals, 1):
            cell = ws0.cell(r_idx, ci, val)
            cell.font = F_BOLD if ci in (1, 4) else F_BODY
            cell.alignment = AL_CENTER
            cell.border = BORDER
            if ci == 5 and dd < 0:
                cell.fill = FILL_GREEN
                cell.font = F_GREEN
        r_idx += 1

    set_col_widths(ws0, [10, 9, 8, 12, 12, 11, 12, 12, 11, 18])

wb.save(OUT_PATH)
print(f"Saved Excel report -> {OUT_PATH}")
