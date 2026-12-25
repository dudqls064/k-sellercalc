/* 네이버 스마트스토어 · 브랜드스토어 */
(function () {
  'use strict';
  var SC = window.SC, S = window.KR_FEES.smartstore;
  SC.calc.smartstore = function (v) {
    var g = SC.find(S.npay, v.grade), s = SC.find(S.sales, v.sales), ship = v.ship || 0;
    var npay = SC.pct(v.price + ship, g.value), sales = SC.pct(v.price, s.value), net = v.price + ship - npay - sales;
    var rows = [{ label: '판매가', amount: v.price }];
    if (ship) rows.push({ label: '고객이 낸 배송비', amount: ship });
    rows.push({ label: 'Npay 수수료', amount: npay, kind: 'minus', note: g.name + ' ' + g.value + '%' });
    rows.push({ label: s.name, amount: sales, kind: 'minus', note: s.value + '%' });
    return { rows: rows, total: { label: '예상 정산액', amount: net }, notes: ship ? ['판매수수료는 상품 금액에만 적용해 계산했습니다. 배송비 적용 여부는 정산 내역에서 확인하세요.'] : [], sentence: SC.won(v.price) + ' 판매 시 네이버 수수료 합계는 ' + SC.won(npay + sales) + ', 예상 정산액은 ' + SC.won(net) + '입니다.' };
  };
})();
