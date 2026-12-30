#!/usr/bin/env python3
"""
《青灯考途》ElevenLabs Sound Effects 批量音效生成与打包脚本（零第三方依赖）

用法：
  1. 在 tools/ELEVENLABS_API_KEY.env 中写入 ELEVENLABS_API_KEY=你的密钥（或单行密钥）
  2. 一键生成新机制音效并合并打包进 sfx.ts（保留原有 15 个音效）：
       python3 tools/generate_sfx.py
  3. 仅重做指定音效：
       python3 tools/generate_sfx.py --only sfx_fire,sfx_ice --force
"""

import argparse
import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS_DIR = ROOT / "tools"
BGM_SFX_DIR = ROOT.parent.parent / "BGM" / "打击和出牌音效"
SFX_TS_PATH = ROOT.parents[1] / "src" / ROOT.name / "sfx.ts"

API_URL = "https://api.elevenlabs.io/v1/sound-generation"

NEW_SFX_SPECS = [
    {
        "key": "sfx_mana",
        "filename": "sfx_mana_recharge.mp3",
        "duration": 0.9,
        "prompt": "Clean mystical Chinese jade bell and crystalline water droplet chime ascending, magical spirit energy mana recharge game SFX, crisp, short, no music",
    },
    {
        "key": "sfx_dodge",
        "filename": "sfx_dodge_whoosh.mp3",
        "duration": 0.6,
        "prompt": "Swift martial arts silk robe whoosh and agile air dash dodge sound effect, crisp wind swish, short video game SFX, no music",
    },
    {
        "key": "sfx_bleed",
        "filename": "sfx_bleed_slash.mp3",
        "duration": 0.7,
        "prompt": "Sharp thin dagger blade slice with quick wet laceration cut impact, dark martial arts bleed status game SFX, crisp and short, no music",
    },
    {
        "key": "sfx_fire",
        "filename": "sfx_fire_burst.mp3",
        "duration": 1.0,
        "prompt": "Sudden magical flame burst ignition with crackling embers whoosh, Chinese talisman fire spell impact game SFX, punchy and clean, no music",
    },
    {
        "key": "sfx_ice",
        "filename": "sfx_ice_frost.mp3",
        "duration": 0.9,
        "prompt": "Magical frost crystallizing rapidly with sharp icy glass crackle and chilly shimmer, ice spell freeze game SFX, crisp, no music",
    },
    {
        "key": "sfx_thunder",
        "filename": "sfx_thunder_bolt.mp3",
        "duration": 1.1,
        "prompt": "Sharp close-range lightning strike thunderbolt crack with deep electric snap, powerful Taoist thunder spell game SFX, punchy, no music",
    },
    {
        "key": "sfx_potion",
        "filename": "sfx_potion_vial.mp3",
        "duration": 0.8,
        "prompt": "Small ceramic and glass potion vial shattering crisply with liquid splash, alchemy throwable flask game SFX, short and clear, no music",
    },
    {
        "key": "sfx_brew",
        "filename": "sfx_brew_cauldron.mp3",
        "duration": 1.2,
        "prompt": "Short bubbling alchemy cauldron elixir simmer finishing with a resonant warm ancient bronze vessel chime, crafting complete game SFX, no music",
    },
    {
        "key": "sfx_poison",
        "filename": "sfx_poison_acid.mp3",
        "duration": 0.9,
        "prompt": "Corrosive toxic poison liquid sizzling and bubbling hiss, dark alchemy venom status game SFX, sharp and eerie, no music",
    },
    {
        "key": "sfx_heal",
        "filename": "sfx_heal_guqin.mp3",
        "duration": 1.1,
        "prompt": "Warm gentle Chinese guqin harmonic pluck with soft soothing mystical shimmer, restorative healing elixir game SFX, peaceful and crisp, no music",
    },
    {
        "key": "sfx_coin",
        "filename": "sfx_coin_jingle.mp3",
        "duration": 0.8,
        "prompt": "Handful of ancient Chinese bronze copper coins clinking and jingling crisply into a pouch, treasure reward game SFX, short, no music",
    },
    {
        "key": "sfx_c2_knock_code",
        "filename": "sfx_c2_knock_code.mp3",
        "duration": 2.2,
        "prompt": "Two gentle hesitant knocks on hollow antique dark wood, a brief silent pause, then one single soft knock, eerie intimate midnight signal, dry room acoustics, no music",
    },
    {
        "key": "sfx_c2_shears_cut",
        "filename": "sfx_c2_shears_cut.mp3",
        "duration": 0.8,
        "prompt": "Sharp heavy antique brass tailor shears snapping shut cleanly cutting taut silk thread and thick paper, crisp metallic snip game SFX, no music",
    },
    {
        "key": "sfx_c2_thread_snap",
        "filename": "sfx_c2_thread_snap.mp3",
        "duration": 0.9,
        "prompt": "Taut crimson silk string pulling tight with sinister tension then snapping crisply with a sharp twang, dark eerie game SFX, no music",
    },
    {
        "key": "sfx_c2_abacus_clack",
        "filename": "sfx_c2_abacus_clack.mp3",
        "duration": 1.1,
        "prompt": "Rapid sharp clicking and clattering of wooden and bone Chinese abacus beads sliding briskly then scattering, eerie merchant game SFX, no music",
    },
    {
        "key": "sfx_c2_opera_gong",
        "filename": "sfx_c2_opera_gong.mp3",
        "duration": 1.6,
        "prompt": "Deep ominous traditional Chinese Peking opera bronze gong strike with eerie metallic resonance and slight haunted dissonance, dramatic game SFX, no music",
    },
    {
        "key": "sfx_c2_paper_tear",
        "filename": "sfx_c2_paper_tear.mp3",
        "duration": 1.3,
        "prompt": "Slow chilling ripping sound of thick damp traditional xuan paper tearing lengthwise, eerie dark horror game SFX, crisp close-mic, no music",
    },
    {
        "key": "sfx_c2_wine_pour",
        "filename": "sfx_c2_wine_pour.mp3",
        "duration": 1.2,
        "prompt": "Warm viscous rice wine pouring softly into a delicate antique porcelain cup with faint eerie resonance, quiet close-mic SFX, no music",
    },
    {
        "key": "sfx_c2_mirror_crack",
        "filename": "sfx_c2_mirror_crack.mp3",
        "duration": 1.0,
        "prompt": "Sharp brittle antique bronze-backed mirror cracking and shattering with eerie crystalline chime, dark supernatural game SFX, no music",
    },
    {
        "key": "sfx_c2_needle_stitch",
        "filename": "sfx_c2_needle_stitch.mp3",
        "duration": 1.4,
        "prompt": "Eerie quiet close-up sound of a sharp sewing needle piercing taut parchment followed by a long slow silk thread pulling through silently, dark horror SFX, no music",
    },
    {
        "key": "sfx_c2_water_ripple",
        "filename": "sfx_c2_water_ripple.mp3",
        "duration": 1.5,
        "prompt": "Quiet cold stone well water splashing softly as a small silver metal hairpin is dipped and washed, hollow underground echo, eerie calm SFX, no music",
    },
    {
        "key": "sfx_c2_wooden_mallet",
        "filename": "sfx_c2_wooden_mallet.mp3",
        "duration": 2.0,
        "prompt": "Three dull rhythmic taps of a small wooden mallet hammering a wooden peg into hollow wood inside a quiet room, slightly muffled through a paper window, uncanny folk horror SFX, no music",
    },
    {
        "key": "sfx_c2_charcoal_sketch",
        "filename": "sfx_c2_charcoal_sketch.mp3",
        "duration": 1.4,
        "prompt": "Fast furtive scratching of a dry charcoal stick rapidly sketching on coarse xuan paper behind a wooden screen, eerie close-mic SFX, no music",
    },
    {
        "key": "sfx_c2_cauldron_bubble",
        "filename": "sfx_c2_cauldron_bubble.mp3",
        "duration": 2.2,
        "prompt": "Thick viscous glue-like liquid bubbling slowly and heavily inside a bronze cauldron over low fire with faint eerie hiss, dark alchemy SFX, no music",
    },
    {
        "key": "sfx_c2_doors_open",
        "filename": "sfx_c2_doors_open.mp3",
        "duration": 1.8,
        "prompt": "Multiple heavy antique wooden mansion doors simultaneously unlatching and creaking open in a cavernous dark estate, dramatic release SFX, no music",
    },
    {
        "key": "sfx_c2_end1_rolling_pin",
        "filename": "sfx_c2_end1_rolling_pin.mp3",
        "duration": 3.2,
        "prompt": "Warm rhythmic wooden rolling pin rolling dough on a rustic wooden kitchen board in a quiet night room, alternating heavy then light then heavy beats, poignant intimate foley, no music",
    },
    {
        "key": "sfx_c2_end2_hearth_fire",
        "filename": "sfx_c2_end2_hearth_fire.mp3",
        "duration": 3.0,
        "prompt": "Gentle wooden poker nudging dry firewood inside a cozy rustic clay stove, followed by soft warm crackling embers and quiet fire hiss, bittersweet intimate foley, no music",
    },
    {
        "key": "sfx_c2_end3_umbrella_wind",
        "filename": "sfx_c2_end3_umbrella_wind.mp3",
        "duration": 3.0,
        "prompt": "Soft open morning country breeze rustling over tall grass with the light delicate rattling and creaking of bamboo oiled-paper umbrella ribs, serene bittersweet foley, no music",
    },
    {
        "key": "sfx_c2_end4_scissors_shut",
        "filename": "sfx_c2_end4_scissors_shut.mp3",
        "duration": 1.5,
        "prompt": "Sudden sharp cold metallic click of old iron household scissors snapping completely shut in dead silence, chilling dark horror ending foley, no music",
    },
]


