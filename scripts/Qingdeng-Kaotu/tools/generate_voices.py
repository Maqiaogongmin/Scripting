#!/usr/bin/env python3
"""
《青灯考途》Gemini 3.8 Flash TTS 批量配音生成与打包脚本（零第三方依赖）

用法：
  1. 在 tools/.env 中写入 GEMINI_API_KEY=你的密钥（或终端 export GEMINI_API_KEY=...）
  2. 查看你账号下已保存的自定义音色（可找回你在 AI Studio 捏过的音色 ID）：
       python3 tools/generate_voices.py --list-voices
  3. 一键批量生成全部角色配音并打包写入 voices.ts：
       python3 tools/generate_voices.py
  4. 只重做单个角色（例如只重做讨封黄皮子）：
       python3 tools/generate_voices.py --only weasel --force
  5. 若不需要旁白念白（跳过 9 条纯描写退场旁白）：
       python3 tools/generate_voices.py --skip-narrator
"""

import argparse
import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS_DIR = ROOT / "tools"
MANIFEST_PATH = TOOLS_DIR / "voice_manifest.json"
CACHE_PATH = TOOLS_DIR / "voice_cache.json"
ENV_PATH = TOOLS_DIR / ".env"
PREVIEW_DIR = TOOLS_DIR / "previews"
RAW_WAV_DIR = TOOLS_DIR / "raw_wav"
M4A_DIR = TOOLS_DIR / "audio_m4a"
VOICES_TS_PATH = ROOT.parents[1] / "src" / ROOT.name / "voices.ts"

API_BASE = "https://generativelanguage.googleapis.com/v1beta"


def load_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    for env_file in [ENV_PATH, TOOLS_DIR / "GEMINI_API_KEY.env", ROOT / ".env"]:
        if env_file.exists():
            for raw in env_file.read_text(encoding="utf-8").splitlines():
                line = raw.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    k, v = line.split("=", 1)
                    if k.strip() == "GEMINI_API_KEY":
                        val = v.strip().strip('"').strip("'")
                        if val:
                            return val
                elif line.startswith("AIza") or len(line) >= 20:
                    return line.strip('"').strip("'")
    return ""


def api_request(method: str, path: str, api_key: str, payload: dict | None = None, timeout: int = 120, retries: int = 5) -> dict:
    url = f"{API_BASE}{path}"
    data_str = json.dumps(payload) if payload is not None else None
    last_err = None
    for attempt in range(1, retries + 1):
        cmd = [
            "curl", "-sS",
            "--max-time", str(timeout),
            "-X", method,
            "-H", f"x-goog-api-key: {api_key}",
            "-H", "Content-Type: application/json",
            "-w", "\n%{http_code}",
            url,
        ]
        if data_str is not None:
            cmd.extend(["--data-binary", "@-"])
        try:
            r = subprocess.run(
                cmd,
                input=data_str.encode("utf-8") if data_str is not None else None,
                capture_output=True,
                timeout=timeout + 15,
            )
            if r.returncode != 0:
                err_txt = r.stderr.decode("utf-8", errors="replace").strip()
                if attempt < retries:
                    wait_s = min(10, 2 * attempt)
                    print(f"  ↻ curl 异常 ({err_txt[:60]})，{wait_s}s 后重试 ({attempt}/{retries})...")
                    time.sleep(wait_s)
                    last_err = RuntimeError(f"curl exit {r.returncode}: {err_txt}")
                    continue
                raise RuntimeError(f"curl exit {r.returncode}: {err_txt}")

            out = r.stdout.decode("utf-8", errors="replace")
            body, _, code_str = out.rpartition("\n")
            code = int(code_str.strip()) if code_str.strip().isdigit() else 0
            if 200 <= code < 300:
                return json.loads(body)
            if code in (429, 500, 502, 503, 504) and attempt < retries:
                wait_s = min(12, 2 ** attempt)
                print(f"  ↻ HTTP {code}，{wait_s}s 后重试 ({attempt}/{retries})...")
                time.sleep(wait_s)
                last_err = RuntimeError(f"HTTP {code} on {method} {path}: {body[:300]}")
                continue
            raise RuntimeError(f"HTTP {code} on {method} {path}: {body[:500]}")
        except Exception as e:
            last_err = e
            if attempt < retries:
                wait_s = min(10, 2 * attempt)
                print(f"  ↻ 请求异常 ({type(e).__name__})，{wait_s}s 后重试 ({attempt}/{retries})...")
                time.sleep(wait_s)
                continue
            raise
    raise last_err


