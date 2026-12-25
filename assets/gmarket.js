/* G마켓 · 옥션 */
(function () {
  'use strict';
  var SC = window.SC, E = window.KR_FEES.esm;
  var NAMES = { gmarket: 'G마켓', auction: '옥션' };
  SC.calc.esm = function (v) {
    var list = E[v.site], cat = list[Number(v['cat_' + v.site])] || list[0], ship = v.ship || 0;
    var fee = SC.pct(v.price, cat.value), shipFee = SC.pct(ship, E.shippingRate.value), net = v.price + ship - fee - shipFee;
    var rows = [{ label: '판매가와 옵션 금액', amount: v.price }];
    if (ship) rows.push({ label: '선결제 배송비', amount: ship });
    rows.push({ label: '서비스 이용료', amount: fee, kind: 'minus', note: cat.value + '%' });
    if (ship) rows.push({ label: '배송비 이용료', amount: shipFee, kind: 'minus', note: E.shippingRate.value + '%' });
    var notes = [];
    if (v.monthly >= E.serverThreshold.value) notes.push('전월 판매대금이 ' + SC.won(E.serverThreshold.value) + ' 이상이면 판매 아이디마다 월 ' + SC.won(E.serverFee.value) + '의 서버 이용료가 붙습니다.');
    return { rows: rows, total: { label: '예상 정산액', amount: net }, notes: notes, sentence: NAMES[v.site] + '에서 ' + SC.won(v.price) + '에 팔면 이용료 ' + SC.won(fee + shipFee) + '을 뺀 ' + SC.won(net) + '이 정산될 것으로 예상됩니다.' };
  };
  /* 플랫폼에 맞는 카테고리 목록만 보여 준다 */
  SC.esmToggle = function (form) {
    var site = form.elements.site.value;
    ['gmarket', 'auction'].forEach(function (k) { document.getElementById('wrap-cat_' + k).hidden = k !== site; });
  };
})();
