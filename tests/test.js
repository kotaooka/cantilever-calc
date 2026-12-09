const assert = require('assert');
const path = require('path');
const C = require('../js/cantilever.js');

let passed = 0;
let maxRel = 0;
const fails = [];
function test(name, fn) {
  try { fn(); passed++; } catch (e) { fails.push(`${name}: ${e.message}`); }
}
function near(actual, want, what, tol = 1e-12) {
  const scale = Math.max(Math.abs(want), 1e-300);
  const rel = Math.abs(actual - want) / scale;
  if (want !== 0) maxRel = Math.max(maxRel, rel);
  if (!(rel <= tol)) throw new Error(`${what}: ${actual} != ${want} (rel ${rel})`);
}

test('手計算：PC 2350 MPa・幅10・厚さ1・距離30 mm でそり0.5 mm を押す力は 0.1087962963 N', () => {
  const r = C.forward({ E: 2350, b: 10, h: 1, L: 30, d: 0.5, th: 0, pe: 0, tl: 0 });
  near(r.I, 10 / 12, 'I');
  near(r.k, 0.21759259259259259, 'k');
  near(r.P, 0.10879629629629630, 'P');
  near(r.M, 3.263888888888889, 'M');
  near(r.sigma, 1.9583333333333333, 'sigma');
  near(r.eps, 1.9583333333333333 / 2350, 'eps');
});

const expected = require('./expected.json');
expected.forEach((c, i) => {
  const x = c.in;
  test(`そり量から力（Python の decimal と照合） #${i}`, () => {
    const r = C.forward({ E: x.E, b: x.b, h: x.h, L: x.L, d: x.d, th: x.th, pe: x.pe, tl: x.tl });
    for (const k of Object.keys(c.forward)) near(r[k], c.forward[k], `forward.${k}`);
  });
  test(`力からそり量（Python の decimal と照合） #${i}`, () => {
    const r = C.inverse({ E: x.E, b: x.b, h: x.h, L: x.L, P: x.P, th: x.th, pe: x.pe, tl: x.tl });
    for (const k of Object.keys(c.inverse)) near(r[k], c.inverse[k], `inverse.${k}`);
  });
});
test('そり量から力を出し、その力からそり量を出すと元に戻る', () => {
  const a = C.forward({ E: 2900, b: 12, h: 1.6, L: 45, d: 0.73, th: 0.05, pe: 10, tl: 1 });
  const b = C.inverse({ E: 2900, b: 12, h: 1.6, L: 45, P: a.P, th: 0.05, pe: 10, tl: 1 });
  near(b.d, 0.73, 'd');
  near(b.lo * a.kMax, a.P, '最小のそり量 × 最大のばね定数 = 力');
});
test('ばらつきが 0 なら範囲は公称値と同じ', () => {
  const a = C.forward({ E: 2350, b: 10, h: 1, L: 30, d: 0.5, th: 0, pe: 0, tl: 0 });
  assert.strictEqual(a.lo, a.P); assert.strictEqual(a.hi, a.P);
  const b = C.inverse({ E: 2350, b: 10, h: 1, L: 30, P: 0.2, th: 0, pe: 0, tl: 0 });
  assert.strictEqual(b.lo, b.d); assert.strictEqual(b.hi, b.d);
});
test('ひずみは弾性率によらず 3hδ/(2L²)', () => {
  [850, 2350, 8800].forEach(E => near(C.forward({ E, b: 10, h: 1, L: 30, d: 0.5, th: 0, pe: 0, tl: 0 }).eps, 3 * 1 * 0.5 / (2 * 900), `eps E=${E}`));
});
test('1 gf = 0.00980665 N（標準重力加速度 の標準重力加速度）', () => {
  near(C.forward({ E: 2350, b: 10, h: 1, L: 30, d: 0.5, th: 0, pe: 0, tl: 0 }).Pgf, 0.10879629629629630 / 0.00980665, 'gf');
});

