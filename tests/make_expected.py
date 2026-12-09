import json
import random
from decimal import Decimal as D, getcontext
from pathlib import Path

getcontext().prec = 50

OUT = Path(__file__).resolve().parent / 'expected.json'
GF = D('0.00980665')


def spring(E, b, h, L):
    I = b * h ** 3 / 12
    return I, 3 * E * I / L ** 3


def bounds(E, b, h, L, th, pe, tl):
    _, kmin = spring(E * (1 - pe / 100), b, h - th, L + tl)
    _, kmax = spring(E * (1 + pe / 100), b, h + th, L - tl)
    return kmin, kmax


def half_pct(lo, hi, mid):
    return (hi - lo) / 2 / mid * 100


def forward(E, b, h, L, d, th, pe, tl):
    I, k = spring(E, b, h, L)
    P = k * d
    M = P * L
    sigma = 6 * P * L / (b * h * h)
    kmin, kmax = bounds(E, b, h, L, th, pe, tl)
    _, kh1 = spring(E, b, h - th, L)
    _, kh2 = spring(E, b, h + th, L)
    _, kl1 = spring(E, b, h, L + tl)
    _, kl2 = spring(E, b, h, L - tl)
    return {
        'I': I, 'k': k, 'P': P, 'Pgf': P / GF, 'd': d, 'M': M, 'sigma': sigma, 'eps': sigma / E,
        'kMin': kmin, 'kMax': kmax, 'lo': kmin * d, 'hi': kmax * d,
        'cH': half_pct(kh1, kh2, k), 'cE': pe, 'cL': half_pct(kl1, kl2, k),
    }


def inverse(E, b, h, L, P, th, pe, tl):
    I, k = spring(E, b, h, L)
    d = P / k
    M = P * L
    sigma = 6 * P * L / (b * h * h)
    kmin, kmax = bounds(E, b, h, L, th, pe, tl)
    _, kh1 = spring(E, b, h - th, L)
    _, kh2 = spring(E, b, h + th, L)
    _, kl1 = spring(E, b, h, L + tl)
    _, kl2 = spring(E, b, h, L - tl)
    return {
        'I': I, 'k': k, 'P': P, 'Pgf': P / GF, 'd': d, 'M': M, 'sigma': sigma, 'eps': sigma / E,
        'kMin': kmin, 'kMax': kmax, 'lo': P / kmax, 'hi': P / kmin,
        'cH': half_pct(P / kh2, P / kh1, d), 'cE': half_pct(P / (k * (1 + pe / 100)), P / (k * (1 - pe / 100)), d),
        'cL': half_pct(P / kl2, P / kl1, d),
    }


def main():
    rnd = random.Random(20261209)
    cases = [
        ('2350', '10', '1', '30', '0.5', '0.10879629629629630', '0.05', '10', '0.5'),
        ('1480', '25', '2', '80', '1.2', '0.5', '0', '0', '0'),
        ('8800', '5', '0.8', '12', '0.05', '2', '0.02', '5', '0.1'),
        ('900', '40', '3', '150', '3', '1.5', '0.15', '20', '2'),
        ('3800', '2', '0.3', '6', '0.01', '0.01', '0.01', '3', '0.05'),
    ]
    while len(cases) < 30:
        E = rnd.choice(['850', '1000', '1480', '1850', '2200', '2350', '2900', '3300', '6500', '8800'])
        b = rnd.choice(['1', '3.5', '10', '20', '45.2', '100'])
        h = rnd.choice(['0.2', '0.5', '1', '1.6', '2.5', '4'])
        L = rnd.choice(['8', '15', '30', '42.5', '80', '200'])
        d = rnd.choice(['0.01', '0.1', '0.35', '1', '2.5'])
        P = rnd.choice(['0.001', '0.05', '0.3', '2', '15'])
        th = str(D(rnd.choice(['0', '1', '3', '5', '10'])) * D(h) / 100)
        pe = rnd.choice(['0', '5', '10', '20'])
        tl = str(D(rnd.choice(['0', '1', '2', '5'])) * D(L) / 100)
        cases.append((E, b, h, L, d, P, th, pe, tl))

    out = []
    for c in cases:
        E, b, h, L, d, P, th, pe, tl = (D(x) for x in c)
        f = forward(E, b, h, L, d, th, pe, tl)
        i = inverse(E, b, h, L, P, th, pe, tl)
        keys = ['E', 'b', 'h', 'L', 'd', 'P', 'th', 'pe', 'tl']
        out.append({
            'in': {k: float(v) for k, v in zip(keys, c)},
            'forward': {k: float(v) for k, v in f.items()},
            'inverse': {k: float(v) for k, v in i.items()},
        })
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(out)} cases -> {OUT.name}')


if __name__ == '__main__':
    main()
