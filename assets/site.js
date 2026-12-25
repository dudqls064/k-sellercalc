/* 공통 도구: 원화 표시, 입력 읽기, 정산서 그리기, 복사, 표 검색 */
(function () {
  'use strict';
  var SC = window.SC = { calc: {} };
  var MAX = 1000000000000;

  SC.round = function (n) { return Math.floor(n + 0.5 + 1e-6); };
  SC.pct = function (amount, rate) { return SC.round(amount * rate / 100); };
  SC.won = function (n) { return (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('ko-KR') + '원'; };
  SC.rate = function (part, whole) { return whole > 0 ? (Math.round(part / whole * 1000) / 10) + '%' : '-'; };
  SC.find = function (list, key) {
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return list[0];
  };

  function parseMoney(text) {
    var s = String(text).replace(/[,\s원]/g, '');
    if (s === '') return null;
    if (!/^\d+$/.test(s)) return NaN;
    return Number(s);
  }

  function readForm(form) {
    var out = {}, error = null;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.closest('[hidden]')) return;
      if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; return; }
      if (el.type === 'checkbox') { out[el.name] = el.checked; return; }
      if (el.tagName === 'SELECT') { out[el.name] = el.value; return; }
      var label = el.getAttribute('data-label'), bad = null, v;
      if (el.hasAttribute('data-rate')) {
        v = el.value.trim() === '' ? NaN : Number(el.value);
        if (!(v >= 0 && v <= 100)) bad = label + ': 0~100 사이 숫자를 입력해 주세요.';
      } else {
        v = parseMoney(el.value);
        if (v === null) { if (el.required) bad = label + ': 금액을 입력해 주세요.'; v = 0; }
        else if (isNaN(v)) bad = label + ': 0 이상의 숫자만 입력해 주세요.';
        else if (v > MAX) bad = label + ': 1조 원 이하로 입력해 주세요.';
        else if (v === 0 && el.required) bad = label + ': 1원 이상을 입력해 주세요.';
      }
      if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      if (bad && !error) error = bad;
      out[el.name] = v;
    });
    return { values: out, error: error };
  }

  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function amountText(row) {
    var sign = row.kind === 'minus' ? '−' : '';
    if (row.max != null && row.max !== row.amount) return sign + SC.won(row.amount) + ' ~ ' + SC.won(row.max);
    return (row.amount === 0 ? '' : sign) + SC.won(row.amount);
  }

  function render(box, res) {
    var slip = box.querySelector('[data-slip]'), say = box.querySelector('[data-say]'), notes = box.querySelector('[data-notes]');
    slip.textContent = ''; notes.textContent = '';
    box.querySelector('[data-copy]').disabled = !!res.error;
    say.classList.toggle('is-error', !!res.error);
    if (res.error) { say.textContent = res.error; return; }
    res.rows.concat([res.total]).forEach(function (r) {
      var line = node('div', 'slip-row ' + (r === res.total ? 'is-total' : 'is-' + (r.kind || 'info')));
      var dt = node('dt', null, r.label);
      if (r.note) dt.appendChild(node('small', null, r.note));
      line.appendChild(dt);
      line.appendChild(node('dd', null, r.text != null ? r.text : amountText(r)));
      slip.appendChild(line);
    });
    say.textContent = res.sentence;
    (res.notes || []).forEach(function (t) { notes.appendChild(node('li', null, t)); });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var t = node('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var done = false; try { done = document.execCommand('copy'); } catch (e) { done = false; }
      document.body.removeChild(t); done ? ok() : fail();
    });
  }

  SC.mount = function (name, onChange) {
    var form = document.getElementById('calc-form'), box = document.getElementById('calc-result');
    if (!form || !box) return;
    form.hidden = false; box.hidden = false;
    function run() {
      if (onChange) onChange(form);
      var input = readForm(form);
      render(box, input.error ? { error: input.error } : SC.calc[name](input.values));
    }
    form.addEventListener('input', function (e) {
      var el = e.target;
      if (el.hasAttribute('data-money')) {
        var v = parseMoney(el.value);
        if (v !== null && !isNaN(v) && v <= MAX) {
          var tail = el.value.length - el.selectionEnd;
          el.value = v.toLocaleString('ko-KR');
          var pos = Math.max(0, el.value.length - tail);
          el.setSelectionRange(pos, pos);
        }
      }
      run();
    });
    form.addEventListener('change', run);
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    var btn = box.querySelector('[data-copy]');
    btn.addEventListener('click', function () {
      var lines = Array.prototype.map.call(box.querySelectorAll('.slip-row'), function (r) {
        return r.querySelector('dt').firstChild.textContent + ': ' + r.querySelector('dd').textContent;
      });
      function flash(t) { btn.textContent = t; setTimeout(function () { btn.textContent = '결과 복사'; }, 1600); }
      copyText(document.querySelector('h1').textContent + '\n' + lines.join('\n') + '\n(참고용 예상 금액)')
        .then(function () { flash('복사했습니다'); }, function () { flash('복사하지 못했습니다'); });
    });
    run();
  };

  /* 표 검색 */
  document.addEventListener('DOMContentLoaded', function () {
    var q = document.querySelector('[data-filter]');
    if (!q) return;
    var rows = document.querySelectorAll('#' + q.getAttribute('data-filter') + ' tbody tr');
    var count = document.querySelector('[data-filter-count]');
    q.closest('[hidden]') && (q.closest('[hidden]').hidden = false);
    function run() {
      var words = q.value.trim().toLowerCase().split(/\s+/), n = 0;
      Array.prototype.forEach.call(rows, function (tr) {
        var t = tr.textContent.toLowerCase();
        var hit = words.every(function (w) { return t.indexOf(w) >= 0; });
        tr.hidden = !hit; if (hit) n++;
      });
      count.textContent = n ? n + '개 항목' : '맞는 항목이 없습니다. 더 짧은 낱말로 찾아보세요.';
    }
    q.addEventListener('input', run); run();
  });
})();
