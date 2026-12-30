// 鮮度訴求バー: items.csv から品数と最終確認日を自動表示（本体サイト freshness.js と同方式）
(function(){
  var bars=document.querySelectorAll(".freshness-bar");
  if(!bars.length)return;
  fetch("items.csv").then(function(r){return r.text()}).then(function(text){
    var lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(function(l){return l.trim()});
    var count=Math.max(lines.length-1,0);
    var dates=text.match(/\d{4}-\d{2}-\d{2}/g)||[];
    var latest=dates.length?dates.sort()[dates.length-1]:"";
    var label=latest?latest.replace(/(\d{4})-(\d{2})-(\d{2})/,function(_,y,m,d){return y+"年"+Number(m)+"月"+Number(d)+"日"}):"";
    bars.forEach(function(bar){
      bar.innerHTML="<b>"+count+"品</b>を毎週チェック"+(label?"｜最終確認日：<b>"+label+"</b>":"")+"｜ふるなび・さとふる・ふるさとチョイスの掲載品を比較";
    });
  }).catch(function(){/* 静的文言のまま */});
})();
