"""Portrait drawn only with words, animated. Same idea as the "Her eyes in Python" ASCII reels.

    python tools/face_ascii.py                 # play in the terminal (Ctrl+C to stop)
    python tools/face_ascii.py --gif face.gif  # save an animated GIF to share

Needs:  pip install pillow
The photo is never shown, every pixel becomes a letter of WORDS, tinted with the photo's colour.
"""
import argparse
import math
import random
import sys
import time

from PIL import Image, ImageDraw, ImageFont

WORDS = "SORRY LINAMANI SORRY BISWAJIT "
CROP = (0.24, 0.24, 0.80, 0.74)  # face + shoulders, as fractions of the photo
GLITCH = "#%&@$*+=?/<>01"


def load(path, cols):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    im = im.crop((int(CROP[0] * w), int(CROP[1] * h), int(CROP[2] * w), int(CROP[3] * h)))
    rows = round(cols * (im.height / im.width) / 1.85)  # glyphs are ~1.85x taller than wide
    return im.resize((cols, rows), Image.LANCZOS), cols, rows


def cell_tables(im, cols, rows):
    px = im.load()
    out = []
    for y in range(rows):
        row = []
        for x in range(cols):
            r, g, b = px[x, y]
            raw = (0.299 * r + 0.587 * g + 0.114 * b) / 255
            lum = max(0.0, min(1.0, (raw - 0.08) / 0.62)) ** 1.4
            r, g, b = (min(255, int(c * 1.25 + 18)) for c in (r, g, b))
            dx, dy = (x / cols - 0.5) * 2, (y / rows - 0.4) * 2
            vig = max(0.0, 1 - (dx * dx * 0.9 + dy * dy * 0.75)) ** 1.5
            row.append((r, g, b, lum, vig))
        out.append(row)
    return out


def frame(cells, cols, rows, t, reveal_secs=3.6):
    """Return rows of (char, (r,g,b)) or None for empty cells."""
    reveal = min(t / reveal_secs, 1.0) * (rows + 10)
    flow = int(t * 4)
    beat = max(0.0, math.sin(t * 2.6)) ** 10 * 0.3
    band_y = ((t * 0.22) % 1.4) * rows - rows * 0.1
    out = []
    for y in range(rows):
        settle = reveal - y
        line = []
        for x in range(cols):
            r, g, b, lum, vig = cells[y][x]
            if settle <= 0:
                line.append(None)
                continue
            d = (y - band_y) / (rows * 0.05)
            a = (0.1 + lum * 1.1 + math.sin(x * 0.18 + y * 0.12 - t * 2.2) * 0.14) * (0.12 + vig * 0.88)
            a = a * min(1.0, settle / 10) + (beat + math.exp(-d * d) * 0.55) * vig
            if a < 0.05:
                line.append(None)
                continue
            if settle < 10:
                ch = GLITCH[(x * 7 + y * 13 + int(t * 20)) % len(GLITCH)]
            else:
                ch = WORDS[(y * cols + x + flow) % len(WORDS)]
            ch = "." if ch == " " else ch
            a = min(1.0, a)
            line.append((ch, (int(r * a), int(g * a), int(b * a))))
        out.append(line)
    return out


def to_ansi(fr):
    lines = []
    for row in fr:
        s = []
        for c in row:
            s.append(" " if c is None else f"\x1b[38;2;{c[1][0]};{c[1][1]};{c[1][2]}m{c[0]}")
        lines.append("".join(s) + "\x1b[0m")
    return "\n".join(lines)


def play(cells, cols, rows):
    sys.stdout.write("\x1b[2J\x1b[?25l")
    t0 = time.time()
    try:
        while True:
            t = time.time() - t0
            sys.stdout.write("\x1b[H" + to_ansi(frame(cells, cols, rows, t)))
            sys.stdout.write("\x1b[0m\n\n  I'm sorry, Linamani.   - Biswajit Das\n")
            sys.stdout.flush()
            time.sleep(1 / 20)
    except KeyboardInterrupt:
        pass
    finally:
        sys.stdout.write("\x1b[?25h\x1b[0m\n")


def save_gif(cells, cols, rows, path, secs=9, fps=15):
    cw, ch = 7, 13
    try:
        font = ImageFont.truetype("consola.ttf", 12)
    except OSError:
        try:
            font = ImageFont.truetype("DejaVuSansMono.ttf", 12)
        except OSError:
            font = ImageFont.load_default()
    imgs = []
    for i in range(secs * fps):
        t = i / fps
        im = Image.new("RGB", (cols * cw, rows * ch + 40), (10, 7, 9))
        d = ImageDraw.Draw(im)
        for y, row in enumerate(frame(cells, cols, rows, t)):
            for x, c in enumerate(row):
                if c:
                    d.text((x * cw, y * ch), c[0], fill=c[1], font=font)
        d.text((10, rows * ch + 12), "I'm sorry, Linamani.   - Biswajit Das", fill=(245, 184, 46), font=font)
        imgs.append(im.quantize(128))
    imgs[0].save(path, save_all=True, append_images=imgs[1:], duration=int(1000 / fps), loop=0)
    print("saved", path)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", default="public/linamani/linamani.png")
    ap.add_argument("--cols", type=int, default=90)
    ap.add_argument("--gif")
    a = ap.parse_args()
    random.seed(1)
    im, cols, rows = load(a.image, a.cols)
    cells = cell_tables(im, cols, rows)
    save_gif(cells, cols, rows, a.gif) if a.gif else play(cells, cols, rows)
