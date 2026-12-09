(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Materials = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const ISO = 'ISO 178';
  const BASF = (title, url) => ({ title, url, std: ISO, cond: '23℃' });
  const MATERIALS = [
    { id: 'pc', name: 'PC（SABIC LEXAN 141R）', E: 2340, src: { title: 'SABIC「LEXAN™ Resin 141R」Technical Data Sheet（Americas）', url: 'https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=5dc4102f-8df7-e611-819b-06b69393ae39&language=en', std: 'ASTM D790', cond: '1.3 mm/min・支点間 50 mm' } },
    { id: 'abs', name: 'ABS（SABIC CYCOLAC MG47）', E: 2200, src: { title: 'SABIC「CYCOLAC™ Resin MG47」Technical Data Sheet（Americas）', url: 'https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=9ac7102f-8df7-e611-819b-06b69393ae39&language=en', std: ISO, cond: '2 mm/min' } },
    { id: 'pp-homo', name: 'PP ホモポリマー（Moplen HP500N）', E: 1480, src: { title: 'LyondellBasell「Moplen HP500N」Technical Data Sheet（ASTM）', url: 'https://productsafety.lyondellbasell.com/DirectRequest?ResponseTypeGuid=46d59436-1337-4083-ac94-e673e98a4f93&ProductGuid=e8c2d3bb-d271-459f-a439-629a5d85a7da', std: 'ASTM D790', cond: 'アジアの代表値' } },
    { id: 'pp-block', name: 'PP ブロックコポリマー（Moplen EP300M）', E: 1000, src: { title: 'LyondellBasell「Moplen EP300M」Technical Data Sheet（ISO）', url: 'https://productsafety.lyondellbasell.com/DirectRequest?ResponseTypeGuid=f1e32c20-d810-4db0-b25e-8e23a59f3733&ProductGuid=683cbebc-06fc-4513-8689-ebd275f21248', std: ISO, cond: '23℃' } },
    { id: 'pom', name: 'POM（ジュラコン M90-44）', E: 2500, src: { title: 'ポリプラスチックス「ジュラコン M90-44」グレード技術資料 表1-1 一般物性', url: 'https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eR97hYAC', std: ISO, cond: '23℃' } },
    { id: 'pa6-dry', name: 'PA6 絶乾（Akulon K222-D）', E: 2850, src: { title: 'Envalior「Akulon® K222-D」Plastics Finder datasheet', url: 'https://plasticsfinder.envalior.com/en/datasheet/Akulon%C2%AE%20K222-D/8n5WB', std: ISO, cond: '絶乾（dry）' } },
    { id: 'pa6-cond', name: 'PA6 吸湿（Akulon K222-D）', E: 900, src: { title: 'Envalior「Akulon® K222-D」Plastics Finder datasheet', url: 'https://plasticsfinder.envalior.com/en/datasheet/Akulon%C2%AE%20K222-D/8n5WB', std: ISO, cond: '吸湿（conditioned）' } },
    { id: 'pa66-dry', name: 'PA66 絶乾（Ultramid A3K）', E: 2900, src: BASF('BASF「Ultramid® A3K」Product Information', 'https://download.basf.com/p1/8a8082587fd4b608017fd64108ab6d3b/en/ULTRAMID_A3K_Product_Data_Sheet_Asia_PacificEurope_English.pdf') },
    { id: 'pbt', name: 'PBT（Ultradur B4520）', E: 2400, src: BASF('BASF「Ultradur® B4520」Product Information', 'https://download.basf.com/p1/8a8081c57fd4b609017fd62e21255407/en/ULTRADUR%3Csup%3E%C2%AE%3Csup%3E_B4520_Product_Data_Sheet_Asia_PacificEurope_English.pdf') },
    { id: 'pmma', name: 'PMMA（デルペット 80N）', E: 3300, src: { title: '旭化成「デルペット 標準グレード物性表」', url: 'https://www.asahi-kasei.co.jp/delpet/en/resources/product_info/data/delpet_normal.pdf', std: ISO, cond: '試験片は ISO 8257-2' } },
    { id: 'ps', name: 'PS（TotalEnergies Polystyrene Crystal 1540）', E: 2900, src: { title: 'TotalEnergies「Polystyrene Crystal 1540」Technical Data Sheet', url: 'https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/1540-EU-EN.pdf', std: ISO, cond: '23℃' } },
    { id: 'hips', name: 'HIPS（TotalEnergies Polystyrene Impact 5240）', E: 1850, src: { title: 'TotalEnergies「Polystyrene Impact 5240」Technical Data Sheet', url: 'https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/5240-EU-EN.pdf', std: ISO, cond: '23℃' } },
    { id: 'pcabs', name: 'PC/ABS（SABIC CYCOLOY C1200HF）', E: 2300, src: { title: 'SABIC「CYCOLOY™ Resin C1200HF」Technical Data Sheet（Europe）', url: 'https://pc-api-public.sabic.com/uploads/b9c90907/5862/e711/80fb/005056857ef3/CYCOLOY%E2%84%A2%20%20Resin_C1200HF_Europe_Technical_Data_Sheet.pdf', std: ISO, cond: '2 mm/min' } },
    { id: 'mppe', name: '変性 PPE（SABIC NORYL 731S）', E: 2200, src: { title: 'SABIC「NORYL™ Resin 731S」Technical Data Sheet（Europe）', url: 'https://pc-api-public.sabic.com/api/v1/services/DocumentInfoService/?id=d0c4102f-8df7-e611-819b-06b69393ae39&language=en', std: ISO, cond: '2 mm/min' } },
    { id: 'pa66-gf30-dry', name: 'PA66-GF30 絶乾（Ultramid A3EG6）', E: 8600, src: BASF('BASF「Ultramid® A3EG6」Product Information', 'https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6') },
    { id: 'pa66-gf30-cond', name: 'PA66-GF30 吸湿（Ultramid A3EG6）', E: 6500, src: Object.assign(BASF('BASF「Ultramid® A3EG6」Product Information', 'https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6'), { cond: '吸湿（conditioned）' }) },
    { id: 'pbt-gf30', name: 'PBT-GF30（Ultradur B4300 G6）', E: 8800, src: BASF('BASF「Ultradur® B4300 G6」Product Information', 'https://download.basf.com/p1/8a8082587fd4b608017fd63bf4f35b9c/en/ULTRADUR%C2%AE_B4300_G6') },
    { id: 'peek', name: 'PEEK（VICTREX 450G）', E: 3800, src: { title: 'Victrex「VICTREX PEEK 450G」Datasheet', url: 'https://www.victrex.com/en/downloads/datasheets/victrex-peek-450g', std: ISO, cond: '23℃' } },
  ];
  return { MATERIALS };
});