def list_custom_voices(api_key: str) -> None:
    print("正在查询你 Google AI Studio 项目中已保存的自定义音色...")
    res = api_request("GET", "/voices?type=prompted&page_size=50", api_key)
    voices = res.get("voices", [])
    if not voices:
        print("未查到已保存的 Voice Design 自定义音色（如果在网页端试听后未点保存，刷新后不会留存）。")
        print("直接运行 `python3 tools/generate_voices.py` 即可自动为全角色创建并保存专属音色。")
        return
    print(f"共找到 {len(voices)} 个已保存音色：")
    for v in voices:
        vid = v.get("id") or v.get("name", "")
        dname = v.get("display_name") or v.get("displayName", "")
        lang = v.get("language_code") or v.get("languageCode", "")
        gender = v.get("gender", "")
        print(f"  - {vid}  |  {dname}  ({lang}, {gender})")


def load_cache() -> dict:
    if CACHE_PATH.exists():
        try:
            return json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_cache(cache: dict) -> None:
    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")


def ensure_voice_id(char_id: str, char_cfg: dict, model: str, api_key: str, cache: dict, force_redesign: bool = False) -> str:
    manual = (char_cfg.get("voice_id") or "").strip()
    if manual:
        return manual
    if not force_redesign and cache.get(char_id):
        return cache[char_id]

    print(f"[音色设计] 正在为「{char_cfg['display_name']}」创建专属声线...")
    payload = {
        "store": True,
        "voice": {
            "model": model,
            "type": "prompted",
            "display_name": char_cfg["display_name"],
            "gender": char_cfg.get("gender", "male"),
            "language_code": "zh-CN",
            "prompted": {
                "input": "Standard Mainland Mandarin Chinese (标准中文普通话). " + char_cfg["voice_prompt"],
            },
        },
    }
    res = api_request("POST", "/voices", api_key, payload, timeout=120)
    vid = res.get("id") or res.get("voice", {}).get("id") or ""
    if not vid:
        raise RuntimeError(f"创建音色失败，未返回 voice id: {json.dumps(res, ensure_ascii=False)[:400]}")

    sample = res.get("sample_audio", {}).get("data") or res.get("sampleAudio", {}).get("data")
    if sample:
        PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
        (PREVIEW_DIR / f"{char_id}.wav").write_bytes(base64.b64decode(sample))

    cache[char_id] = vid
    save_cache(cache)
    print(f"  ✓ 已保存音色 ID: {vid}")
    return vid


def extract_audio_b64(res: dict) -> str:
    # Handle Interactions API REST response structure
    if isinstance(res.get("output_audio"), dict) and res["output_audio"].get("data"):
        return res["output_audio"]["data"]
    for step in reversed(res.get("steps", [])):
        if step.get("type") == "model_output":
            for item in reversed(step.get("content", [])):
                if item.get("type") == "audio" and item.get("data"):
                    return item["data"]
    for out in reversed(res.get("outputs", [])):
        if out.get("type") == "audio" and out.get("data"):
            return out["data"]
    raise RuntimeError(f"响应中未找到音频数据: {json.dumps(res, ensure_ascii=False)[:500]}")


def synthesize_line(model: str, voice_id: str, text: str, style: str, api_key: str) -> bytes:
    mandarin_style = "Standard Mainland Mandarin Chinese (普通话), " + style
    payload = {
        "model": model,
        "input": [
            {
                "type": "user_input",
                "content": [
                    {
                        "type": "text",
                        "text": text,
                        "annotations": [
                            {
                                "type": "speech_metadata",
                                "style": mandarin_style,
                            }
                        ],
                    }
                ],
            }
        ],
        "response_format": {"type": "audio"},
        "generation_config": {
            "speech_config": [{"voice": voice_id}],
        },
    }
    res = api_request("POST", "/interactions", api_key, payload, timeout=90)
    b64 = extract_audio_b64(res)
    return base64.b64decode(b64)


def find_ffmpeg() -> str:
    for cand in ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "ffmpeg"]:
        if cand == "ffmpeg" or Path(cand).exists():
            return cand
    raise RuntimeError("未找到 ffmpeg")


