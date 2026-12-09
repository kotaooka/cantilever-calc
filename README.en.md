<div align="center">

<img src="icons/icon-512.png" width="112" alt="">

<h1>Cantilever Deflection Calculator (cantilever-calc)</h1>

<p><b>A web tool that treats a plastic plate as a cantilever beam and converts between warp and pressing force.</b><br>
It also shows how much the force changes with variation in thickness, modulus and length, the bending stress and strain at the root, and a warp–force table.</p>

<p>
<a href="https://kotaooka.github.io/cantilever-calc/en/"><b>Open the web app</b></a> ·
<a href="https://kotaooka.github.io/qc-workbench/en/"><b>QC Workbench</b></a> ·
<a href="#features"><b>Features</b></a> ·
<a href="#verification"><b>Verification</b></a> ·
<a href="README.md" lang="ja"><b>日本語</b></a>
</p>

<p>
<a href="https://github.com/kotaooka/cantilever-calc/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/kotaooka/cantilever-calc/test.yml?branch=main&style=flat&label=tests" alt="tests"></a>
<img src="https://img.shields.io/badge/PWA-offline-1d5c96?style=flat" alt="PWA offline">
<a href="LICENSE"><img src="https://img.shields.io/github/license/kotaooka/cantilever-calc?style=flat&color=1d5c96" alt="License"></a>
</p>

<p>
<img src="docs/screenshots/en-main.png" width="800" alt="Screen: the force needed to press a 0.5 mm warp flat on a PC plate (1 mm thick, 10 mm wide, 30 mm long), with a side view and a warp–force chart">
</p>

</div>

- No installation needed: open it in your browser.
- **Your data and files never leave this device.** All calculations run in your browser.
- The fonts (BIZ UDPGothic, IBM Plex Mono) are loaded from Google Fonts, so opening the page connects to Google's servers.
- Your inputs are saved in this browser and restored the next time you open it.
- Once opened, it **works offline**. You can also add it to your phone or PC as an app.

<p>
<img src="docs/screenshots/en-inverse.png" width="560" alt="Warp from force mode">
<img src="docs/screenshots/en-mobile.png" width="220" alt="Phone screen (dark)">
</p>

## Features

### Why control warp by pressing force

Measuring the warp of a flat plastic part by laying it on a surface plate and checking the gap depends on who measures and how the part is placed. If you clamp one end and press the tip down until it touches a block of fixed height, the force needed is proportional to the warp (cantilever formula P = 3EIδ / L³). Measuring that force with a force gauge lets you control warp by force. Use this tool to turn a warp specification into a force specification, or to estimate the warp from a measured force.

### Inputs

- Solve for: force from warp, or warp from force
- Material: pick from the list to fill in the flexural modulus (18 materials, sources below). You can also type the modulus directly
- Dimensions: thickness h, width b, length L (from the clamped end to the pressing point)
- Warp δ (mm), or pressing force P (N or gf)
- Variation: thickness (±mm), modulus (±%), length (±mm)

### Outputs

- Pressing force (N and gf), or warp (mm)
- Range from variation: the minimum and maximum force (or warp) when the thickness, modulus and length variations all line up in the same direction
- Bending stress and strain at the root
- Side view: clamped plate, warped shape, pressing force, warp and length
- Warp–force chart: nominal line, variation band and the input point
- Warp–force table: 0.2, 0.5, 1, 1.5 and 2 times the input
- Breakdown: second moment of area, spring constant, bending moment, bending stress, strain, effect of each variation, spring constant range
- Notes: large deflection (warp over 10 % of the length), short beam (length under 10 times the thickness), stress relaxation, fiber direction of glass-filled materials, moisture in nylon
- Copy results (tab-separated, ready to paste into Excel)

## Calculation definitions

The plate is treated as a cantilever beam clamped at one end with a point load at the tip, using the small-deflection (Euler–Bernoulli) beam formulas.