def load_api_key() -> str:
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if key:
        return key
    for env_file in [TOOLS_DIR / "ELEVENLABS_API_KEY.env", TOOLS_DIR / ".env", ROOT / ".env"]:
        if env_file.exists():
            for raw in env_file.read_text(encoding="utf-8").splitlines():
                line = raw.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    k, v = line.split("=", 1)
                    if k.strip() in ("ELEVENLABS_API_KEY", "XI_API_KEY"):
                        val = v.strip().strip('"').strip("'")
                        if val:
                            return val
                elif len(line) >= 20:
                    return line.strip('"').strip("'")
    return ""


def find_ffmpeg() -> str:
    for cand in ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "ffmpeg"]:
        if cand == "ffmpeg" or Path(cand).exists():
            return cand
    raise RuntimeError("未找到 ffmpeg")


def generate_sfx_mp3(prompt: str, duration: float, api_key: str, out_path: Path, retries: int = 4) -> None:
    payload = json.dumps({
        "text": prompt,
        "duration_seconds": duration,
        "prompt_influence": 0.45,
    }).encode("utf-8")

    last_err = None
    for attempt in range(1, retries + 1):
        with tempfile.NamedTemporaryFile(delete=False) as tmp:
            tmp_path = Path(tmp.name)
        try:
            cmd = [
                "curl", "-sS",
                "--max-time", "90",
                "-X", "POST",
                "-H", f"xi-api-key: {api_key}",
                "-H", "Content-Type: application/json",
                "-o", str(tmp_path),
                "-w", "%{http_code}",
                "--data-binary", "@-",
                API_URL,
            ]
            r = subprocess.run(cmd, input=payload, capture_output=True, timeout=105)
            code_str = r.stdout.decode("utf-8", errors="replace").strip()
            code = int(code_str) if code_str.isdigit() else 0
            if r.returncode == 0 and 200 <= code < 300:
                out_path.parent.mkdir(parents=True, exist_ok=True)
                out_path.write_bytes(tmp_path.read_bytes())
                return
            err_body = tmp_path.read_text(encoding="utf-8", errors="replace")[:400] if tmp_path.exists() else ""
            last_err = RuntimeError(f"HTTP {code}: {err_body}")
            if code in (429, 500, 502, 503, 504) and attempt < retries:
                wait_s = min(10, 2 ** attempt)
                print(f"  ↻ HTTP {code}，{wait_s}s 后重试 ({attempt}/{retries})...")
                time.sleep(wait_s)
                continue
            raise last_err
        finally:
            if tmp_path.exists():
                tmp_path.unlink()
    raise last_err


