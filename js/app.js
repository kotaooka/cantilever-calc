(function () {
  const $ = id => document.getElementById(id);
  const t = I18N.t;
  const BASE = new URL('..', document.currentScript.src);
  const KEY = 'cantilever-calc-inputs';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } },
  };
  function toast(m) { const el = $('toast'); el.textContent = m; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { el.hidden = true; }, 2200); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const C = Cantilever;
  const MATS = Materials.MATERIALS;
  const byId = id => MATS.find(m => m.id === id);
  const CUSTOM = 'custom';
  const FIELDS = ['E', 'h', 'b', 'L', 'd', 'P', 'th', 'pe', 'tl'];
  const EXAMPLE_MAT = byId('pc') ? 'pc' : (MATS[0] ? MATS[0].id : CUSTOM);
  const example = () => ({
    mode: 'forward', mat: EXAMPLE_MAT, E: EXAMPLE_MAT === CUSTOM ? '2340' : String(byId(EXAMPLE_MAT).E),
    h: '1', b: '10', L: '30', d: '0.5', P: '0.1', unit: 'N', th: '0.05', pe: '10', tl: '0.5',
  });
  const blank = () => ({ mode: 'forward', mat: CUSTOM, E: '', h: '', b: '', L: '', d: '', P: '', unit: 'N', th: '0', pe: '0', tl: '0' });

  let st = Object.assign(example(), store.get() || {});
  if (st.mode !== 'forward' && st.mode !== 'inverse') st.mode = 'forward';
  if (st.unit !== 'N' && st.unit !== 'gf') st.unit = 'N';
  if (st.mat !== CUSTOM && (!byId(st.mat) || C.parseNum(st.E) !== byId(st.mat).E)) st.mat = CUSTOM;

  const sel = $('mat');
  sel.innerHTML = MATS.map(m => `<option value="${m.id}">${esc(t('{0}　{1} MPa', t(m.name), m.E))}</option>`).join('')
    + `<option value="${CUSTOM}">${esc(t('任意の値'))}</option>`;

  function fill() {
    FIELDS.forEach(f => { $(f).value = st[f] ?? ''; });
    sel.value = st.mat;
  }

  const fix = (v, n) => {
    const s = Math.abs(v).toFixed(n);
    return (v < 0 && Number(s) !== 0 ? '−' : '') + s;
  };
  const sig = (v, n) => {
    if (v === 0 || !Number.isFinite(v)) return fix(v, 0);
    const dp = Math.max(0, Math.min(12, n - 1 - Math.floor(Math.log10(Math.abs(v)))));
    return fix(v, dp);
  };
  const num = v => String(Number(v.toPrecision(12)));
  const N4 = v => sig(v, 4);
  const gf = v => { const g = v / C.GF; return g === 0 || Math.abs(g) >= 0.01 ? fix(g, 2) : sig(g, 3); };
  const mm = v => fix(v, 3);

  let copyRows = [];

  function showSource() {
    const m = byId(st.mat);
    if (!m) { $('src').textContent = t('曲げ弾性率は、使う材料のグレードの資料の値を入れてください。'); return; }
    const s = m.src;
    $('src').innerHTML = `${esc(t('出典：'))}<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(t(s.title))}</a>${esc(t('（{0}・{1}）', s.std, t(s.cond)))}`;
  }

  function clearOut(msg) {
    ['k1', 'k2', 'k3'].forEach(k => { $(k).textContent = '—'; });
    ['k1s', 'k2s', 'k3s'].forEach(k => { $(k).innerHTML = '&nbsp;'; });
    $('kpis').classList.add('off');
    $('msgs').innerHTML = `<div class="msg err">${esc(msg)}</div>`;
    ['res', 'notes', 'side', 'plot', 'legend', 'tbl'].forEach(k => { $(k).innerHTML = ''; });
    copyRows = [];
  }

  function render() {
    const inv = st.mode === 'inverse';
    document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === st.mode)));
    document.querySelectorAll('#unit button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.u === st.unit)));
    $('d-f').hidden = inv;
    $('P-f').hidden = !inv;
    $('k1l').textContent = inv ? t('そり量') : t('押し付けに要る力');
    $('k1u').textContent = inv ? 'mm' : 'N';
    $('k2u').textContent = inv ? 'mm' : 'N';
    showSource();

    const v = C.validate(st, st.mode);
    FIELDS.forEach(k => {
      const e = v.errors[k];
      $(k).classList.toggle('bad', !!e);
      $(k).setAttribute('aria-invalid', String(!!e));
      $(k + '-why').textContent = e ? t(e) : '';
    });
    if (!v.ok) { clearOut(t('印の付いた欄を直すと、計算の結果を出します。')); return; }
    const x = v.values;
    const r = inv ? C.inverse(x) : C.forward(x);
    if (![r.k, r.kMin, r.kMax, r.P, r.d, r.lo, r.hi, r.sigma].every(Number.isFinite) || r.k <= 0 || r.kMin <= 0) {
      clearOut(t('値が大きすぎるか小さすぎて計算できません。寸法と弾性率を確かめてください。'));
      return;
    }
    const nt = C.notes(x, r, st.mode);
    if (nt.includes('tooLarge')) {
      clearOut(t('求めたそり量が距離L以上になり、片持ち梁の式では扱えません。力が大きすぎないか、寸法と弾性率を確かめてください。'));
      return;
    }
    $('kpis').classList.remove('off');
    $('msgs').innerHTML = '';
    if (inv) {
      $('k1').textContent = mm(r.d);
      $('k1s').textContent = t('力{0} N（{1} gf）', N4(r.P), gf(r.P));
      $('k2').textContent = t('{0}〜{1}', mm(r.lo), mm(r.hi));
      $('k2s').textContent = t('公称値から{0}%〜+{1}%', fix((r.lo / r.d - 1) * 100, 1), fix((r.hi / r.d - 1) * 100, 1));
    } else {
      $('k1').textContent = N4(r.P);
      $('k1s').textContent = t('{0} gf', gf(r.P));
      $('k2').textContent = t('{0}〜{1}', N4(r.lo), N4(r.hi));
      $('k2s').textContent = t('{0}〜{1} gf', gf(r.lo), gf(r.hi));
    }
    $('k3').textContent = fix(r.sigma, 2);
    $('k3s').textContent = t('ひずみ{0}%', fix(r.eps * 100, 3));

    const rows = [];
    const add = (name, sub, val, unit) => rows.push({ name, sub, val, unit });
    add(t('断面二次モーメント'), 'I = b h³ / 12', sig(r.I, 4), 'mm⁴');
    add(t('ばね定数'), 'k = 3 E I / L³', sig(r.k, 4), 'N/mm');
    if (inv) add(t('そり量'), 'δ = P / k', mm(r.d), 'mm');
    else add(t('押し付けに要る力'), 'P = k δ', N4(r.P), 'N');
    add(t('根元の曲げモーメント'), 'M = P L', sig(r.M, 4), 'N·mm');
    add(t('根元の曲げ応力'), 'σ = 6 P L / (b h²)', fix(r.sigma, 2), 'MPa');
    add(t('根元のひずみ'), 'ε = σ / E = 3 h δ / (2 L²)', fix(r.eps * 100, 3), '%');
    const what = inv ? t('そり量') : t('力');
    add(t('板厚のばらつきの寄与'), t('{0}が変わる幅（板厚±{1} mm）', what, num(x.th)), '±' + fix(r.cH, 1), '%');
    add(t('弾性率のばらつきの寄与'), t('{0}が変わる幅（弾性率±{1}%）', what, num(x.pe)), '±' + fix(r.cE, 1), '%');
    add(t('距離のばらつきの寄与'), t('{0}が変わる幅（距離±{1} mm）', what, num(x.tl)), '±' + fix(r.cL, 1), '%');
    add(t('ばね定数の範囲'), t('全部が不利な向きにそろったとき'), t('{0}〜{1}', sig(r.kMin, 4), sig(r.kMax, 4)), 'N/mm');
    $('res').innerHTML = rows.map(o => `<tr><th>${esc(o.name)}<small>${esc(o.sub)}</small></th><td>${esc(o.val)}<span class="u">${esc(o.unit)}</span></td></tr>`).join('');

    const notes = [['info', t('力は板厚の3乗と距離の3乗で変わります（板厚が5%ずれると力は約15%変わります）。樹脂は押し続けると力が下がり（応力緩和）、温度と吸水でも弾性率が変わるので、押す時間と温度をそろえて測ってください。')]];
    if (nt.includes('rangeOver')) notes.push(['warn', t('ばらつきの範囲の端では、そり量が最短の距離（L − 距離のばらつき）以上になり、片持ち梁の式では扱えません。範囲は目安にならないので、力とばらつきを見直してください。')]);
    if (nt.includes('large')) notes.push(['warn', t('そり量が距離の10%を超えています。式は小さなたわみを前提にしているので、結果は目安として見てください。')]);
    if (nt.includes('short')) notes.push(['warn', t('距離が板厚の10倍より短い梁です。せん断による変形と根元の固定のゆるみが効き、実際の力は計算より小さくなりやすいので、結果は目安として見てください。')]);
    if (/gf30/.test(st.mat)) notes.push(['info', t('ガラス繊維入りの値は、試験片の長さの向き（おおむね流れ方向）の値です。直角の向きはこれより低くなります。')]);
    if (/^pa6-/.test(st.mat)) notes.push(['info', t('ナイロンは吸水で弾性率が大きく下がります。使う状態に近い方（絶乾か吸湿）を選んでください。')]);
    $('notes').innerHTML = notes.map(([k, m]) => `<div class="msg ${k}">${esc(m)}</div>`).join('');

    side(x, r);
    plot(x, r);
    const tb = C.table(x, r.d).filter(o => o.d < x.L);
    $('tbl').innerHTML = `<tr><th>${esc(t('そり量（mm）'))}</th><th>${esc(t('力（N）'))}</th><th>${esc(t('力（gf）'))}</th><th>${esc(t('範囲（N）'))}</th></tr>`
      + tb.map(o => `<tr${o.hit ? ' class="hit"' : ''}><td>${mm(o.d)}</td><td>${N4(o.P)}</td><td>${gf(o.P)}</td><td>${esc(t('{0}〜{1}', N4(o.lo), N4(o.hi)))}</td></tr>`).join('');

    const m = byId(st.mat);
    copyRows = [[t('項目'), t('値'), t('単位')], [t('求めるもの'), inv ? t('力からそり量') : t('そり量から力'), ''], [t('材料'), m ? t(m.name) : t('任意の値'), ''],
      [t('曲げ弾性率'), num(x.E), 'MPa'], [t('板厚'), num(x.h), 'mm'], [t('幅'), num(x.b), 'mm'], [t('距離'), num(x.L), 'mm']];
    if (inv) copyRows.push([t('押し付け力'), num(x.P), 'N']); else copyRows.push([t('そり量'), num(x.d), 'mm']);
    copyRows.push([t('板厚のばらつき'), num(x.th), '±mm'], [t('弾性率のばらつき'), num(x.pe), '±%'], [t('距離のばらつき'), num(x.tl), '±mm']);
    if (inv) copyRows.push([t('そり量の範囲'), t('{0}〜{1}', mm(r.lo), mm(r.hi)), 'mm']);
    else copyRows.push([t('押し付けに要る力'), gf(r.P), 'gf'], [t('力の範囲'), t('{0}〜{1}', N4(r.lo), N4(r.hi)), 'N']);
    rows.forEach(o => copyRows.push([o.name, o.val.replace(/−/g, '-'), o.unit]));
  }

  function niceStep(span) {
    const raw = span / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p;
  }

  function side(x, r) {
    const W = 640, H = 210, x0 = 70, Lp = 440, yb = 138, amp = 60;
    const xe = x0 + Lp, ty = yb - amp;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('横から見た図：固定した板の先端を押してブロックに当てる'))}">`;
    s += `<rect x="${x0 - 40}" y="${yb - 46}" width="40" height="86" fill="var(--grid)" stroke="var(--line)"/>`;
    for (let i = 0; i < 6; i++) s += `<line x1="${x0 - 40}" y1="${yb - 30 + i * 14}" x2="${x0 - 28}" y2="${yb - 42 + i * 14}" stroke="var(--muted)"/>`;
    s += `<line x1="${x0}" y1="${yb}" x2="${xe}" y2="${yb}" stroke="var(--ink2)" stroke-dasharray="4 4"/>`;
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(`${(x0 + Lp * u).toFixed(1)},${(yb - amp * u * u * (3 - u) / 2).toFixed(1)}`); }
    s += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--s2)" stroke-width="7" stroke-linecap="round"/>`;
    s += `<rect x="${xe - 32}" y="${yb + 5}" width="64" height="38" fill="var(--grid)" stroke="var(--line)"/>`;
    s += `<text class="ja" x="${xe}" y="${yb + 29}" font-size="12" text-anchor="middle" fill="var(--ink2)">${esc(t('ブロック'))}</text>`;
    s += `<line x1="${xe}" y1="${ty - 66}" x2="${xe}" y2="${ty - 12}" stroke="var(--accent)" stroke-width="2.5"/><polygon points="${xe - 6},${ty - 20} ${xe + 6},${ty - 20} ${xe},${ty - 9}" fill="var(--accent)"/>`;
    s += `<text x="${xe - 10}" y="${ty - 50}" font-size="13" text-anchor="end" fill="var(--ink)">P ${esc(N4(r.P))} N</text>`;
    const dx = xe + 46;
    s += `<line x1="${dx}" y1="${ty}" x2="${dx}" y2="${yb}" stroke="var(--ink2)"/><line x1="${dx - 6}" y1="${ty}" x2="${dx + 6}" y2="${ty}" stroke="var(--ink2)"/><line x1="${dx - 6}" y1="${yb}" x2="${dx + 6}" y2="${yb}" stroke="var(--ink2)"/>`;
    s += `<text x="${dx + 10}" y="${(ty + yb) / 2 + 4}" font-size="13" fill="var(--ink)">δ ${esc(mm(r.d))}</text>`;
    const ly = yb + 60;
    s += `<line x1="${x0}" y1="${ly}" x2="${xe}" y2="${ly}" stroke="var(--ink2)"/><line x1="${x0}" y1="${ly - 6}" x2="${x0}" y2="${ly + 6}" stroke="var(--ink2)"/><line x1="${xe}" y1="${ly - 6}" x2="${xe}" y2="${ly + 6}" stroke="var(--ink2)"/>`;
    s += `<text x="${x0 + Lp / 2}" y="${ly - 6}" font-size="12" text-anchor="middle" fill="var(--ink2)">L ${esc(num(x.L))}</text>`;
    s += `<text class="ja" x="${x0 - 8}" y="${ly + 4}" font-size="12" text-anchor="end" fill="var(--ink2)">${esc(t('固定'))}</text>`;
    s += `<text class="ja" x="${x0 + Lp * 0.4}" y="${yb + 24}" font-size="12" text-anchor="middle" fill="var(--ink2)">${esc(t('反った板（縦は拡大）'))}</text></svg>`;
    $('side').innerHTML = s;
  }

  function plot(x, r) {
    const W = 640, H = 270, ml = 64, mr = 18, mt = 16, mb = 40;
    const dm = Math.max(r.d * 2, st.mode === 'inverse' ? r.hi * 1.05 : 0);
    let pm = r.kMax * dm;
    pm *= 1.06;
    const X = d => ml + d / dm * (W - ml - mr), Y = p => mt + (pm - p) / pm * (H - mt - mb);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('そり量と力の図'))}">`;
    const xs = niceStep(dm), xd = xs < 1 ? Math.min(12, Math.ceil(-Math.log10(xs) - 1e-9)) : 0;
    for (let i = 0; i <= 50; i++) {
      const d = i * xs; if (d > dm + xs * 1e-9) break;
      s += `<line x1="${X(d)}" x2="${X(d)}" y1="${mt}" y2="${H - mb}" stroke="var(--grid)"/><text x="${X(d)}" y="${H - mb + 16}" font-size="11" text-anchor="middle" fill="var(--muted)">${fix(d, xd)}</text>`;
    }
    const ys = niceStep(pm), yd = ys < 1 ? Math.min(12, Math.ceil(-Math.log10(ys) - 1e-9)) : 0;
    for (let i = 0; i <= 50; i++) {
      const p = i * ys; if (p > pm + ys * 1e-9) break;
      s += `<line x1="${ml}" x2="${W - mr}" y1="${Y(p)}" y2="${Y(p)}" stroke="var(--grid)"/><text x="${ml - 6}" y="${Y(p) + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${fix(p, yd)}</text>`;
    }
    s += `<polygon points="${X(0)},${Y(0)} ${X(dm)},${Y(r.kMax * dm)} ${X(dm)},${Y(r.kMin * dm)}" fill="var(--accent)" fill-opacity=".16"/>`;
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(dm)}" y2="${Y(r.k * dm)}" stroke="var(--accent)" stroke-width="2.5"/>`;
    const st0 = st.mode === 'inverse';
    if (st0) s += `<line x1="${X(r.lo)}" x2="${X(r.hi)}" y1="${Y(r.P)}" y2="${Y(r.P)}" stroke="var(--s2)" stroke-width="1.5"/>`;
    else s += `<line x1="${X(r.d)}" x2="${X(r.d)}" y1="${Y(r.hi)}" y2="${Y(r.lo)}" stroke="var(--s2)" stroke-width="1.5"/>`;
    s += `<circle cx="${X(r.d)}" cy="${Y(r.P)}" r="5" fill="var(--s2)"/><text x="${X(r.d) + 10}" y="${Y(r.P) + 20}" font-size="12" fill="var(--ink)">${esc(mm(r.d))} mm  ${esc(N4(r.P))} N</text>`;
    s += `<text class="ja" x="${(W + ml) / 2}" y="${H - 6}" font-size="11" text-anchor="middle" fill="var(--ink2)">${esc(t('そり量（mm）'))}</text>`;
    s += `<text class="ja" x="14" y="${(H - mb) / 2 + mt / 2}" font-size="11" fill="var(--ink2)" transform="rotate(-90 14 ${(H - mb) / 2 + mt / 2})" text-anchor="middle">${esc(t('力（N）'))}</text></svg>`;
    $('plot').innerHTML = s;
    $('legend').innerHTML = `<span style="--c:var(--accent)">${esc(t('公称値'))}</span><span class="band" style="--c:color-mix(in srgb, var(--accent) 30%, transparent)">${esc(t('ばらつきの範囲'))}</span><span style="--c:var(--s2)">${esc(t('入力の点と範囲'))}</span>`;
  }

  function save() { store.set(st); }

  FIELDS.forEach(f => $(f).addEventListener('input', () => {
    st[f] = $(f).value;
    if (f === 'E' && st.mat !== CUSTOM) {
      const m = byId(st.mat);
      if (!m || C.parseNum(st.E) !== m.E) { st.mat = CUSTOM; sel.value = CUSTOM; }
    }
    save(); render();
  }));
  sel.addEventListener('change', () => {
    st.mat = sel.value;
    const m = byId(st.mat);
    if (m) { st.E = String(m.E); $('E').value = st.E; }
    save(); render();
    if (!m) $('E').focus();
  });
  document.querySelectorAll('#mode button').forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.m; save(); render(); }));
  document.querySelectorAll('#unit button').forEach(b => b.addEventListener('click', () => {
    const u = b.dataset.u;
    if (u === st.unit) return;
    const p = C.parseNum(String(st.P ?? '').trim());
    if (Number.isFinite(p) && p > 0) { st.P = String(Number((u === 'gf' ? p / C.GF : p * C.GF).toPrecision(6))); $('P').value = st.P; }
    st.unit = u; save(); render();
  }));
  $('example').addEventListener('click', () => { st = example(); save(); fill(); render(); toast(t('例の値を入れました')); });
  $('reset').addEventListener('click', () => { st = blank(); save(); fill(); render(); toast(t('入力を消しました')); });
  $('copy').addEventListener('click', () => {
    if (!copyRows.length) { toast(t('先に正しい値を入れてください')); return; }
    const text = copyRows.map(r => r.join('\t')).join('\n');
    const done = () => toast(t('コピーしました。Excelに貼り付けられます'));
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } if (ok) done(); else toast(t('コピーできませんでした'));
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });

  const THEMES = ['auto', 'light', 'dark'], THEME_LABEL = { auto: t('表示：自動'), light: t('表示：ライト'), dark: t('表示：ダーク') }, THEME_KEY = 'qc-workbench-theme';
  const readTheme = () => { try { const v = localStorage.getItem(THEME_KEY); return THEMES.includes(v) ? v : 'auto'; } catch (e) { return 'auto'; } };
  let theme = readTheme();
  function applyTheme(v) {
    if (v === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = v;
    $('themeBtn').textContent = THEME_LABEL[v];
  }
  $('themeBtn').addEventListener('click', () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % 3];
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { }
    applyTheme(theme);
  });
  window.addEventListener('storage', e => { if (e.key === THEME_KEY || e.key === null) { theme = readTheme(); applyTheme(theme); } });
  applyTheme(theme);

  fill(); render();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(new URL('sw.js', BASE)).then(reg => {
        reg.addEventListener('updatefound', () => {
          const w = reg.installing; if (!w) return;
          w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast(t('新しい版を取り込みました。開き直すと反映されます')); });
        });
      }).catch(() => { });
    });
  }
})();