| Quantity | Formula |
|---|---|
| Second moment of area | I = b h³ / 12 |
| Spring constant | k = 3 E I / L³ |
| Pressing force | P = k δ = 3 E I δ / L³ |
| Warp | δ = P / k |
| Root bending moment | M = P L |
| Root bending stress | σ = 6 P L / (b h²) = 3 E h δ / (2 L²) |
| Root strain | ε = σ / E = 3 h δ / (2 L²) (independent of the modulus) |
| gf and N | 1 gf = 0.00980665 N |

The range from variation uses the combination that gives the smallest spring constant (modulus −, thickness −, length +) and the one that gives the largest (modulus +, thickness +, length −). The force range is [k_min × δ, k_max × δ] and the warp range is [P ÷ k_max, P ÷ k_min]. The effect of each variation is half the range when only that variation is applied, as a percentage of the nominal value.

### Materials and sources

Values are taken from maker datasheets and shown on the screen with the test standard and conditions.

| Material | Flexural modulus (MPa) | Standard and conditions | Source |
|---|---|---|---|
| PC (SABIC LEXAN 141R) | 2340 | ASTM D790, 1.3 mm/min, 50 mm span | [SABIC](https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=5dc4102f-8df7-e611-819b-06b69393ae39&language=en) |
| ABS (SABIC CYCOLAC MG47) | 2200 | ISO 178, 2 mm/min | [SABIC](https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=9ac7102f-8df7-e611-819b-06b69393ae39&language=en) |
| PP homopolymer (Moplen HP500N) | 1480 | ASTM D790, Asian typical values | [LyondellBasell](https://productsafety.lyondellbasell.com/DirectRequest?ResponseTypeGuid=46d59436-1337-4083-ac94-e673e98a4f93&ProductGuid=e8c2d3bb-d271-459f-a439-629a5d85a7da) |
| PP block copolymer (Moplen EP300M) | 1000 | ISO 178, 23 °C | [LyondellBasell](https://productsafety.lyondellbasell.com/DirectRequest?ResponseTypeGuid=f1e32c20-d810-4db0-b25e-8e23a59f3733&ProductGuid=683cbebc-06fc-4513-8689-ebd275f21248) |
| POM (DURACON M90-44) | 2500 | ISO 178, 23 °C | [Polyplastics](https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eR97hYAC) Table 1-1 |
| PA6 (Akulon K222-D) dry / conditioned | 2850 / 900 | ISO 178 | [Envalior](https://plasticsfinder.envalior.com/en/datasheet/Akulon%C2%AE%20K222-D/8n5WB) |
| PA66 dry (Ultramid A3K) | 2900 | ISO 178, 23 °C | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd64108ab6d3b/en/ULTRAMID_A3K_Product_Data_Sheet_Asia_PacificEurope_English.pdf) |
| PBT (Ultradur B4520) | 2400 | ISO 178, 23 °C | [BASF](https://download.basf.com/p1/8a8081c57fd4b609017fd62e21255407/en/ULTRADUR%3Csup%3E%C2%AE%3Csup%3E_B4520_Product_Data_Sheet_Asia_PacificEurope_English.pdf) |
| PMMA (DELPET 80N) | 3300 | ISO 178, specimens per ISO 8257-2 | [Asahi Kasei](https://www.asahi-kasei.co.jp/delpet/en/resources/product_info/data/delpet_normal.pdf) |
| PS (TotalEnergies Polystyrene Crystal 1540) | 2900 | ISO 178, 23 °C | [TotalEnergies](https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/1540-EU-EN.pdf) |
| HIPS (TotalEnergies Polystyrene Impact 5240) | 1850 | ISO 178, 23 °C | [TotalEnergies](https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/5240-EU-EN.pdf) |
| PC/ABS (SABIC CYCOLOY C1200HF) | 2300 | ISO 178, 2 mm/min | [SABIC](https://pc-api-public.sabic.com/uploads/b9c90907/5862/e711/80fb/005056857ef3/CYCOLOY%E2%84%A2%20%20Resin_C1200HF_Europe_Technical_Data_Sheet.pdf) |
| Modified PPE (SABIC NORYL 731S) | 2200 | ISO 178, 2 mm/min | [SABIC](https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=d0c4102f-8df7-e611-819b-06b69393ae39&language=en) |
| PA66-GF30 (Ultramid A3EG6) dry / conditioned | 8600 / 6500 | ISO 178 | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6) |
| PBT-GF30 (Ultradur B4300 G6) | 8800 | ISO 178, 23 °C | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd63bf4f35b9c/en/ULTRADUR%C2%AE_B4300_G6) |
| PEEK (VICTREX 450G) | 3800 | ISO 178, 23 °C | [Victrex](https://www.victrex.com/en/downloads/datasheets/victrex-peek-450g) |

PPS and conditioned PA66 are not listed because an unfilled flexural modulus could not be confirmed in official maker documents. Enter the value from your material's datasheet as a custom value.

## Notes on use

- **The formulas assume small deflection.** When the warp exceeds 10 % of the length, the real force moves away from the formula (the screen shows a note).
- **The formulas assume a slender plate.** When the length is less than 10 times the thickness, shear deformation and give at the clamp matter, and the real force tends to be lower than calculated (the screen shows a note).
- The root is assumed to be perfectly clamped. Where and how the fixture holds the part changes the effective length L. Enter the length from the edge of the clamp to the pressing point.
- Thickness and width are assumed uniform. Parts with ribs, holes or steps have a different second moment of area and are outside this formula. Wide plates (width close to the length) bend as plates, so the force is somewhat higher.
- The force scales with the cube of the thickness and the inverse cube of the length. A 5 % thickness error changes the force by about 15 %, so always enter the thickness variation.
- Plastics lose force while held (stress relaxation and creep), and their modulus changes with temperature, moisture and strain rate. Datasheet flexural moduli are short-term values at 23 °C. Keep the pressing speed, holding time and temperature the same when you measure.
- Glass-filled materials have a modulus that depends strongly on fiber direction. Datasheet values are roughly in the flow direction.
- The root bending stress is a guide for comparison with the material's yield strength. It does not include stress concentration at the root corner (fillet).
- Use "." as the decimal point. Commas are not accepted to avoid misreading.
- Listed values are typical. The same material can differ by grade, color and molding conditions.

## Verification

`node tests/test.js` checks the following (118 passed).

- **Comparison with an independent implementation**: a separate implementation in Python `decimal` (50 digits, `tests/make_expected.py`) is compared on every value for 30 cases of modulus, dimensions, warp, force and variation × 2 calculations (force from warp, warp from force). The largest relative difference is 4.4×10⁻¹⁵.
- **Hand calculation**: with E = 2350 MPa, b = 10 mm, h = 1 mm, L = 30 mm and δ = 0.5 mm, I = 10/12 mm⁴, P = 3 × 2350 × (10/12) × 0.5 ÷ 30³ = 0.10880 N, M = 3.2639 N·mm and σ = 1.9583 MPa.
- **Properties**: converting warp to force and back returns the original value, zero variation gives a range equal to the nominal value, strain does not depend on the modulus, and gf and N convert correctly.
- **Invalid input**: empty, text, commas, zero or negative dimensions and modulus, values above the limits, warp equal to or larger than the length, thickness variation equal to or larger than the thickness, and modulus variation of 100 % or more show the reason on the field and are not calculated. When the computed warp is equal to or larger than the length, no results are shown.
- **Materials list**: every material has a modulus, source title, URL, test standard and conditions, and no id is duplicated. All 18 moduli were read one by one in the makers' source documents (the PDF text, and for PEEK and PA6 the datasheet on the maker's site), copied into the test and compared with the list.
- **English version**: every Japanese string on the page and in the scripts has a translation, the generated English page matches the Japanese page, no Japanese remains in the English version, and placeholders ({0} etc.) match the translations. The same inputs are also entered in the Japanese and English pages in a browser to check that the numbers match (`tools/check-en.js`).

No numerical example of a uniform cantilever clamped at the root could be confirmed in the original text of a reliable source (textbook or maker design guide). The formulas are checked by hand calculation and the independent implementation. To check by hand, use the hand-calculation example above.

## For developers

File layout, tests and the publishing steps are in [docs/development.md](docs/development.md) (Japanese).

## License

[MIT License](LICENSE)
