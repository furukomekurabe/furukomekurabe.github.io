// 鮮度訴求バー: freshness.json（品数と最終確認日、hidden/gen_data_files.py で生成）から自動表示
(function(){
  var bars=document.querySelectorAll(".freshness-bar");
  if(!bars.length)return;
  fetch("freshness.json").then(function(r){return r.json()}).then(function(j){
    var count=j.count||0;
    var latest=j.latest||"";
    var label=latest?latest.replace(/(\d{4})-(\d{2})-(\d{2})/,function(_,y,m,d){return y+"年"+Number(m)+"月"+Number(d)+"日"}):"";
    bars.forEach(function(bar){
      bar.innerHTML="<b>"+count+"品</b>を毎週チェック"+(label?"｜最終確認日：<b>"+label+"</b>":"")+"｜楽天・ふるなび・さとふる横断比較";
    });
  }).catch(function(){/* 静的文言のまま */});
})();
