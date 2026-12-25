/* 배달의민족 · 쿠팡이츠 */
(function () {
  'use strict';
  var SC = window.SC, F = window.KR_FEES, D = F.delivery;
  SC.calc.delivery = function (v) {
    var t = SC.find(D.tiers, v.tier), pickup = v.mode === 'pickup';
    var rate = pickup ? D.pickup[v.app].value : t.rate.value;
    var fee = SC.pct(v.price, rate), pay = SC.pct(v.price, v.payRate);
    var lo = pickup ? 0 : t.riderMin.value, hi = pickup ? 0 : t.riderMax.value;
    var vatLo = SC.pct(fee + pay + lo, F.vatRate.value), vatHi = SC.pct(fee + pay + hi, F.vatRate.value);
    var outLo = fee + pay + lo + vatLo, outHi = fee + pay + hi + vatHi;
    var rows = [{ label: '주문금액', amount: v.price }, { label: '중개 이용료', amount: fee, kind: 'minus', note: rate + '%' }];
    if (!pickup) rows.push({ label: '사장님 부담 배달비', amount: lo, max: hi, kind: 'minus' });
    rows.push({ label: '결제수수료', amount: pay, kind: 'minus', note: v.payRate + '%' });
    rows.push({ label: '부가세', amount: vatLo, max: vatHi, kind: 'minus', note: '위 비용의 ' + F.vatRate.value + '%' });
    var notes = [];
    if (v.app === 'baemin') notes.push(pickup ? '배민 가게배달도 중개 이용료가 ' + D.storeDelivery.value + '%입니다. 가게가 쓴 배달비는 이 결과에서 따로 빼세요.' : '배민 신규 가게에는 1구간 요율 ' + D.tiers[0].rate.value + '%가 적용됩니다.');
    else if (pickup) notes.push('쿠팡이츠 포장 0원은 프로모션 요율이라 끝날 수 있습니다.');
    var same = outLo === outHi;
    return { rows: rows, total: { label: '예상 입금액', amount: v.price - outHi, max: v.price - outLo }, notes: notes,
      sentence: SC.won(v.price) + ' 주문에서 ' + (same ? SC.won(outLo) : SC.won(outLo) + '~' + SC.won(outHi)) + '이 빠집니다. 주문금액의 ' + (same ? SC.rate(outLo, v.price) : SC.rate(outLo, v.price) + '~' + SC.rate(outHi, v.price)) + '입니다.' };
  };
  SC.deliveryToggle = function (form) { document.getElementById('wrap-tier').hidden = form.elements.mode.value === 'pickup'; };
})();
