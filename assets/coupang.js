/* 쿠팡 마켓플레이스 · 로켓그로스 */
(function () {
  'use strict';
  var SC = window.SC, F = window.KR_FEES, C = F.coupang;
  function category(i) { return C.categories[Number(i)] || C.categories[0]; }
  function margin(rows, price, net, cost) {
    if (!cost) return { label: '예상 정산액', amount: net };
    rows.push({ label: '예상 정산액', amount: net }, { label: '상품 원가', amount: cost, kind: 'minus' });
    return { label: '예상 마진', amount: net - cost, note: '판매가 대비 ' + SC.rate(net - cost, price) };
  }

  SC.calc.coupang = function (v) {
    var cat = category(v.cat), ship = v.ship || 0;
    var fee = SC.pct(v.price, cat.value), shipFee = SC.pct(ship, C.shippingRate.value), vat = SC.pct(fee, F.vatRate.value);
    var rows = [{ label: '판매가', amount: v.price }];
    if (ship) rows.push({ label: '고객이 낸 배송비', amount: ship });
    rows.push({ label: '판매수수료', amount: fee, kind: 'minus', note: cat.value + '%' });
    rows.push({ label: '판매수수료의 부가세', amount: vat, kind: 'minus', note: F.vatRate.value + '%' });
    if (ship) rows.push({ label: '배송비 수수료', amount: shipFee, kind: 'minus', note: C.shippingRate.value + '%, 부가세 포함' });
    var net = v.price + ship - fee - vat - shipFee;
    var total = margin(rows, v.price, net, v.cost), notes = [];
    if (v.monthly >= C.monthlyThreshold.value) notes.push('월 매출이 ' + SC.won(C.monthlyThreshold.value) + ' 이상이면 월 ' + SC.won(C.monthlyFee.value) + '(부가세 포함)의 서비스 이용료가 따로 청구됩니다. 월 고정비라 건당 금액에는 넣지 않았습니다.');
    return { rows: rows, total: total, notes: notes, sentence: SC.won(v.price) + '에 팔면 수수료와 부가세로 ' + SC.won(fee + vat + shipFee) + '이 빠지고 ' + SC.won(net) + '이 정산될 것으로 예상됩니다.' };
  };

  SC.calc.rocket = function (v) {
    var cat = category(v.cat), size = SC.find(F.rocket.sizes, v.size);
    var fee = SC.pct(v.price, cat.value), a = size.inout.value, b = size.delivery.value, vat = SC.pct(fee + a + b, F.vatRate.value);
    var rows = [{ label: '판매가', amount: v.price },
      { label: '판매수수료', amount: fee, kind: 'minus', note: cat.value + '%' },
      { label: '입출고비', amount: a, kind: 'minus', note: size.name + ' 시작 금액' },
      { label: '배송비', amount: b, kind: 'minus', note: size.name + ' 시작 금액' },
      { label: '부가세', amount: vat, kind: 'minus', note: '위 비용의 ' + F.vatRate.value + '%' }];
    var net = v.price - fee - a - b - vat;
    var total = margin(rows, v.price, net, v.cost);
    return { rows: rows, total: total, notes: ['물류비는 공식 안내의 시작 금액입니다. 카테고리·크기·판매가에 따라 더 커질 수 있습니다.'], sentence: '로켓그로스로 ' + SC.won(v.price) + '에 팔면 최소 ' + SC.won(fee + a + b + vat) + '이 빠져 정산액은 많아야 ' + SC.won(net) + '으로 예상됩니다.' };
  };
})();