def convert_wav_to_m4a(wav_path: Path, m4a_path: Path) -> None:
    m4a_path.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = find_ffmpeg()
    cmd = [
        ffmpeg,
        "-y",
        "-i", str(wav_path),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "aac",
        "-b:a", "48k",
        "-ac", "1",
        "-movflags", "+faststart",
        str(m4a_path),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg 转码失败: {r.stderr[-400:]}")


def pack_voices_ts() -> None:
    entries = {}
    if M4A_DIR.exists():
        for p in sorted(M4A_DIR.glob("*.m4a")):
            b64 = base64.b64encode(p.read_bytes()).decode("ascii")
            entries[p.stem] = f"data:audio/mp4;base64,{b64}"

    lines = [
        "// Auto-generated by tools/generate_voices.py — do not edit manually",
        "export const GAME_VOICES: Record<string, string> = {",
    ]
    for k, v in entries.items():
        lines.append(f'  "{k}": "{v}",')
    lines.append("}")
    lines.append("")
    VOICES_TS_PATH.write_text("\n".join(lines), encoding="utf-8")
    total_kb = VOICES_TS_PATH.stat().st_size / 1024
    print(f"\n[打包完成] 已写入 voices.ts：共 {len(entries)} 条配音（总大小 {total_kb:.1f} KB）")


def main() -> None:
    parser = argparse.ArgumentParser(description="《青灯考途》批量配音生成器")
    parser.add_argument("--list-voices", action="store_true", help="列出你 AI Studio 账号下已保存的自定义音色")
    parser.add_argument("--only", type=str, default="", help="只生成指定角色（逗号分隔，如 weasel,scholar）")
    parser.add_argument("--force", action="store_true", help="强制重新生成已有音频")
    parser.add_argument("--redesign", action="store_true", help="配合 --only 使用，重新捏指定角色的声线")
    parser.add_argument("--skip-narrator", action="store_true", help="跳过 9 条纯描写退场旁白")
    parser.add_argument("--pack-only", action="store_true", help="仅将现有 audio_m4a/*.m4a 重新打包进 voices.ts")
    args = parser.parse_args()

    if args.pack_only:
        pack_voices_ts()
        return

    api_key = load_api_key()
    if not api_key:
        print("未检测到 GEMINI_API_KEY！请用以下任一方式提供（不要粘贴在聊天框里）：")
        print(f"  方式 A：在 {ENV_PATH} 写入一行：GEMINI_API_KEY=你的密钥")
        print('  方式 B：在终端运行：export GEMINI_API_KEY="你的密钥"')
        sys.exit(1)

    if args.list_voices:
        list_custom_voices(api_key)
        return

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    model = manifest.get("model", "gemini-3.8-flash-tts")
    characters = manifest["characters"]
    lines = manifest["lines"]
    cache = load_cache()

    only_set = {x.strip() for x in args.only.split(",") if x.strip()} if args.only else set()
    target_lines = []
    for item in lines:
        if args.skip_narrator and item.get("is_narrator"):
            continue
        if only_set and item["character"] not in only_set:
            continue
        target_lines.append(item)

    if not target_lines:
        print("没有匹配到需要生成的台词。")
        return

    RAW_WAV_DIR.mkdir(parents=True, exist_ok=True)
    M4A_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Ensure voice IDs for needed characters
    needed_chars = []
    for item in target_lines:
        cid = item["character"]
        if cid not in needed_chars:
            needed_chars.append(cid)

    voice_ids = {}
    for cid in needed_chars:
        voice_ids[cid] = ensure_voice_id(
            cid,
            characters[cid],
            model,
            api_key,
            cache,
            force_redesign=(args.redesign and (not only_set or cid in only_set)),
        )
        time.sleep(0.4)

    # 2. Synthesize each line and convert to lightweight mono .m4a
    ok_count = 0
    for idx, item in enumerate(target_lines, 1):
        key = item["key"]
        cid = item["character"]
        wav_path = RAW_WAV_DIR / f"{key}.wav"
        m4a_path = M4A_DIR / f"{key}.m4a"
        if m4a_path.exists() and not args.force:
            print(f"[{idx}/{len(target_lines)}] 跳过已存在: {key}")
            ok_count += 1
            continue

        if wav_path.exists() and not args.force:
            print(f"[{idx}/{len(target_lines)}] 复用已有 WAV 转码 {key}...")
        else:
            print(f"[{idx}/{len(target_lines)}] 合成 {key} ({characters[cid]['display_name']})...")
            wav_bytes = synthesize_line(model, voice_ids[cid], item["text"], item["style"], api_key)
            wav_path.write_bytes(wav_bytes)
            time.sleep(0.35)
        convert_wav_to_m4a(wav_path, m4a_path)
        size_kb = m4a_path.stat().st_size / 1024
        print(f"  ✓ 完成 -> {m4a_path.name} ({size_kb:.1f} KB)")
        ok_count += 1

    pack_voices_ts()
    print(f"\n全部完成！成功处理 {ok_count}/{len(target_lines)} 条配音，已自动接入游戏。")


if __name__ == "__main__":
    main()
