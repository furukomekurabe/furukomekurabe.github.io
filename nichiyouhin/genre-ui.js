// ジャンル別サイト共通UI: 本体サイト（こめくらべ）と同形の
// ・表示ポータルのチップ（最大3つ・localStorage kk_show_portals_v1 で本体と共有）
// ・並び替え（単価順・評価順・寄付額順）
// ・テーブル→カード表示への変換（価格ボタン＋最安バッジ）
// を提供する。ジャンル側CSVは「1品＝1ポータル分の価格・リンクのみ」のため、
// 各品のボタンはその品のポータル1つだけになる（本体側のフォールバック規則と同じ結果）。
(function(){
"use strict";
var PORTALS=[{"key": "furunavi", "label": "ふるなび"}, {"key": "satofull", "label": "さとふる"}, {"key": "choice", "label": "ふるさとチョイス"}];
var LABELS={rakuten:"楽天",furunavi:"ふるなび",satofull:"さとふる",choice:"ふるさとチョイス",aupay:"au PAY"};
var KK_SHOW_KEY="kk_show_portals_v1";
var kkShow=[];
try{kkShow=JSON.parse(localStorage.getItem(KK_SHOW_KEY)||"[]")}catch(e){kkShow=[]}
if(!Array.isArray(kkShow))kkShow=[];
kkShow=kkShow.filter(function(k){return PORTALS.some(function(p){return p.key===k})});
if(kkShow.length>3)kkShow=kkShow.slice(0,3);
function kkSaveShow(){try{localStorage.setItem(KK_SHOW_KEY,JSON.stringify(kkShow))}catch(e){}}
function portalOf(href){
  if(!href)return null;
  if(href.indexOf("furunavi.jp")>=0)return "furunavi";
  if(href.indexOf("rakuten")>=0)return "rakuten";
  if(href.indexOf("satoful")>=0)return "satofull";
  if(href.indexOf("furusato-tax.jp")>=0)return "choice";
  if(href.indexOf("wowma")>=0)return "aupay";
  return null;
}
function num(t){var n=parseFloat(String(t).replace(/,/g,"").replace(/[^0-9.\-]/g,""));return isNaN(n)?0:n}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}

// ---- チップ ----
var chipsBox=null;
function renderChips(){
  if(!chipsBox)return;
  chipsBox.innerHTML='<span class="kk-chips-label">表示ポータル（最大3つまで・選ばない場合は最安だけ表示します）</span>'+PORTALS.map(function(p){
    var on=kkShow.indexOf(p.key)>=0;
    return '<button type="button" class="kk-chip'+(on?" on":"")+'" data-kkportal="'+p.key+'">'+p.label+'</button>';
  }).join("");
  chipsBox.querySelectorAll("[data-kkportal]").forEach(function(b){b.onclick=function(){
    var k=b.getAttribute("data-kkportal"),ix=kkShow.indexOf(k);
    if(ix>=0)kkShow.splice(ix,1);
    else{if(kkShow.length>=3){alert("表示できるポータルは最大3つまでです。先にどれかを外してください。");return}kkShow.push(k)}
    kkSaveShow();renderChips();applyButtons();
  }});
}
// 各カードのボタン表示ルール（最新仕様・本体と共通）:
// 表示する価格ボタン ＝ ユーザーが選択したポータル（最大3つ）＋ その品の最安ポータル
// （最安は選択に含まれていなくても必ず表示。最安が選択内にあれば重複表示しない）。
// 未選択（初期状態）では最安のみ表示。
function applyButtons(){
  document.querySelectorAll(".kk-list .row").forEach(function(card){
    var entries=(card.getAttribute("data-portals")||"").split(",").filter(Boolean);
    if(!entries.length)return;
    var cheapest=card.getAttribute("data-cheapest")||"";
    var shown=entries.filter(function(k){return kkShow.indexOf(k)>=0||k===cheapest});
    if(!shown.length)shown=entries.slice();
    card.querySelectorAll("[data-btnportal]").forEach(function(btn){
      btn.style.display=shown.indexOf(btn.getAttribute("data-btnportal"))>=0?"":"none";
    });
  });
}

// ---- 並び替え ----
var sortBar=null, sortMode="unit";
function renderSort(){
  if(!sortBar)return;
  var modes=[["unit","単価順"],["rate","評価順"],["price","寄付額順"]];
  sortBar.innerHTML='<span class="kk-chips-label">並び順</span>'+modes.map(function(m){
    return '<button type="button" class="kk-chip'+(sortMode===m[0]?" on":"")+'" data-kksort="'+m[0]+'">'+m[1]+'</button>';
  }).join("");
  sortBar.querySelectorAll("[data-kksort]").forEach(function(b){b.onclick=function(){
    sortMode=b.getAttribute("data-kksort");renderSort();applySort();
  }});
}
function applySort(){
  document.querySelectorAll(".kk-list").forEach(function(list){
    var cards=Array.prototype.slice.call(list.children);
    cards.sort(function(a,b){
      var av,bv;
      if(sortMode==="rate"){av=parseFloat(a.getAttribute("data-rate"))||0;bv=parseFloat(b.getAttribute("data-rate"))||0;return bv-av}
      if(sortMode==="price"){av=parseFloat(a.getAttribute("data-price"))||0;bv=parseFloat(b.getAttribute("data-price"))||0;return av-bv}
      av=parseFloat(a.getAttribute("data-unit"))||0;bv=parseFloat(b.getAttribute("data-unit"))||0;return av-bv;
    });
    cards.forEach(function(c,i){
      list.appendChild(c);
      var r=c.querySelector(".rank");if(r)r.textContent=i+1;
    });
  });
}

// ---- テーブル→カード変換 ----
function isRankingTable(t){
  var ths=t.querySelectorAll("thead th");
  if(!ths.length)return false;
  var labels=Array.prototype.map.call(ths,function(th){return th.textContent.trim()});
  var hasPrice=labels.some(function(l){return l.indexOf("寄付額")>=0});
  var hasUnit=labels.some(function(l){return l.indexOf("単価")>=0||l.indexOf("あたり")>=0});
  return hasPrice&&hasUnit;
}
function transform(t){
  if(t.getAttribute("data-kk-done"))return true;
  var rows=t.querySelectorAll("tbody tr");
  if(!rows.length)return false;
  var labels=Array.prototype.map.call(t.querySelectorAll("thead th"),function(th){return th.textContent.trim()});
  function findIdx(fn){for(var i=0;i<labels.length;i++){if(fn(labels[i]))return i}return -1}
  var priceI=findIdx(function(l){return l.indexOf("寄付額")>=0});
  var unitI=findIdx(function(l){return l.indexOf("単価")>=0||l.indexOf("あたり")>=0});
  var nameI=findIdx(function(l){return l.indexOf("品名")>=0});
  var muniI=findIdx(function(l){return l.indexOf("自治体")>=0});
  var rateI=findIdx(function(l){return l==="評価"});
  var revI=findIdx(function(l){return l.indexOf("レビュー")>=0});
  if(priceI<0||unitI<0||nameI<0)return true; // 変換対象外として確定
  var unitLabel=labels[unitI];
  var list=document.createElement("div");
  list.className="kk-list";
  Array.prototype.forEach.call(rows,function(tr,idx){
    var cells=tr.children;
    if(cells.length<labels.length)return;
    var a=cells[nameI].querySelector("a");
    var name=a?a.textContent:cells[nameI].textContent;
    var href=a?a.getAttribute("href"):"";
    var portal=portalOf(href);
    var priceTxt=cells[priceI].textContent.trim();
    var unitTxt=cells[unitI].textContent.trim();
    var price=num(priceTxt), unit=num(unitTxt);
    var rateTxt=rateI>=0?cells[rateI].textContent.trim():"";
    var rateM=rateTxt.match(/[0-9]+(?:\.[0-9]+)?/);
    var rate=rateM?parseFloat(rateM[0]):0;
    var meta=[];
    if(muniI>=0)meta.push(cells[muniI].textContent.trim());
    labels.forEach(function(l,i){
      if(i===nameI||i===muniI||i===priceI||i===unitI||i===rateI||i===revI||l==="順位")return;
      var v=cells[i].textContent.trim();
      if(v)meta.push(v);
    });
    if(rateTxt&&rateTxt!=="-"){
      var rt="評価 "+rateTxt;
      if(revI>=0){
        var rv=cells[revI].textContent.trim();
        if(rv)rt+="（"+(/件$/.test(rv)?rv:rv+"件")+"）";
      }
      meta.push(rt);
    }
    var btn="";
    if(portal&&href){
      btn='<a class="btn primary" data-btnportal="'+portal+'" href="'+esc(href)+'" target="_blank" rel="nofollow sponsored noopener">'+LABELS[portal]+"で見る "+esc(priceTxt)+'<span class="kk-min">最安</span></a>';
    }
    var card=document.createElement("div");
    card.className="row";
    card.setAttribute("data-unit",unit);
    card.setAttribute("data-price",price);
    card.setAttribute("data-rate",rate);
    card.setAttribute("data-portals",portal?portal:"");
    // ジャンル側は1品＝1ポータル分の価格のみのため、そのポータルがそのまま最安ポータルになる
    card.setAttribute("data-cheapest",portal?portal:"");
    card.innerHTML='<div class="rank">'+(idx+1)+'</div><div style="flex:1"><div class="name">'+esc(name)+'</div>'+
      (meta.length?'<div class="meta">'+esc(meta.join("｜"))+'</div>':"")+
      '<div class="nums">寄付額 '+esc(priceTxt)+"｜"+esc(unitLabel)+" "+esc(unitTxt)+'</div>'+
      (btn?'<div>'+btn+'</div>':"")+'</div>';
    list.appendChild(card);
  });
  if(!list.children.length)return true;
  t.setAttribute("data-kk-done","1");
  t.parentNode.replaceChild(list,t);
  return true;
}

var controlsBuilt=false;
function buildControls(firstList){
  if(controlsBuilt||!firstList)return;
  controlsBuilt=true;
  chipsBox=document.createElement("div");
  chipsBox.id="kkPortalChips";
  chipsBox.className="kk-chips";
  sortBar=document.createElement("div");
  sortBar.id="kkSortBar";
  sortBar.className="kk-sort";
  firstList.parentNode.insertBefore(chipsBox,firstList);
  firstList.parentNode.insertBefore(sortBar,firstList);
  renderChips();renderSort();applyButtons();
}

var tries=0;
function tick(){
  var done=0,pending=0;
  document.querySelectorAll("table").forEach(function(t){
    if(isRankingTable(t)){if(transform(t))done++;else pending++}
  });
  if(done>0)buildControls(document.querySelector(".kk-list"));
  if(pending>0&&tries<60){tries++;setTimeout(tick,250)}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(tick,30)});
else setTimeout(tick,30);
})();
