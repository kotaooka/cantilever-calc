import math, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

# ---- ツールごとに変えるところ ----
OUT = "og.png"
NAME = ["片持ち梁", "たわみ計算機"]
SUBTITLE = ["樹脂のそり量と押し付け力を", "相互に換算する"]
CHIPS = [["P = 3EIδ / L³", "曲げ弾性率"], ["ばらつきの範囲", "曲げ応力"]]
FIG_W = 420
EN = "--en" in __import__("sys").argv
if EN:
    __import__("sys").argv.remove("--en")
    OUT = "og-en.png"
    NAME = ["Cantilever", "Deflection", "Calculator"]
    SUBTITLE = ["Convert between plastic warp", "and pressing force"]
    CHIPS = [["P = 3EIδ / L³", "Flexural modulus"], ["Variation range", "Stress"]]


def figure(d, font):
    # 横から見た片持ち梁：左の壁、反った板、先端を押す矢印、下のブロック
    x0, xe, yb, amp = 60, FIG_W, 250, 110
    d.rectangle([(x0 - 44) * K, (yb - 90) * K, x0 * K, (yb + 90) * K], fill=(255, 255, 255, 60))
    for i in range(7):
        y = yb - 80 + i * 26
        d.line([((x0 - 44) * K, (y + 20) * K), ((x0 - 24) * K, y * K)], fill=SOFT, width=2 * K)
    yy = x0
    while yy < xe:
        d.line([(yy * K, yb * K), (min(yy + 10, xe) * K, yb * K)], fill=(255, 255, 255, 110), width=2 * K)
        yy += 18
    d.rounded_rectangle([(xe - 50) * K, (yb + 12) * K, (xe + 50) * K, (yb + 72) * K], radius=6 * K, fill=(255, 255, 255, 50), outline=(255, 255, 255, 120), width=2 * K)
    pts = []
    for i in range(41):
        u = i / 40
        pts.append(((x0 + (xe - x0) * u) * K, (yb - amp * u * u * (3 - u) / 2) * K))
    d.line(pts, fill=(243, 176, 76), width=12 * K, joint="curve")
    ty = yb - amp
    d.line([(xe * K, (ty - 110) * K), (xe * K, (ty - 20) * K)], fill=(255, 255, 255), width=6 * K)
    d.polygon([((xe - 14) * K, (ty - 34) * K), ((xe + 14) * K, (ty - 34) * K), (xe * K, (ty - 12) * K)], fill=(255, 255, 255))
    lf = font("Regular", 22)
    d.text(((xe - 16) * K, (ty - 100) * K), "P", font=lf, fill=(255, 255, 255), anchor="ra")
    dx = xe + 70
    d.line([(dx * K, ty * K), (dx * K, yb * K)], fill=SOFT, width=2 * K)
    for y in (ty, yb):
        d.line([((dx - 8) * K, y * K), ((dx + 8) * K, y * K)], fill=SOFT, width=2 * K)
    d.text(((dx + 12) * K, ((ty + yb) / 2 - 12) * K), "δ", font=lf, fill=(255, 255, 255))
    d.text(((x0 + xe) / 2 * K, (yb + 40) * K), "L", font=lf, fill=SOFT, anchor="mm")


# ---- ここから下は QC Workbench の og 画像で共通（qc-workbench-new-tool の references/images.md） ----
REPO = pathlib.Path(__file__).resolve().parent.parent
FONT_DIRS = [pathlib.Path(sys.argv[1])] if len(sys.argv) > 1 else [pathlib.Path("C:/Windows/Fonts"), pathlib.Path.home() / ".fonts"]
FONT_FILES = {"Regular": ["BIZUDPGothic-Regular.ttf", "BIZ-UDGothicR.ttc"], "Bold": ["BIZUDPGothic-Bold.ttf", "BIZ-UDGothicB.ttc"]}
TOP, BOTTOM = (29, 92, 150), (26, 83, 136)
SOFT = (222, 232, 244)
K = 2
MARGIN, GAP = 72, 48


def font(weight, size):
    for d in FONT_DIRS:
        for name in FONT_FILES[weight]:
            path = d / name
            if not path.exists():
                continue
            for index in range(4):
                try:
                    f = ImageFont.truetype(str(path), size * K, index=index)
                except OSError:
                    break
                if f.getname()[0] == "BIZ UDPGothic":
                    return f
    sys.exit(f"BIZ UDPGothic（{weight}）が見つからない。フォントのフォルダを引数で指定する")


def main():
    W, H = 1200 * K, 630 * K
    im = Image.new("RGB", (W, H))
    g = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        g.line([(0, y), (W, y)], fill=tuple(round(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3)))

    left = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(left)
    d.text((0, 0), "QC Workbench", font=font("Regular", 28), fill=SOFT)
    y = 44
    for line in NAME:
        d.text((-2 * K, y * K), line, font=font("Bold", 66), fill=(255, 255, 255))
        y += 80
    y += 16
    for line in SUBTITLE:
        d.text((0, y * K), line, font=font("Regular", 27), fill=SOFT)
        y += 42
    y += 26
    pf = font("Regular", 22)
    for row in CHIPS:
        x = 0
        for name in row:
            w = d.textlength(name, font=pf) + 40 * K
            d.rounded_rectangle([x, y * K, x + w, (y + 46) * K], radius=23 * K, fill=(255, 255, 255, 28), outline=(255, 255, 255, 110), width=2 * K)
            d.text((x + 20 * K, (y + 9) * K), name, font=pf, fill=(255, 255, 255))
            x += w + 12 * K
        y += 56

    right = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    figure(ImageDraw.Draw(right), font)

    lb, rb = left.getbbox(), right.getbbox()
    M = MARGIN * K
    lx, ly = M - lb[0], (H - (lb[3] - lb[1])) // 2 - lb[1]
    rx, ry = W - M - rb[2], (H - (rb[3] - rb[1])) // 2 - rb[1]
    assert lb[2] + lx + GAP * K <= rb[0] + rx, "左の文字と右の図が近すぎる"
    assert ly + lb[1] >= M // 2, "上下の余白が狭すぎる"
    im.paste(left, (lx, ly), left)
    im.paste(right, (rx, ry), right)
    im.resize((1200, 630), Image.LANCZOS).save(REPO / OUT, optimize=True)
    print(f"{OUT} を書き出した")


if __name__ == "__main__":
    main()
