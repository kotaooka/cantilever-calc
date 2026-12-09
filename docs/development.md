# 開発者向け情報（cantilever-calc）

利用者向けの説明は [README.md](../README.md)、仕様は [SPEC.md](../SPEC.md) にあります。

## ファイル構成

```
index.html             画面（スタイルを含む）。日本語版
en/index.html          英語版の画面。tools/make-en.js が index.html と i18n/en.json から作る（手で直さない）
i18n/en.json           英語の訳（日本語の文 → 英語の文の辞書）
js/i18n.js             画面の文を <html lang> に合わせて訳す I18N.t()。{0} などに値を差し込む
js/i18n-en.js          英語の辞書（window.I18N_EN）。tools/make-en.js が作る（手で直さない）
js/materials.js        材料の曲げ弾性率と出典（資料名・URL・試験規格・条件）。Node でも読み込み可
js/cantilever.js       計算（ばね定数、力とそり量、曲げ応力とひずみ、ばらつきの範囲、対応表、入力の読み取りと検査、注意の判定）。Node でも読み込み可
js/app.js              画面処理（入力、主な結果、計算の内訳、横から見た図、そり量と力の図、対応表、注意、コピー、テーマ、入力の保存、Service Worker の登録）
sw.js                  オフライン用のキャッシュ処理（Service Worker）
manifest.webmanifest   アプリとして追加するための設定
en/manifest.webmanifest 英語版をアプリとして追加するための設定。tools/make-en.js が作る（手で直さない）
og.png / og-en.png     SNS 共有用の画像（tools/make_og.py で作る。英語は --en）
README.en.md           英語の README
icons/                 アプリアイコン（tools/make_icons.py で作る。元の図は design/icon.svg）
docs/screenshots/      README 用のスクリーンショット（tools/screenshots.py で撮る）
tests/test.js          検算テスト
tests/make_expected.py 独立した実装（Python の decimal で 50 桁）で期待値 tests/expected.json を作る
scripts/               漏れの検査（check-leaks.py）と画面の自動検査（check-web.mjs）
design/                合意したデザイン案とアイコン案
.github/workflows/     push 時の自動テストとセキュリティ検査
```

## 単位

- 寸法は mm、弾性率と応力は MPa（N/mm²）、力は N（画面では gf も出す。1 gf = 0.00980665 N）
- ばね定数は N/mm、曲げモーメントは N·mm、ひずみは画面では %
- 弾性率のばらつきは ±%、板厚と距離のばらつきは ±mm

## 実装のメモ

- 入力は全角の数字・小数点・マイナス（−・－・ー）も読む（`Cantilever.parseNum`）
- 力の単位を gf にしたときは、検査の段階で N に直してから計算する
- 材料の弾性率を書き換えると、材料は「任意の値」に変わる
- ばらつきの範囲は、ばね定数が最小・最大になる組み合わせ（E−・h−・L+ と E+・h+・L−）で出す。どの入力についても k は単調なので、これが全部の組み合わせの最小・最大になる
- 求めたそり量が距離以上になるとき（力からそり量）は結果を出さない

## コードの根拠

| 箇所 | 根拠 |
|---|---|
| P = 3EIδ / L³、I = bh³/12 | 片持ち梁の先端に集中荷重を受けるときの小さなたわみの梁の式（材料力学の教科書の式） |
| σ = 6PL / (bh²) | 根元の曲げモーメント M = PL を断面係数 bh²/6 で割ったもの |
| 1 gf = 0.00980665 N | 標準重力加速度 9.80665 m/s²（第3回国際度量衡総会、1901年） |
| 弾性率の値 | `js/materials.js` の各 `src`（資料名・URL・試験規格・条件） |
| そり量が距離の10%を超えたら注意 | このツールで決めた目安。小さなたわみの式からのずれが目立ち始める範囲として |
| 距離が板厚の10倍より短ければ注意 | このツールで決めた目安。せん断変形と根元の固定のゆるみが無視できなくなる範囲として |
| 入力の上限（弾性率 1000000 MPa 未満、寸法 100000 mm 未満、力 1000000 N 未満） | 計算できない値（無限大）を防ぐための、このツールの上限 |

## 材料を足すとき

- 値はメーカーの技術資料（メーカーのサイトにあるもの）から取る。資料名・URL・試験規格・条件を `src` に書く。公式の資料で確かめられない値は載せない
- `tests/test.js` の `SOURCE_E` に、出典と突き合わせた値を写す
- README の「計算の定義」の材料の表を直し、規格の照合役のエージェントに出典と突き合わせてもらう

## 更新して公開するとき

- GitHub Pages は main ブランチのルートを公開しています
- 公開しているファイルを変えたら `sw.js` の `VERSION` を上げる。新しいファイルは `ASSETS` に足す

## 英語版

- 画面の文を変えたら、`i18n/en.json` に訳を足して `node tools/make-en.js` を実行する。訳が無い文があると、一覧を出して終了コード 1 で止まる
- `js/` の画面の文は `t('日本語の文')` で囲む。値は `t('力{0} N（{1} gf）', p, g)` のように `{0}` で差し込む（テンプレート文字列に日本語を直接書かない）
- 英語は数値と単位の間を空け（`0.1 N`）、生成のときに改行しない空白（U+00A0）に置き換える
- `node tests/test.js` が、訳の漏れ・使っていない訳・生成したファイルの食い違い・英語版に残った日本語・`{0}` の不一致を確かめる
- 画面の動作は `node tools/check-en.js`（Playwright。`npm i --no-save playwright` で入れる）で確かめる。日本語版と英語版に同じ入力を入れて数値が一致すること、全部の材料・2 つのモード・不正な入力・ボタンのあとで英語版に日本語が残らないこと、言語のリンク

## テスト

```
node tests/test.js    # 不一致があれば終了コード 1
```

期待値を作り直すとき（計算の条件を足したときだけ）：

```
python tests/make_expected.py
```

## 画像を作り直すとき

Python 3.11 以上で、`pip install playwright pillow` と `python -m playwright install chromium` を済ませておく。

```
python tools/make_icons.py            # icons/
python tools/make_og.py               # og.png（BIZ UDPゴシックの TTF のフォルダを引数で指定できる）
python tools/make_og.py --en          # og-en.png
python tools/screenshots.py fonts     # docs/screenshots/（英語版の en-*.png も撮る。fonts は @fontsource の字体を置いたフォルダ）
```

`fonts/` は `npm pack @fontsource/biz-udpgothic @fontsource/ibm-plex-mono` を展開して置く（git には入れない）。
