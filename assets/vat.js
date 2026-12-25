/* 간이과세자 부가가치세 */
(function () {
  'use strict';
  var SC = window.SC, F = window.KR_FEES, T = F.vatSimplified;
  SC.calc.vat = function (v) {
    var t = SC.find(T.types, v.type), buy = v.buy || 0;
    var before = SC.round(v.sales * t.value * F.vatRate.value / 10000), credit = Math.min(before, SC.pct(buy, T.purchaseCredit.value));
    var exempt = v.sales < T.exemptBelow.value, tax = exempt ? 0 : before - credit, notes = [];
    if (exempt) notes.push('연 공급대가가 ' + SC.won(T.exemptBelow.value) + ' 미만이라 납부의무 면제 대상으로 보입니다. 신고는 해야 합니다.');
    if (v.sales >= T.limit.value) notes.push('연 공급대가가 ' + SC.won(T.limit.value) + ' 이상이라 다음 해 7월 1일부터 일반과세자로 바뀌는 대상입니다.');
    return { rows: [{ label: '연 공급대가', amount: v.sales }, { label: '매출에 대한 세액', amount: before, note: '부가가치율 ' + t.value + '% × 세율 ' + F.vatRate.value + '%' }, { label: '매입 세금계산서 공제', amount: credit, kind: 'minus', note: T.purchaseCredit.value + '%' }],
      total: { label: '예상 납부세액', amount: tax }, notes: notes,
      sentence: exempt ? '계산상 세액은 ' + SC.won(before - credit) + '이지만 납부의무 면제 기준에 들어 예상 납부세액은 0원입니다.' : '예상 부가세 납부세액은 ' + SC.won(tax) + '입니다.' };
  };
})();
