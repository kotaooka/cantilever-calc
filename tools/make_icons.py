from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'icons'
BG = (29, 92, 150)
WHITE = (255, 255, 255)
SOFT = tuple(round(255 * 0.55 + c * 0.45) for c in BG)


def draw(size, maskable=False):
    s = 4 * size
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable:
        d.rectangle([0, 0, s, s], fill=BG)
        k = 0.78
    else:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=s * 96 / 512, fill=BG)
        k = 1.0
    u = s / 512 * k
    o = s / 2 - 256 * u

    def P(x, y):
        return (o + x * u, o + y * u)

    def box(x0, y0, x1, y1):
        return [P(x0, y0), P(x1, y1)]

    def circle(cx, cy, r, fill):
        d.ellipse(box(cx - r, cy - r, cx + r, cy + r), fill=fill)

    def seg(x0, y0, x1, y1, w, fill):
        d.line([P(x0, y0), P(x1, y1)], fill=fill, width=round(w * u))
        for x, y in ((x0, y0), (x1, y1)):
            circle(x, y, w / 2, fill)

    d.rounded_rectangle(box(88, 196, 128, 386), radius=6 * u, fill=WHITE)
    for x in range(128, 404, 28):
        d.line([P(x, 300), P(min(x + 14, 404), 300)], fill=SOFT, width=round(10 * u))
    d.rounded_rectangle(box(360, 326, 440, 386), radius=6 * u, fill=SOFT)
    pts = []
    for i in range(41):
        t = i / 40
        x = (1 - t) ** 3 * 128 + 3 * (1 - t) ** 2 * t * 230 + 3 * (1 - t) * t * t * 330 + t ** 3 * 400
        y = (1 - t) ** 3 * 300 + 3 * (1 - t) ** 2 * t * 300 + 3 * (1 - t) * t * t * 290 + t ** 3 * 236
        pts.append((x, y))
    for a, b in zip(pts, pts[1:]):
        seg(a[0], a[1], b[0], b[1], 26, WHITE)
    seg(400, 96, 400, 190, 20, WHITE)
    seg(372, 164, 400, 194, 20, WHITE)
    seg(428, 164, 400, 194, 20, WHITE)
    return im.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
draw(512).save(OUT / 'icon-512.png')
draw(192).save(OUT / 'icon-192.png')
draw(512, maskable=True).save(OUT / 'icon-maskable-512.png')
im = draw(180)
bg = Image.new('RGBA', im.size, BG + (255,))
bg.alpha_composite(im)
bg.convert('RGB').save(OUT / 'apple-touch-icon.png')
