"""Build and embed the single-threaded Delta GBA core using Emscripten 4.0.23."""
import argparse
import base64
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="Unmodified 44VBA source at 909eec5829d4")
args = parser.parse_args()

tools = Path(__file__).resolve().parent
output = tools.parent / "scripts/Delta-GBA/emu-core.ts"
exports = [
    "_main", "_emuGetSymbol", "_emuRunFrame", "_emuSetSampleRate", "_emuLoadROM",
    "_emuUpdateSavChangeFlag", "_emuResetCpu", "_emuAddCheat", "_emuClearCheats",
    "_emuWriteState", "_emuReadState", "_emuStateSize",
]
units = [
    "port-wasm/main.cpp", "src/gba.cpp", "src/memory.cpp", "src/sound.cpp",
    "src/system.cpp", "libretro/libretro.cpp",
]

with tempfile.TemporaryDirectory(prefix="delta-gba-build-") as directory:
    work = Path(directory)
    tree = work / "44vba"
    shutil.copytree(args.source, tree, ignore=shutil.ignore_patterns(".git"))
    # GitHub serves the upstream entry point with CRLF.
    entry = tree / "port-wasm/main.cpp"
    entry.write_text(entry.read_text())
    subprocess.run(
        ["patch", "-p1", "-i", str(tools / "delta-gba-core.patch")], cwd=tree, check=True
    )
    subprocess.run(
        [
            "em++", "-O3", "-flto", "-DUSE_KEYBOARD", "-DFRONTEND_SUPPORTS_RGB565",
            "-DHAVE_STDINT_H", "-DINLINE=inline", "-DLSB_FIRST", "-DUSE_STATIC_WRAM",
            "-DUSE_CHEATS=1", "-Isrc", "-Ilibretro", "-Ilibretro-common/include",
            "-sENVIRONMENT=web", "-sINITIAL_MEMORY=134217728", "-sEXIT_RUNTIME=0",
            "-sEXPORTED_RUNTIME_METHODS=HEAPU8", f"-sEXPORTED_FUNCTIONS={json.dumps(exports)}",
            *units, "-o", str(work / "44gba.js"),
        ],
        cwd=tree,
        check=True,
    )
    wasm = (work / "44gba.wasm").read_bytes()
    js = (work / "44gba.js").read_text()

output.write_text(
    "// Embedded 44VBA / VBA-Next core (GPL-3.0, see LICENSE).\n"
    "// Source: https://github.com/44670/44vba/archive/909eec5829d458019b2edef9ab13409a43590ca5.tar.gz\n"
    "// Changes and build instructions: https://github.com/Maqiaogongmin/Scripting/tree/main/tools\n"
    f"export const EMU_WASM_BYTE_LENGTH = {len(wasm)}\n"
    f"export const EMU_WASM_BASE64 = {json.dumps(base64.b64encode(wasm).decode())}\n"
    f"export const EMU_JS_SOURCE = {json.dumps(js)}\n"
)