const OK = { E: '2350', b: '10', h: '1', L: '30', d: '0.5', P: '0.1', unit: 'N', th: '0.05', pe: '10', tl: '0.5' };
test('正しい入力は数値で返る', () => {
  const v = C.validate(OK, 'forward');
  assert.strictEqual(v.ok, true);
  assert.deepStrictEqual(v.values, { E: 2350, b: 10, h: 1, L: 30, d: 0.5, th: 0.05, pe: 10, tl: 0.5 });
});
test('力を gf で入れると N に直して返す', () => {
  const v = C.validate(Object.assign({}, OK, { P: '10', unit: 'gf' }), 'inverse');
  assert.strictEqual(v.ok, true);
  near(v.values.P, 0.0980665, 'P');
});
test('全角の数字・小数点を読める', () => {
  const v = C.validate(Object.assign({}, OK, { h: '１．６' }), 'forward');
  assert.strictEqual(v.values.h, 1.6);
});
[
  ['空', { E: '' }, 'E'],
  ['文字', { b: 'abc' }, 'b'],
  ['コンマは小数点として読まない', { h: '1,5' }, 'h'],
  ['板厚が 0', { h: '0' }, 'h'],
  ['距離が負', { L: '-30' }, 'L'],
  ['そり量が 0', { d: '0' }, 'd'],
  ['そり量が距離以上', { d: '30' }, 'd'],
  ['弾性率が 1000000 MPa 以上', { E: '1e6' }, 'E'],
  ['寸法が 100000 mm 以上', { b: '100000' }, 'b'],
  ['板厚のばらつきが板厚以上', { th: '1' }, 'th'],
  ['弾性率のばらつきが 100% 以上', { pe: '100' }, 'pe'],
  ['距離のばらつきが距離以上', { tl: '30' }, 'tl'],
  ['ばらつきが負', { th: '-0.1' }, 'th'],
  ['大きすぎて計算できない数値', { E: '1e400' }, 'E'],
].forEach(([name, patch, field]) => test(`不正な入力：${name}`, () => {
  const v = C.validate(Object.assign({}, OK, patch), 'forward');
  assert.strictEqual(v.ok, false);
  assert.ok(v.errors[field], `${field} に理由がない`);
}));
test('力からそり量では力を見て、そり量は見ない', () => {
  assert.strictEqual(C.validate(Object.assign({}, OK, { d: '' }), 'inverse').ok, true);
  const v = C.validate(Object.assign({}, OK, { P: '0' }), 'inverse');
  assert.strictEqual(v.ok, false); assert.ok(v.errors.P);
});
test('力からそり量で、求めたそり量が距離以上なら計算結果を出さない', () => {
  const v = C.validate(Object.assign({}, OK, { P: '1000' }), 'inverse');
  assert.strictEqual(v.ok, true);
  const r = C.inverse(Object.assign({}, v.values));
  assert.ok(C.notes(v.values, r).includes('tooLarge'));
});
test('注意：δ/L が 0.1 を超えると大きなたわみ、L/h が 10 未満だと短い梁', () => {
  assert.deepStrictEqual(C.notes({ L: 30, h: 1 }, { d: 3 }), []);
  assert.deepStrictEqual(C.notes({ L: 30, h: 1 }, { d: 3.01 }), ['large']);
  assert.deepStrictEqual(C.notes({ L: 9.9, h: 1 }, { d: 0.1 }), ['short']);
});
test('注意：ばらつきの範囲の端でそり量が最短の距離以上になる', () => {
  assert.ok(C.notes({ L: 30, h: 1, tl: 0 }, { d: 27.7, lo: 20.7, hi: 37.7 }, 'inverse').includes('rangeOver'));
  assert.ok(!C.notes({ L: 30, h: 1, tl: 0 }, { d: 2, lo: 1.5, hi: 2.5 }, 'inverse').includes('rangeOver'));
  assert.ok(C.notes({ L: 30, h: 1, tl: 29.9 }, { d: 0.5, lo: 1, hi: 2 }, 'forward').includes('rangeOver'));
  assert.ok(!C.notes({ L: 30, h: 1, tl: 0.5 }, { d: 0.5, lo: 1, hi: 2 }, 'forward').includes('rangeOver'));
});
test('入力の理由の文に「支点」を使わず、力の上限は gf でも分かる', () => {
  const v = C.validate(Object.assign({}, OK, { d: '30', tl: '30' }), 'forward');
  assert.ok(!/支点/.test(v.errors.d) && !/支点/.test(v.errors.tl));
  const g = C.validate(Object.assign({}, OK, { P: '200000000', unit: 'gf' }), 'inverse');
  assert.ok(/gf/.test(g.errors.P));
});
test('距離がちょうど板厚の10倍なら短い梁の注意を出さない', () => {
  assert.ok(!C.notes({ L: 2.3, h: 0.23 }, { d: 0.1 }).includes('short'));
});
test('対応表はそり量の 0.2・0.5・1・1.5・2 倍', () => {
  const v = C.validate(OK, 'forward').values;
  const rows = C.table(v, 0.5);
  assert.deepStrictEqual(rows.map(r => r.d), [0.1, 0.25, 0.5, 0.75, 1]);
  near(rows[4].P, 2 * 0.10879629629629630, 'P×2');
  assert.strictEqual(rows[2].hit, true);
});

