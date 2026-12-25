"""小魚去背：三視圖拆三姿勢 + 持鍋蓋行動圖 + 特寫臉。
用 world-execute-me-study 的 venv（rembg isnet-anime）執行：
  ~/workspace/world-execute-me-study/.venv/bin/python tools/cutout_xiaoyu.py
輸出 assets/xiaoyu/cutouts/*_trim.png 與棋盤格檢查圖 renders/xiaoyu-cutout-contact.jpg。
注意：三視圖是女僕頭飾版（非鍋蓋帽），使用時需留意設定差異。
"""
from pathlib import Path
from PIL import Image, ImageDraw
from rembg import remove, new_session
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets' / 'xiaoyu'
OUT = ASSETS / 'cutouts'
OUT.mkdir(parents=True, exist_ok=True)

session = new_session('isnet-anime')

turn = Image.open(ASSETS / 'turnaround.png').convert('RGB')  # 1536x1024 白底
jobs = [
    ('front_full', turn.crop((0, 0, 545, 1024))),
    ('side_full', turn.crop((520, 0, 1080, 1024))),
    ('back_full', turn.crop((1060, 0, 1536, 1024))),
    ('action_lid', Image.open(ASSETS / 'action.png').convert('RGB')),
    ('closeup_face', Image.open(ASSETS / 'closeup.png').convert('RGB')),
]

results = []
for name, img in jobs:
    cut = remove(img, session=session)
    if cut.mode != 'RGBA':
        cut = cut.convert('RGBA')
    cut.save(OUT / f'{name}.png')
    bbox = cut.getchannel('A').getbbox()
    trimmed = cut.crop(bbox) if bbox else cut
    trimmed.save(OUT / f'{name}_trim.png')
    a = np.array(cut.getchannel('A'))
    results.append((name, trimmed.size, float((a > 16).mean())))
    print(name, 'trim', trimmed.size, 'coverage', round(float((a > 16).mean()), 3), flush=True)

cols, rows, cw, ch = 3, 2, 520, 620
sheet = Image.new('RGB', (cols * cw, rows * ch), (40, 40, 46))
draw = ImageDraw.Draw(sheet)
for idx, (name, _size, _cov) in enumerate(results):
    cut = Image.open(OUT / f'{name}_trim.png')
    thumb = cut.copy(); thumb.thumbnail((cw - 30, ch - 70))
    x0, y0 = (idx % cols) * cw, (idx // cols) * ch
    for yy in range(y0 + 40, y0 + ch - 10, 26):
        for xx in range(x0 + 10, x0 + cw - 10, 26):
            if ((xx // 26) + (yy // 26)) % 2 == 0:
                draw.rectangle([xx, yy, xx + 25, yy + 25], fill=(92, 92, 100))
    sheet.paste(thumb, (x0 + (cw - thumb.width) // 2, y0 + 45 + (ch - 70 - thumb.height) // 2), thumb)
    draw.text((x0 + 16, y0 + 12), name, fill=(255, 255, 255))
(ROOT / 'renders').mkdir(exist_ok=True)
sheet.save(ROOT / 'renders' / 'xiaoyu-cutout-contact.jpg', quality=90)
print('sheet', ROOT / 'renders' / 'xiaoyu-cutout-contact.jpg')
