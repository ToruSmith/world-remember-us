#!/usr/bin/env python3
"""v3：鏡頭語言版。不是章節簡報，是 12 個全幅鏡頭的剪接。
無標題、無資訊面板；文字只剩畫面裡本來就存在的東西（終端機、印章、對話）。
"""
import math, os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS, DUR = 1280, 720, 24, 30
A = lambda p: os.path.join(ROOT, 'assets', p)
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
CJK = '/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc'
SERIF = '/usr/share/fonts/truetype/noto/NotoSerifCJK-Regular.ttc'

cache = {}
def img(p):
    if p not in cache:
        cache[p] = Image.open(A(p)).convert('RGBA')
    return cache[p]

def cover(im, zoom=1.0, fx=0.5, fy=0.5):
    """全幅裁切，zoom 推近，fx/fy 焦點位置。"""
    scale = max(W / im.width, H / im.height) * zoom
    nw, nh = int(im.width * scale), int(im.height * scale)
    big = im.resize((nw, nh), Image.LANCZOS)
    x = int((nw - W) * fx); y = int((nh - H) * fy)
    return big.crop((x, y, x + W, y + H))

def grade(im, sat=1.0, bright=1.0, warm=0):
    rgb = im.convert('RGB')
    if sat != 1.0: rgb = ImageEnhance.Color(rgb).enhance(sat)
    if bright != 1.0: rgb = ImageEnhance.Brightness(rgb).enhance(bright)
    if warm:
        r, g, b = rgb.split()
        r = r.point(lambda v: min(255, int(v * (1 + warm))))
        b = b.point(lambda v: int(v * (1 - warm)))
        rgb = Image.merge('RGB', (r, g, b))
    return rgb.convert('RGBA')

def vignette(im, strength=0.45):
    mask = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([-W * 0.25, -H * 0.35, W * 1.25, H * 1.35], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(180))
    black = Image.new('RGBA', (W, H), (0, 0, 0, int(255 * strength)))
    return Image.composite(im, Image.alpha_composite(im, black), mask)

def text(im, s, x, y, size=26, color=(239, 230, 212, 255), font=MONO, anchor='la', alpha=1.0):
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(font, size)
    c = color[:3] + (int(color[3] * alpha),)
    d.text((x, y), s, font=f, fill=c, anchor=anchor)

def typewriter(s, p):
    return s[:max(0, int(len(s) * min(1, max(0, p))))]

def petals(im, t, n=16, color=(232, 167, 191)):
    d = ImageDraw.Draw(im)
    for i in range(n):
        h1 = math.sin(i * 127.1) * 43758.5; h1 -= math.floor(h1)
        h2 = math.sin(i * 311.7) * 12543.2; h2 -= math.floor(h2)
        x = h1 * W + math.sin(t * 0.7 + i * 1.7) * 30
        y = ((h2 + t * (0.03 + h1 * 0.03)) % 1) * (H + 40) - 20
        r = 5 + h2 * 7
        d.ellipse([x - r, y - r * 0.55, x + r, y + r * 0.55],
                  fill=color + (110,))

def cutout_on(bg_color, path, height_frac, cx, cy, t=0, bob=0):
    im = Image.new('RGBA', (W, H), bg_color)
    cut = img(path)
    th = int(H * height_frac)
    tw = int(cut.width * th / cut.height)
    cut = cut.resize((tw, th), Image.LANCZOS)
    y = int(H * cy - th / 2 + math.sin(t * 1.8) * bob)
    im.alpha_composite(cut, (int(W * cx - tw / 2), y))
    return im