def encode_mp3_to_m4a_data_uri(mp3_path: Path) -> str:
    ffmpeg = find_ffmpeg()
    with tempfile.NamedTemporaryFile(suffix=".m4a", delete=False) as tmp:
        m4a_path = Path(tmp.name)
    try:
        cmd = [
            ffmpeg, "-y",
            "-i", str(mp3_path),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-c:a", "aac",
            "-b:a", "64k",
            "-ac", "1",
            "-movflags", "+faststart",
            str(m4a_path),
        ]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError(f"ffmpeg 转码失败: {r.stderr[-300:]}")
        b64 = base64.b64encode(m4a_path.read_bytes()).decode("ascii")
        return f"data:audio/mp4;base64,{b64}"
    finally:
        if m4a_path.exists():
            m4a_path.unlink()


def parse_existing_sfx_ts() -> dict[str, str]:
    entries: dict[str, str] = {}
    if not SFX_TS_PATH.exists():
        return entries
    content = SFX_TS_PATH.read_text(encoding="utf-8")
    for m in re.finditer(r'"(sfx_[a-z0-9_]+)"\s*:\s*"(data:audio/[^"]+)"', content):
        entries[m.group(1)] = m.group(2)
    return entries


def write_sfx_ts(entries: dict[str, str]) -> None:
    lines = [
        "// Custom SFX audio tracks for 《青灯考途》 (64kbps mono AAC, peak-balanced)",
        "export const GAME_SFX: Record<string, string> = {",
    ]
    for k, v in entries.items():
        lines.append(f'  "{k}": "{v}",')
    lines.append("}")
    lines.append("")
    SFX_TS_PATH.write_text("\n".join(lines), encoding="utf-8")
    total_kb = SFX_TS_PATH.stat().st_size / 1024
    print(f"\n[打包完成] 已写入 sfx.ts：共 {len(entries)} 条音效（总大小 {total_kb:.1f} KB）")


