/* 종합소득세: 누진공제 방식 */
(function () {
  'use strict';
  var SC = window.SC, I = window.KR_FEES.incomeTax;
  SC.calc.incometax = function (v) {
    var base = Math.max(0, v.income - (v.deduct || 0)), b = I.brackets[0];
    for (var i = 0; i < I.brackets.length; i++) { b = I.brackets[i]; if (b.upTo == null || base <= b.upTo) break; }
    var tax = SC.round(base * b.value / 100) - b.deduct, local = SC.pct(tax, I.localRate.value);
    return { rows: [{ label: '과세표준', amount: base, note: v.deduct ? '소득금액에서 공제를 뺀 금액' : '' }, { label: '적용 세율', amount: b.value, text: b.value + '%', note: '누진공제 ' + SC.won(b.deduct) }, { label: '종합소득세 산출세액', amount: tax }, { label: '지방소득세', amount: local, note: '산출세액의 ' + I.localRate.value + '%' }],
      total: { label: '합계', amount: tax + local, note: '세액공제 전' }, sentence: '과세표준 ' + SC.won(base) + '의 산출세액은 ' + SC.won(tax) + ', 지방소득세를 더하면 ' + SC.won(tax + local) + '입니다.' };
  };
})();
