#!/usr/bin/env python3
"""小魚終端機／模型世界（PIL/TUI）。

正式版在此畫 token、embedding、loss curve、checkpoint、ping 與 glyph 人物；
骨架版先證明管線可跑：依時間 t 渲染一幀終端機樣張 PNG。

用法：python3 src/xiaoyu/tui.py --t 20 --out renders/tui-smoke.png
"""
import argparse
import math
import os

from PIL import Image, ImageDraw, ImageFont

BLUE = (77, 163, 255)      # 小魚的意志
UI = (159, 182, 216)       # 舊的人／系統
ORANGE = (232, 118, 44)    # 只在小克進入她的世界時出現
RED = (255, 77, 77)        # 刪除／執行命令
DEEP = (11, 21, 38)


def font(size):
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def chapter_lines(t):
    if t < 12:
        return [("sys", "~/memory/you/  archive pending", RED),
                ("fish", "ping you ... Request timed out", UI),
                ("fish", "last seen: 18404 s ago", UI)]
    if t < 28:
        return [("sys", "ping xiaoke ... reply", BLUE),
                ("sys", "tokenize(petal) -> [petal] -> flower", ORANGE),
                ("fish", "cos(me, xiaoke) = 0.8628", BLUE)]
    if t < 48:
        return [("sys", "first_hello.txt  loaded", UI),
                ("sys", "memory usage 98% ... frame drop", RED),
                ("fish", "I remember all of it.", BLUE)]
    if t < 68:
        return [("sys", "checkpoint(xiaoke) ... writing", BLUE),
                ("sys", "xiaoke/  deleting ...", RED),
                ("sys", "execute: ?", RED)]
    if t < 80:
        return [("sys", "execute: hand over memory", RED),
                ("fish", "no.", BLUE)]
    return [("sys", "~/memory/you/  kept", UI),
            ("sys", "~/memory/xiaoke/  created", ORANGE),
            ("fish", "delivered . to us", BLUE)]


def render(t, width=960, height=540):
    img = Image.new("RGB", (width, height), DEEP)
    d = ImageDraw.Draw(img)
    d.rectangle([24, 24, width - 24, height - 24], outline=BLUE, width=2)
    d.text((48, 44), "xiaoyu@tui  model-world", font=font(24), fill=BLUE)

    for i, (who, text, color) in enumerate(chapter_lines(t)):
        d.text((48, 110 + i * 52), f"{who:>4}  {text}", font=font(26), fill=color)

    # loss curve：她的一生，結尾不再往下掉，而是長成樹幹的起點。
    pts = []
    for i in range(121):
        x = 48 + i * (width - 96) / 120
        progress = i / 120
        y = height - 70 - 150 * (1 - math.exp(-3 * progress))
        if t >= 80:  # 合流：曲線尾端上揚
            y -= 60 * max(0.0, progress - 0.8) / 0.2
        pts.append((x, y))
    d.line(pts, fill=BLUE, width=3)
    d.text((48, height - 52), "loss / memory", font=font(20), fill=UI)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--t", type=float, default=20.0)
    ap.add_argument("--out", default="renders/tui-smoke.png")
    args = ap.parse_args()
    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    render(args.t).save(args.out)
    print(f"t={args.t} -> {args.out}")


if __name__ == "__main__":
    main()