def main() -> None:
    parser = argparse.ArgumentParser(description="《青灯考途》ElevenLabs 新机制音效批量生成器")
    parser.add_argument("--only", type=str, default="", help="只生成指定音效 key（逗号分隔）")
    parser.add_argument("--force", action="store_true", help="强制重新生成已存在的 MP3")
    parser.add_argument("--pack-only", action="store_true", help="仅将已有 MP3 打包合并进 sfx.ts")
    args = parser.parse_args()

    api_key = "" if args.pack_only else load_api_key()
    if not args.pack_only and not api_key:
        print("未检测到 ELEVENLABS_API_KEY！请在 tools/ELEVENLABS_API_KEY.env 中写入密钥。")
        sys.exit(1)

    only_set = {x.strip() for x in args.only.split(",") if x.strip()} if args.only else set()
    entries = parse_existing_sfx_ts()
    print(f"读取现有 sfx.ts：已保留 {len(entries)} 条原有音效")

    targets = [s for s in NEW_SFX_SPECS if not only_set or s["key"] in only_set]
    for idx, spec in enumerate(targets, 1):
        key = spec["key"]
        mp3_path = BGM_SFX_DIR / spec["filename"]
        if not args.pack_only and (args.force or not mp3_path.exists()):
            print(f"[{idx}/{len(targets)}] ElevenLabs 生成 {key} ({spec['duration']}s)...")
            generate_sfx_mp3(spec["prompt"], spec["duration"], api_key, mp3_path)
            size_kb = mp3_path.stat().st_size / 1024
            print(f"  ✓ 已保存 -> {mp3_path.name} ({size_kb:.1f} KB)")
            time.sleep(0.4)
        elif mp3_path.exists():
            print(f"[{idx}/{len(targets)}] 复用已有 MP3: {mp3_path.name}")
        else:
            print(f"[{idx}/{len(targets)}] 跳过缺失文件: {mp3_path.name}")
            continue

        entries[key] = encode_mp3_to_m4a_data_uri(mp3_path)

    write_sfx_ts(entries)


if __name__ == "__main__":
    main()
