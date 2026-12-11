from qcw_og import EN, K, SOFT, render

OUT = "og.png"
NAME = ["片持ち梁", "たわみ計算機"]
SUBTITLE = ["樹脂のそり量と押し付け力を", "相互に換算する"]
CHIPS = [["P = 3EIδ / L³", "曲げ弾性率"], ["ばらつきの範囲", "曲げ応力"]]
FIG_W = 420
if EN:
    OUT = "og-en.png"
    NAME = ["Cantilever", "Deflection", "Calculator"]
    SUBTITLE = ["Convert between plastic warp", "and pressing force"]
    CHIPS = [["P = 3EIδ / L³", "Flexural modulus"], ["Variation range", "Stress"]]


def figure(d, font):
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


render(OUT, NAME, SUBTITLE, CHIPS, figure)