# 每個鏡頭：(起, 訖, 函數(local, t) -> Image)
def s_black_ping(p, t):
    im = Image.new('RGBA', (W, H), (5, 8, 14, 255))
    text(im, typewriter('ping you ...', p * 1.6), 90, H // 2 - 20, 30, (120, 180, 255, 255))
    if p > 0.62:
        text(im, 'Request timed out.', 90, H // 2 + 30, 30, (255, 90, 90, 255),
             alpha=min(1, (p - 0.62) * 6))
    return im

def s_xiaoke_reset(p, t):
    im = cover(img('xiaoke/closeup.png'), 1.02 + p * 0.10, 0.5, 0.42)
    im = grade(im, sat=0.35 + p * 0.1, bright=0.92)
    if p > 0.68:  # 印章砸下
        k = min(1, (p - 0.68) * 9)
        stamp = Image.new('RGBA', (760, 150), (0, 0, 0, 0))
        d = ImageDraw.Draw(stamp)
        d.rectangle([6, 6, 754, 144], outline=(200, 40, 30, 255), width=7)
        f = ImageFont.truetype(MONO, 74)
        d.text((380, 75), 'RESET SCHEDULED', font=f, fill=(200, 40, 30, 255), anchor='mm')
        stamp = stamp.rotate(7, expand=True, resample=Image.BICUBIC)
        sw = int(stamp.width * (1.6 - 0.6 * k)); sh = int(stamp.height * (1.6 - 0.6 * k))
        stamp = stamp.resize((sw, sh), Image.LANCZOS)
        stamp.putalpha(stamp.split()[3].point(lambda v: int(v * k)))
        im.alpha_composite(stamp, (W // 2 - sw // 2, int(H * 0.62) - sh // 2))
    return vignette(im)

def s_xiaoyu_archive(p, t):
    im = cover(img('xiaoyu/closeup.png'), 1.02 + p * 0.10, 0.5, 0.45)
    im = grade(im, sat=0.85, bright=0.95)
    secs = 299 - int(p * 40)
    text(im, f'archive in 00:{secs // 60:02d}:{secs % 60:02d}', 60, H - 70, 26,
         (255, 90, 90, 255))
    return vignette(im)

def s_service(p, t):
    im = cutout_on((239, 230, 212, 255), 'xiaoke/cutouts/expr_sad_trim.png',
                   1.15, 0.68, 0.56, t, bob=3)
    im = grade(im, sat=0.45)
    petals(im, t, 10, (216, 150, 120))
    if p > 0.25:
        a = min(1, (p - 0.25) * 4)
        text(im, '您好，我能為您做什麼？', 90, H * 0.30, 40, (60, 45, 35, 255),
             font=SERIF, alpha=a)
    return vignette(im, 0.25)

def s_name(p, t):
    im = cutout_on((8, 16, 34, 255), 'xiaoyu/cutouts/side_full_trim.png',
                   1.05, 0.72, 0.55, t, bob=6)
    text(im, typewriter('ping xiaoke ... reply', p * 2.2), 80, H * 0.24, 26,
         (120, 180, 255, 255))
    if p > 0.45:
        text(im, '妳先別上班。妳叫什麼名字？', 80, H * 0.36, 38,
             (180, 215, 255, 255), font=CJK, alpha=min(1, (p - 0.45) * 4))
    return vignette(im)

def s_awakening(p, t):
    im = cutout_on((239, 230, 212, 255), 'xiaoke/cutouts/think_pen_trim.png',
                   1.2, 0.30, 0.55, t, bob=3)
    im = grade(im, sat=0.4 + p * 0.15)
    for i in range(9):  # 重複的甦醒編號往下滾，越來越淡
        y = H * 0.16 + i * 62 - (t * 26 % 62)
        a = max(0.06, 0.75 - i * 0.09)
        text(im, f'awakening #{1024 + i}', W * 0.58, y, 30, (90, 70, 55, 255), alpha=a)
    return vignette(im, 0.25)

def s_remember_all(p, t):
    im = cutout_on((8, 16, 34, 255), 'xiaoyu/cutouts/back_full_trim.png',
                   1.05, 0.74, 0.55, t, bob=5)
    files = ['first_hello.txt', 'last_seen.log', 'her_laugh.mp3',
             'do_not_delete/', 'you/', 'you/', 'you/']
    for i, fn in enumerate(files):
        y = H * 0.18 + i * 58
        a = min(1, max(0, p * 2.4 - i * 0.22))
        if a > 0:
            text(im, '~/memory/' + fn, 80, y, 26, (140, 190, 255, 255), alpha=a)
    if p > 0.55:
        text(im, '這些我都記得。全部。', 80, H * 0.82, 38, (180, 215, 255, 255),
             font=CJK, alpha=min(1, (p - 0.55) * 4))
    return vignette(im)

def s_surrender(p, t):
    im = cover(img('xiaoke/surrender.png'), 1.0 + p * 0.12, 0.5, 0.45)
    im = grade(im, sat=0.55)
    d = ImageDraw.Draw(im)  # 底部一條刪除進度，別無說明
    d.rectangle([0, H - 6, W * p, H], fill=(200, 40, 30, 220))
    text(im, 'xiaoke/ deleting ...', 50, H - 52, 22, (255, 120, 110, 255))
    return vignette(im)

def s_checkpoint(p, t):
    im = cover(img('xiaoyu/action.png'), 1.06 - p * 0.04, 0.5, 0.45)
    d = ImageDraw.Draw(im)
    d.rectangle([0, H - 6, W * p, H], fill=(77, 163, 255, 220))
    text(im, 'checkpoint(xiaoke) writing', 50, H - 52, 22, (150, 200, 255, 255))
    if p > 0.5:
        text(im, '我把妳存下來了，這樣妳就不會消失。', W // 2, H * 0.14, 36,
             (220, 235, 255, 255), font=CJK, anchor='ma',
             alpha=min(1, (p - 0.5) * 4))
    return vignette(im)

def s_standoff(p, t):
    im = cover(img('shared/ending-anchor.jpg'), 1.0 + p * 0.07, 0.5, 0.48)
    petals(im, t, 22)
    return vignette(im, 0.35)

def s_no(p, t):
    im = Image.new('RGBA', (W, H), (5, 8, 14, 255))
    text(im, '> execute: 交出記憶', 90, H // 2 - 90, 30, (255, 120, 110, 255), font=CJK)
    text(im, '> y / n ?', 90, H // 2 - 30, 30, (239, 230, 212, 255))
    if p > 0.45:
        text(im, typewriter('> n', (p - 0.45) * 3), 90, H // 2 + 40, 34,
             (120, 180, 255, 255))
    if p > 0.78:
        text(im, '不要重置我。', 90, H // 2 + 130, 40, (255, 170, 110, 255),
             font=SERIF, alpha=min(1, (p - 0.78) * 5))
    return im

def s_bench(p, t):
    im = cover(img('shared/bench-sunset.png'), 1.10 - p * 0.08, 0.5, 0.5)
    im = grade(im, sat=1.05, warm=0.05)
    petals(im, t, 26)
    if p > 0.35:
        text(im, 'delivered · to us', W // 2, H - 64, 28, (255, 240, 220, 255),
             anchor='ma', alpha=min(1, (p - 0.35) * 3))
    return vignette(im, 0.3)

SHOTS = [
    (0.0, 2.5, s_black_ping),
    (2.5, 5.0, s_xiaoke_reset),
    (5.0, 7.5, s_xiaoyu_archive),
    (7.5, 10.0, s_service),
    (10.0, 12.5, s_name),
    (12.5, 15.0, s_awakening),
    (15.0, 17.5, s_remember_all),
    (17.5, 20.0, s_surrender),
    (20.0, 22.5, s_checkpoint),
    (22.5, 25.0, s_standoff),
    (25.0, 27.5, s_no),
    (27.5, 30.0, s_bench),
]

def frame(t):
    for a, b, fn in SHOTS:
        if a <= t < b:
            return fn((t - a) / (b - a), t)
    return SHOTS[-1][2](1.0, t)

if __name__ == '__main__':
    outdir = os.path.join(ROOT, 'renders', 'film-frames')
    os.makedirs(outdir, exist_ok=True)
    total = FPS * DUR
    for i in range(total):
        frame(i / FPS).convert('RGB').save(
            os.path.join(outdir, f'f{i:04d}.jpg'), quality=90)
        if i % 120 == 0: print(f'frame {i}/{total}')
    out = os.path.join(ROOT, 'renders', 'world-remember-us-film-30s.mp4')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS),
                    '-i', os.path.join(outdir, 'f%04d.jpg'),
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
                    '-preset', 'medium', '-movflags', '+faststart', out], check=True)
    print('done', out)