const M = require('../js/materials.js');
const SOURCE_E = {
  pc: 2340, abs: 2200, 'pp-homo': 1480, 'pp-block': 1000, pom: 2500, 'pa6-dry': 2850, 'pa6-cond': 900,
  'pa66-dry': 2900, pbt: 2400, pmma: 3300, ps: 2900, hips: 1850, pcabs: 2300, mppe: 2200,
  'pa66-gf30-dry': 8600, 'pa66-gf30-cond': 6500, 'pbt-gf30': 8800, peek: 3800,
};
test('材料の曲げ弾性率が出典の値と一致する', () => {
  assert.deepStrictEqual(Object.keys(SOURCE_E).sort(), M.MATERIALS.map(m => m.id).sort());
  M.MATERIALS.forEach(m => assert.strictEqual(m.E, SOURCE_E[m.id], m.id));
});
M.MATERIALS.forEach(m => test(`材料 ${m.id} に名前と出典がある`, () => {
  assert.ok(m.name, '名前');
  assert.ok(m.src && m.src.title && /^https:\/\//.test(m.src.url) && m.src.std && m.src.cond, '出典');
}));

const fs = require('fs');
const EN = require('../tools/make-en.js');
const { scan } = require('../tools/i18n-scan.js');
const DICT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'i18n', 'en.json'), 'utf8'));
const built = EN.build();
const onDisk = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const visible = html => html.replace(/<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<script(?! type="application\/ld\+json")[\s\S]*?<\/script>/g, '');
test('英語版：index.html の文に全部訳がある', () => assert.deepStrictEqual(built.missing, []));
test('英語版：en/index.html が作り直されている', () => assert.strictEqual(onDisk('en/index.html'), built.html));
test('英語版：js/i18n-en.js が作り直されている', () => assert.strictEqual(onDisk('js/i18n-en.js'), built.js));
test('英語版：en/manifest.webmanifest が作り直されていて、英語で英語版を開く', () => {
  assert.strictEqual(onDisk('en/manifest.webmanifest'), built.manifest);
  const m = JSON.parse(built.manifest);
  assert.strictEqual(m.lang, 'en');
  assert.ok(!EN.JA.test(m.name + m.short_name + m.description));
  assert.ok(built.html.includes('<link rel="manifest" href="manifest.webmanifest">'));
});
test('英語版：en/index.html に日本語が残っていない（言語のリンクを除く）', () => {
  const left = visible(built.html).replace('>日本語</a>', '></a>').split('\n').filter(l => EN.JA.test(l));
  assert.deepStrictEqual(left, []);
});
const lits = scan();
test('英語版：JS のテンプレート文字列に日本語を直接書かない', () => assert.deepStrictEqual(lits.templates.map(t => t.text), []));
test('英語版：JS の日本語の文に全部訳がある', () => {
  const miss = [...new Set(lits.strings.filter(s => EN.JA.test(s.text) && !(s.text in DICT)).map(s => s.text))];
  assert.deepStrictEqual(miss, []);
});
test('英語版：使っていない訳が無い', () => {
  const used = new Set([...built.used, ...lits.strings.map(s => s.text)]);
  assert.deepStrictEqual(Object.keys(DICT).filter(k => !used.has(k)), []);
});
test('英語版：訳に日本語が混ざらず、{0} などの差し込みが原文と同じ', () => {
  for (const [k, v] of Object.entries(DICT)) {
    assert.ok(!EN.JA.test(v), `日本語が残る：${v}`);
    const ph = s => (s.match(/\{\d+\}/g) || []).sort().join();
    assert.strictEqual(ph(v), ph(k), `差し込みが違う：${k}`);
  }
});
test('英語版：t() が訳と差し込みを返す', () => {
  global.I18N_EN = DICT;
  global.document = { documentElement: { lang: 'en' } };
  delete require.cache[require.resolve('../js/i18n.js')];
  require('../js/i18n.js');
  assert.strictEqual(global.I18N.t('力{0} N（{1} gf）', '0.1', '10.20'), 'Force 0.1 N (10.20 gf)');
  assert.strictEqual(global.I18N.t('PEEK'), 'PEEK');
  global.document.documentElement.lang = 'ja';
  delete require.cache[require.resolve('../js/i18n.js')];
  require('../js/i18n.js');
  assert.strictEqual(global.I18N.t('力{0} N（{1} gf）', '0.1', '10.20'), '力0.1 N（10.20 gf）');
  delete global.document; delete global.I18N; delete global.I18N_EN;
});


const total = passed + fails.length;
console.log(`${passed}/${total} 合格（独立した実装との照合 ${expected.length} 組 × 2、最大の相対差 ${maxRel.toExponential(2)}）`);
if (fails.length) { fails.forEach(f => console.log('✕ ' + f)); process.exit(1); }
