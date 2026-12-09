<div align="center">

<img src="icons/icon-512.png" width="112" alt="">

<h1>片持ち梁たわみ計算機（cantilever-calc）</h1>

<p><b>樹脂の板を片持ち梁とみなし、そり量と押し付け力を相互に換算する Web ツールです。</b><br>
板厚・弾性率・距離のばらつきで力がどれだけ変わるか、根元の曲げ応力とひずみ、そり量と力の対応表も出します。</p>

<p>
<a href="https://kotaooka.github.io/cantilever-calc/"><b>Web 版を開く</b></a> ·
<a href="https://kotaooka.github.io/qc-workbench/"><b>QC Workbench</b></a> ·
<a href="#できること"><b>できること</b></a> ·
<a href="#計算の検証"><b>計算の検証</b></a> ·
<a href="README.en.md" lang="en"><b>English</b></a>
</p>

<p>
<a href="https://github.com/kotaooka/cantilever-calc/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/kotaooka/cantilever-calc/test.yml?branch=main&style=flat&label=tests" alt="tests"></a>
<img src="https://img.shields.io/badge/PWA-offline-1d5c96?style=flat" alt="PWA offline">
<a href="LICENSE"><img src="https://img.shields.io/github/license/kotaooka/cantilever-calc?style=flat&color=1d5c96" alt="License"></a>
</p>

<p>
<img src="docs/screenshots/main.png" width="800" alt="画面：PCの板（厚さ1 mm・幅10 mm・距離30 mm）のそり0.5 mmを押し付けるのに要る力と、横から見た図、そり量と力の図">
</p>

</div>

