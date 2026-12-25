/* 크몽: 구간 누진 */
(function () {
  'use strict';
  var SC = window.SC, F = window.KR_FEES, K = F.kmong;
  SC.calc.kmong = function (v) {
    var rows = [{ label: '판매 금액', amount: v.price }], prev = 0, fee = 0;
    K.brackets.forEach(function (b, i) {
      var part = Math.max(0, Math.min(v.price, b.upTo == null ? Infinity : b.upTo) - prev);
      if (part > 0) { var f = SC.pct(part, b.value); fee += f; rows.push({ label: '서비스 이용료 ' + (i + 1) + '구간', amount: f, kind: 'minus', note: SC.won(part) + ' × ' + b.value + '%' }); }
      prev = b.upTo;
    });
    var pay = SC.pct(v.price, K.paymentRate.value), vat = SC.pct(fee + pay, F.vatRate.value), net = v.price - fee - pay - vat;
    rows.push({ label: '결제망 이용료', amount: pay, kind: 'minus', note: K.paymentRate.value + '%' }, { label: '부가세', amount: vat, kind: 'minus', note: '위 이용료의 ' + F.vatRate.value + '%' });
    return { rows: rows, total: { label: '예상 수익금', amount: net }, sentence: SC.won(v.price) + ' 판매 시 ' + SC.won(fee + pay + vat) + '이 공제되고 ' + SC.won(net) + '이 남습니다. 실제 부담률은 ' + SC.rate(fee + pay + vat, v.price) + '입니다.' };
  };
})();
