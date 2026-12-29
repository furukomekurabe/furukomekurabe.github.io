// こめくらべ共通サムネイル処理（銘柄別・県別・目的別ページ用）
// 優先順位: 楽天公式画像リンク → ふるなび商品画像 → 銘柄色の米袋（イメージ）
var komeImgs = {};
var komeImgsReady = fetch("rakuten-images.json").then(function(r){return r.json()}).then(function(j){komeImgs=j;}).catch(function(){});
function komeWait(){
  return Promise.race([komeImgsReady, new Promise(function(res){setTimeout(res,1500)})]);
}
function komeBag(brand, kg){
  var h = 0, t = brand || "お米";
  for (var k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) % 360;
  return '<img class="bag" src="rice-bag.webp" alt="" loading="lazy" style="filter:hue-rotate(' + h + 'deg)"><div class="bag-text">' + (brand || "お米") + '<br>' + kg + 'kg</div><div class="bag-note">※画像はイメージです</div>';
}
function komeThumb(r){
  var pc = "";
  try { pc = new URL(r[7] || "").searchParams.get("pc") || ""; } catch(e) {}
  if (pc && komeImgs[pc]) return '<div class="thumb" data-brand="' + (r[16] || "") + '" data-kg="' + r[3] + '">' + komeImgs[pc] + '</div>';
  var m = /pid=(\d+)/.exec(r[9] || "");
  if (m) return '<div class="thumb" data-brand="' + (r[16] || "") + '" data-kg="' + r[3] + '"><a href="' + r[9] + '" target="_blank" rel="nofollow sponsored noopener"><img src="https://cf.furunavi.jp/Api/ProductImages/v1?ProductId=' + m[1] + '&Type=1" alt="" loading="lazy" style="width:80px;height:80px;object-fit:cover;border-radius:8px"></a></div>';
  return '<div class="thumb">' + komeBag(r[16], r[3]) + '</div>';
}
document.addEventListener("error", function(e){
  var img = e.target;
  if (img && img.tagName === "IMG" && !img.classList.contains("bag")) {
    var t = img.closest(".thumb");
    if (t) t.innerHTML = komeBag(t.dataset.brand, t.dataset.kg);
  }
}, true);
