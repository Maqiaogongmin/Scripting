"""Generate scripts/Yours/index.tsx with Pillow and esbuild 0.28.2."""
import base64
import io
import os
from pathlib import Path
import re
import subprocess

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src/Yours'


def encode_sprite(match):
    original = Image.open(io.BytesIO(base64.b64decode(match.group(), validate=True))).convert('RGBA')
    # Keep alpha exact. Round RGB to the closest multiple of four (or white).
    rgb = [min(255, round(x / 4) * 4) for x in range(256)]
    output = io.BytesIO()
    original.point(rgb * 3 + list(range(256))).save(
        output, 'WEBP', lossless=True, method=6, quality=95)
    decoded = Image.open(output).convert('RGBA')
    if decoded.size != original.size or decoded.getchannel('A').tobytes() != original.getchannel('A').tobytes():
        raise ValueError('Sprite dimensions or alpha changed')
    diff = ImageChops.difference(original, decoded).convert('RGB')
    diff.paste((0, 0, 0), mask=original.getchannel('A').point(lambda a: 0 if a else 255))
    if max(high for low, high in diff.getextrema()) > 2:
        raise ValueError('Sprite exceeds RGB tolerance')
    return base64.b64encode(output.getvalue())


def build():
    code = subprocess.check_output([
        os.getenv('ESBUILD', 'esbuild'), 'index.tsx', '--bundle', '--format=esm',
        '--external:scripting', '--jsx=preserve', '--charset=utf8', '--minify',
    ], cwd=SOURCE)
    code, count = re.subn(rb'iVBORw0KGgo[A-Za-z0-9+/=]{40000,}', encode_sprite, code)
    if count != 5:
        raise ValueError(f'Expected five mood sprites, found {count}')
    target = ROOT / 'scripts/Yours/index.tsx'
    target.write_bytes(code)
    print(f'{target}: {target.stat().st_size} bytes')


if __name__ == '__main__':
    build()