- インストールは不要で、ブラウザで開くだけで使えます
- **入力したデータやファイルは、この端末の外に送りません**。計算はすべてブラウザの中で行います
- 画面の字体（BIZ UDPゴシック・IBM Plex Mono）は Google Fonts から読み込むため、開いたときに Google のサーバーへ接続します
- 入力した値はこの端末のブラウザに自動で保存し、次に開いたときに続きから使えます
- 一度開けば**オフラインでも動きます**。スマートフォンやPCにアプリとして追加することもできます
- 英語版（[English](https://kotaooka.github.io/cantilever-calc/en/)）もあります。画面の右上のリンクで切り替えます

<p>
<img src="docs/screenshots/inverse.png" width="560" alt="力からそり量を求めるモード">
<img src="docs/screenshots/mobile.png" width="220" alt="スマートフォンの画面（ダーク）">
</p>

## できること

### なぜ押し付け力でそりを管理するのか

樹脂の平らな部品のそりは、定盤に置いて隙間を測るだけでは、測る人や置き方で値が揺れます。部品の一端を固定し、先端を決まった高さのブロックに当たるまで押すと、押すのに要る力はそり量に比例します（片持ち梁の式 P = 3EIδ / L³）。力計で押し付け力を測れば、そり量を力で管理できます。このツールは、そり量の規格を力の規格に置き換えたり、測った力からそり量を見積もったりするのに使います。

### 入れるもの

- 求めるもの：「そり量から力」か「力からそり量」
- 材料：一覧から選ぶと曲げ弾性率が入ります（18種類。出典は下の表）。弾性率は直接書き換えることもできます
- 寸法：板厚 h、幅 b、距離 L（固定した所から押す点まで）
- そり量 δ（mm）、または押し付け力 P（N か gf）
- ばらつき：板厚（±mm）、弾性率（±%）、距離（±mm）

### 出すもの

- 押し付けに要る力（N と gf）、またはそり量（mm）
- ばらつきの範囲：板厚・弾性率・距離のばらつきが全部同じ向きにそろったときの、力（またはそり量）の最小と最大
- 根元の曲げ応力とひずみ
- 横から見た図：固定した板、反った形、押す力、そり量、距離
- そり量と力の図：公称値の線、ばらつきの範囲の帯、入れた点
- そり量と力の対応表：入れた値の 0.2・0.5・1・1.5・2 倍
- 計算の内訳：断面二次モーメント、ばね定数、曲げモーメント、曲げ応力、ひずみ、ばらつきごとの寄与、ばね定数の範囲
- 注意：大きなたわみ（そり量が距離の10%超）、短い梁（距離が板厚の10倍未満）、応力緩和、ガラス繊維入り材料の向き、ナイロンの吸水
- 結果をコピー（Excelに貼り付けられるタブ区切り）

## 計算の定義

板を、一端を固定し先端に集中荷重を受ける片持ち梁とみなし、小さなたわみの梁の式（オイラー・ベルヌーイの梁）で計算します。

| 計算 | 式 |
|---|---|
| 断面二次モーメント | I = b h³ / 12 |
| ばね定数 | k = 3 E I / L³ |
| 押し付けに要る力 | P = k δ = 3 E I δ / L³ |
| そり量 | δ = P / k |
| 根元の曲げモーメント | M = P L |
| 根元の曲げ応力 | σ = 6 P L / (b h²) = 3 E h δ / (2 L²) |
| 根元のひずみ | ε = σ / E = 3 h δ / (2 L²)（弾性率によらない） |
| gf と N | 1 gf = 0.00980665 N |

ばらつきの範囲は、ばね定数が最も小さくなる組み合わせ（弾性率 −、板厚 −、距離 +）と最も大きくなる組み合わせ（弾性率 +、板厚 +、距離 −）で計算します。力は [k最小 × δ, k最大 × δ]、そり量は [P ÷ k最大, P ÷ k最小] です。ばらつきごとの寄与は、そのばらつきだけを動かしたときの幅の半分を公称値に対する%で示します。

### 材料の一覧と出典

値はメーカーの技術資料から取り、試験規格と条件と一緒に画面に出します。

| 材料 | 曲げ弾性率（MPa） | 試験規格・条件 | 出典 |
|---|---|---|---|
| PC（SABIC LEXAN 141R） | 2340 | ASTM D790、1.3 mm/min・支点間50 mm | [SABIC](https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=5dc4102f-8df7-e611-819b-06b69393ae39&language=en) |
| ABS（SABIC CYCOLAC MG47） | 2200 | ISO 178、2 mm/min | [SABIC](https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=9ac7102f-8df7-e611-819b-06b69393ae39&language=en) |
| PPホモポリマー（Moplen HP500N） | 1480 | ASTM D790、アジアの代表値 | [LyondellBasell](https://productsafety.lyondellbasell.com/DirectRequest?ResponseTypeGuid=46d59436-1337-4083-ac94-e673e98a4f93&ProductGuid=e8c2d3bb-d271-459f-a439-629a5d85a7da) |
| PPブロックコポリマー（Moplen EP300M） | 1000 | ISO 178、23℃ | [LyondellBasell](https://productsafety.lyondellbasell.com/DirectRequest?ResponseTypeGuid=f1e32c20-d810-4db0-b25e-8e23a59f3733&ProductGuid=683cbebc-06fc-4513-8689-ebd275f21248) |
| POM（ジュラコンM90-44） | 2500 | ISO 178、23℃ | [ポリプラスチックス](https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eR97hYAC) 表1-1 |
| PA6（Akulon K222-D）絶乾 / 吸湿 | 2850 / 900 | ISO 178 | [Envalior](https://plasticsfinder.envalior.com/en/datasheet/Akulon%C2%AE%20K222-D/8n5WB) |
| PA66絶乾（Ultramid A3K） | 2900 | ISO 178、23℃ | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd64108ab6d3b/en/ULTRAMID_A3K_Product_Data_Sheet_Asia_PacificEurope_English.pdf) |
| PBT（Ultradur B4520） | 2400 | ISO 178、23℃ | [BASF](https://download.basf.com/p1/8a8081c57fd4b609017fd62e21255407/en/ULTRADUR%3Csup%3E%C2%AE%3Csup%3E_B4520_Product_Data_Sheet_Asia_PacificEurope_English.pdf) |
| PMMA（デルペット80N） | 3300 | ISO 178、試験片はISO 8257-2 | [旭化成](https://www.asahi-kasei.co.jp/delpet/en/resources/product_info/data/delpet_normal.pdf) |
| PS（TotalEnergies Polystyrene Crystal 1540） | 2900 | ISO 178、23℃ | [TotalEnergies](https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/1540-EU-EN.pdf) |
| HIPS（TotalEnergies Polystyrene Impact 5240） | 1850 | ISO 178、23℃ | [TotalEnergies](https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/5240-EU-EN.pdf) |
| PC/ABS（SABIC CYCOLOY C1200HF） | 2300 | ISO 178、2 mm/min | [SABIC](https://pc-api-public.sabic.com/uploads/b9c90907/5862/e711/80fb/005056857ef3/CYCOLOY%E2%84%A2%20%20Resin_C1200HF_Europe_Technical_Data_Sheet.pdf) |
| 変性PPE（SABIC NORYL 731S） | 2200 | ISO 178、2 mm/min | [SABIC](https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=d0c4102f-8df7-e611-819b-06b69393ae39&language=en) |
| PA66-GF30（Ultramid A3EG6）絶乾 / 吸湿 | 8600 / 6500 | ISO 178 | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6) |
| PBT-GF30（Ultradur B4300 G6） | 8800 | ISO 178、23℃ | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd63bf4f35b9c/en/ULTRADUR%C2%AE_B4300_G6) |
| PEEK（VICTREX 450G） | 3800 | ISO 178、23℃ | [Victrex](https://www.victrex.com/en/downloads/datasheets/victrex-peek-450g) |

PPS と PA66 の吸湿の値は、メーカーの公式の資料で充填材なしの曲げ弾性率を確かめられなかったので、一覧に入れていません。使う材料の資料の値を「任意の値」として入れてください。

## 使うときの注意

- **小さなたわみの式です**。そり量が距離の10%を超えると、実際の力は式からずれていきます（画面に注意を出します）
- **細長い板を前提にしています**。距離が板厚の10倍より短いと、せん断による変形と根元の固定のゆるみが効き、実際の力は計算より小さくなりやすくなります（画面に注意を出します）
- 根元は完全に固定されているとします。治具で押さえる位置・押さえ方で、実際の距離 L が変わります。距離は押さえの端から押す点までを入れてください
- 板厚と幅は一様とします。リブ・穴・段差のある部品は、断面二次モーメントが変わるので、この式では扱えません。幅が広い板（幅が距離に近い）は、板として曲がるため力がやや大きくなります
- 力は板厚の3乗と距離の3乗で変わります。板厚が5%ずれると力は約15%変わるので、板厚のばらつきを必ず入れてください
- 樹脂は押し続けると力が下がり（応力緩和・クリープ）、弾性率は温度・吸水・ひずみの速さで変わります。資料の曲げ弾性率は23℃・短時間の値です。測るときは押す速さ・保持時間・温度をそろえてください
- ガラス繊維入りの材料は、繊維の向きで弾性率が大きく変わります。資料の値はおおむね流れ方向の値です
- 根元の曲げ応力は、材料の降伏の強さと比べる目安です。根元の角（R）での応力集中は入りません
- 小数点は「.」で入れてください。コンマは読み違いを防ぐため受け付けません
- 一覧の値は代表値です。同じ材料でも、グレード・色・成形条件で値が変わります

## 計算の検証

`node tests/test.js` で次を確かめています（118件合格）。

- **独立した実装との照合**：Python の `decimal`（50桁）で式を別に書いた実装（`tests/make_expected.py`）と、弾性率・寸法・そり量・力・ばらつきの条件を変えた30組 × 2つの計算（そり量から力・力からそり量）の全部の値を照合。最大の相対差は 4.4×10⁻¹⁵ です
- **手計算**：E = 2350 MPa、b = 10 mm、h = 1 mm、L = 30 mm、δ = 0.5 mm で、I = 10/12 mm⁴、P = 3 × 2350 × (10/12) × 0.5 ÷ 30³ = 0.10880 N、M = 3.2639 N·mm、σ = 1.9583 MPa
- **性質**：そり量から力を出して戻すと元の値に戻る、ばらつきが0なら範囲が公称値と一致する、ひずみが弾性率によらない、gf と N の換算
- **不正な入力**：空・文字・コンマ・0以下の寸法と弾性率・上限を超える値・距離以上のそり量・板厚以上の板厚のばらつき・100%以上の弾性率のばらつきで、その欄に理由を出して計算しない。求めたそり量が距離以上になるときは結果を出さない
- **材料の一覧**：全部の材料に弾性率・出典の資料名・URL・試験規格・条件があり、id が重ならない。18件の弾性率は、出典のメーカーの資料（PDF の本文、PEEK と PA6 はメーカーのサイトのデータシート）を1件ずつ読んで突き合わせ、その値をテストに写して一覧の値と照合しています
- **英語版**：画面とスクリプトの日本語の文すべてに訳があり、作った英語版のページが日本語版と食い違わず、英語版に日本語が残らず、差し込む値の印（{0} など）が訳と一致する。ブラウザで日本語版と英語版に同じ入力を入れ、数値が一致することも確かめています（`tools/check-en.js`）

断面が一定で根元を固定した片持ち梁の数値例を、出典の確かな資料（教科書・メーカーの設計資料）で原文まで確かめられたものは見つかりませんでした。式は手計算と独立した実装で確かめています。手で確かめるときは、上の手計算の例を使ってください。

## 開発者向け

ファイル構成・テスト・公開の手順は [docs/development.md](docs/development.md) にあります。

## ライセンス

[MIT License](LICENSE)
