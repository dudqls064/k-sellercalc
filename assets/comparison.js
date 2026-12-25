/* 같은 가격으로 7개 플랫폼 비교 */
(function () {
  'use strict';
  var SC = window.SC, F = window.KR_FEES, P = F.comparison;
  function index(list, major) { for (var i = 0; i < list.length; i++) if (list[i].major === major && !list[i].sub) return i; return 0; }
  SC.compare = function (price) {
    var cat = index(F.coupang.categories, P.coupangCategory);
    function net(name, v) { var r = SC.calc[name](v).total; return r.max != null ? r.max : r.amount; }
    return {
      coupang: net('coupang', { cat: cat, price: price }),
      rocket: net('rocket', { cat: cat, size: P.rocketSize, price: price }),
      smartstore: net('smartstore', { grade: P.smartstoreGrade, sales: P.smartstoreSales, price: price }),
      gmarket: net('esm', { site: 'gmarket', cat_gmarket: index(F.esm.gmarket, P.esmCategory), price: price }),
      auction: net('esm', { site: 'auction', cat_auction: index(F.esm.auction, P.esmCategory), price: price }),
      baemin: net('delivery', { app: 'baemin', mode: 'delivery', tier: P.deliveryTier, payRate: F.delivery.paymentRate.value, price: price }),
      kmong: net('kmong', { price: price })
    };
  };
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.querySelector('[data-presets]');
    if (!bar) return;
    bar.hidden = false;
    var say = document.querySelector('[data-compare-say]');
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button'); if (!btn) return;
      var price = Number(btn.value), r = SC.compare(price);
      Array.prototype.forEach.call(bar.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      Object.keys(r).forEach(function (k) {
        var tr = document.querySelector('[data-row="' + k + '"]');
        tr.querySelector('[data-out]').textContent = SC.won(price - r[k]);
        tr.querySelector('[data-net]').textContent = SC.won(r[k]);
        tr.querySelector('[data-pct]').textContent = SC.rate(price - r[k], price);
      });
      say.textContent = SC.won(price) + ' 기준으로 표를 바꿨습니다.';
    });
  });
})();
