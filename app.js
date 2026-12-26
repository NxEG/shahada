/* «شهادة» — مولّد شهادات عربى يعمل بالكامل على الجهاز. */
(function () {
  'use strict';

  var MM = 96 / 25.4; // px per mm (CSS reference)
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var TEMPLATES = [
    { id: 'classic', name: 'كلاسيكى' },
    { id: 'modern', name: 'حديث' },
    { id: 'ornate', name: 'زخرفى' },
    { id: 'plain', name: 'بسيط' }
  ];
  var SIZES = {
    a4: { w: 210, h: 297, pad: 16, nameMax: 210 - 32 - 18 },
    a5: { w: 148, h: 210, pad: 11, nameMax: 148 - 22 - 12 }
  };

  var state = {
    template: 'classic',
    size: 'a4',
    index: 0
  };

  function ar(value) {
    return String(value).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  function $(id) { return document.getElementById(id); }

  function parseNames(raw) {
    return String(raw || '')
      .split(/\r?\n/)
      .map(function (s) { return s.replace(/\s+/g, ' ').trim(); })
      .filter(function (s) { return s.length > 0; });
  }

  function toArabicDigits(text) {
    return String(text)
      .replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; })
      .replace(/\//g, ' ');
  }

  function formatDate(value) {
    // التاريخ نص عربى حر: بنحوّل أى أرقام لاتينية لعربية، وبنعرضه زى ما هو
    return toArabicDigits(String(value || '').replace(/\s+/g, ' ').trim());
  }

  /* ── قياس الاسم: أكبر حجم خط يدخل فى سطر واحد ── */
  var measureCanvas = document.createElement('canvas');
  var measureCtx = measureCanvas.getContext('2d');
  var MAX_PT = 40, MIN_PT = 14;

  function measureWidth(text, pt) {
    measureCtx.font = '700 ' + (pt * 96 / 72) + 'px Cairo'; // pt → px
    return measureCtx.measureText(text).width;
  }

  function fitNameSize(text, availableMm) {
    var availablePx = availableMm * MM;
    var lo = MIN_PT, hi = MAX_PT, best = MIN_PT;
    for (var i = 0; i < 18; i++) {
      var mid = (lo + hi) / 2;
      if (measureWidth(text, mid) <= availablePx) { best = mid; lo = mid; }
      else { hi = mid; }
      if (hi - lo < 0.25) break;
    }
    return { pt: Math.max(MIN_PT, Math.floor(best * 2) / 2), tooLong: measureWidth(text, MIN_PT) > availablePx };
  }


  /* ── ختم الشهادة: نجمة مششّرة + دايرة داخلية + علامة ✓ (SVG بخطوط) ── */
  function buildSeal() {
    var size = 30;   // mm
    var spikes = 24;
    var pts = [];
    for (var i = 0; i < spikes * 2; i++) {
      var r = i % 2 === 0 ? 49 : 36;
      var a = (Math.PI * i) / spikes;
      pts.push((50 + r * Math.sin(a)).toFixed(2) + ',' + (50 - r * Math.cos(a)).toFixed(2));
    }
    var pts2 = [];
    for (var j = 0; j < spikes * 2; j++) {
      var r2 = j % 2 === 0 ? 46 : 36.5;
      var a2 = (Math.PI * j) / spikes;
      pts2.push((50 + r2 * Math.sin(a2)).toFixed(2) + ',' + (50 - r2 * Math.cos(a2)).toFixed(2));
    }
    var wrap = document.createElement('div');
    wrap.className = 'seal';
    wrap.style.width = size + 'mm';
    wrap.style.height = size + 'mm';
    wrap.innerHTML =
      '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">' +
        '<polygon points="' + pts.join(' ') + '" fill="#C9A227"/>' +
        '<polygon points="' + pts2.join(' ') + '" fill="#D9B33C"/>' +
        '<circle cx="50" cy="50" r="31" fill="#FBF7EE"/>' +
        '<circle cx="50" cy="50" r="31" fill="none" stroke="#9d7c14" stroke-width="2"/>' +
        '<path d="M36 51l9 9 19-21" fill="none" stroke="#9d7c14" stroke-width="6.5" ' +
          'stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
    return wrap;
  }

  /* ── بناء شهادة ── */
  function buildSheet(name, opts) {
    var size = SIZES[opts.size];
    var fit = fitNameSize(name, size.nameMax);

    var sheet = document.createElement('div');
    sheet.className = 'sheet t-' + opts.template + (opts.size === 'a5' ? ' a5' : '');

    var inner = document.createElement('div');
    inner.className = 'inner';
    var main = document.createElement('div');
    main.className = 'main';

    if (opts.template !== 'plain') {
      main.appendChild(buildSeal());
    }

    var headBlock = document.createElement('div');
    headBlock.className = 'headblock';
    var head = document.createElement('div');
    head.className = 'head';
    head.textContent = opts.title || 'شهادة تقدير';
    headBlock.appendChild(head);
    var rule = document.createElement('div');
    rule.className = 'rule';
    headBlock.appendChild(rule);
    main.appendChild(headBlock);

    var lead = document.createElement('div');
    lead.className = 'lead';
    lead.textContent = 'تُمنح هذه الشهادة إلى';
    main.appendChild(lead);

    var nameEl = document.createElement('div');
    nameEl.className = 'name';
    nameEl.textContent = name;
    nameEl.style.fontSize = fit.pt + 'pt';
    main.appendChild(nameEl);

    var body = document.createElement('div');
    body.className = 'body';
    body.textContent = opts.body || '';
    main.appendChild(body);

    var meta = document.createElement('div');
    meta.className = 'meta';
    var dateEl = document.createElement('div');
    dateEl.textContent = opts.dateText || '';
    var sign = document.createElement('div');
    sign.className = 'sign';
    var line = document.createElement('div');
    line.className = 'line';
    var signText = document.createElement('div');
    signText.textContent = opts.sign || '';
    sign.appendChild(line);
    sign.appendChild(signText);
    inner.appendChild(main);
    meta.appendChild(sign);   // يمين: بداية القراءة
    meta.appendChild(dateEl); // شمال
    inner.appendChild(meta);

    sheet.appendChild(inner);
    sheet.dataset.fitPt = String(fit.pt);
    sheet.dataset.tooLong = fit.tooLong ? '1' : '0';
    return sheet;
  }

  function currentOptions() {
    return {
      template: state.template,
      size: state.size,
      title: $('title').value.trim(),
      body: $('body').value.trim(),
      sign: $('sign').value.trim(),
      dateText: formatDate($('date').value)
    };
  }

  function names() { return parseNames($('names').value); }

  /* ── المعاينة ── */
  function renderPreview() {
    var list = names();
    var stage = $('stage');
    stage.innerHTML = '';
    $('count').textContent = list.length ? ar(list.length) + (list.length === 1 ? ' اسم' : ' أسماء') : '٠ اسم';

    if (!list.length) {
      $('pos').textContent = '٠ من ٠';
      var empty = document.createElement('p');
      empty.className = 'count';
      empty.style.padding = '24px';
      empty.textContent = 'اكتب الأسماء الأول — اسم فى كل سطر.';
      stage.appendChild(empty);
      $('fitWarn').hidden = true;
      return;
    }

    if (state.index >= list.length) state.index = 0;
    $('pos').textContent = ar(state.index + 1) + ' من ' + ar(list.length);

    var sheet = buildSheet(list[state.index], currentOptions());
    var box = document.createElement('div');
    box.style.transformOrigin = 'top center';
    box.appendChild(sheet);
    stage.appendChild(box);

    var size = SIZES[state.size];
    var sheetPx = size.w * MM;
    var stageW = stage.clientWidth - 20;
    var scale = Math.min(1, stageW / sheetPx);
    box.style.transform = 'scale(' + scale + ')';
    box.style.height = (size.h * MM * scale) + 'px';
    box.style.width = sheetPx + 'px';

    var warn = $('fitWarn');
    if (sheet.dataset.tooLong === '1') {
      warn.hidden = false;
      warn.textContent = 'الاسم أطول من المساحة — الخط أصغر حجم مسموح';
    } else if (parseFloat(sheet.dataset.fitPt) < MAX_PT - 0.5) {
      warn.hidden = false;
      warn.textContent = 'الاسم طويل، الخط اتصغّر لـ' + ar(Math.round((sheet.dataset.fitPt / MAX_PT) * 100)) + '٪';
    } else {
      warn.hidden = true;
    }
  }

  /* ── الطباعة ── */
  function renderPrint() {
    var list = names();
    var area = $('printArea');
    area.innerHTML = '';
    var opts = currentOptions();
    for (var i = 0; i < list.length; i++) area.appendChild(buildSheet(list[i], opts));
  }

  function updatePageSize() {
    var size = SIZES[state.size];
    var css = '@page { size: ' + (state.size === 'a4' ? 'A4' : 'A5') + ' portrait; margin: 0; }';
    $('pageSize').textContent = css;
    document.documentElement.style.setProperty('--sheet-w', size.w + 'mm');
  }

  /* ── القوالب ── */
  function renderTemplates() {
    var box = $('templates');
    box.innerHTML = '';
    TEMPLATES.forEach(function (tpl) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tpl';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(tpl.id === state.template));
      b.dataset.id = tpl.id;
      var mini = document.createElement('span');
      mini.className = 'mini ' + tpl.id;
      mini.appendChild(document.createElement('i'));
      var label = document.createElement('span');
      label.textContent = tpl.name;
      b.appendChild(mini);
      b.appendChild(label);
      b.addEventListener('click', function () {
        state.template = tpl.id;
        renderTemplates();
        renderPreview();
      });
      box.appendChild(b);
    });
  }

  /* ── ربط ── */
  function init() {
    var today = new Date();
    $('date').value = ar(today.getDate()) + ' ' + MONTHS[today.getMonth()] + ' ' + ar(today.getFullYear());

    renderTemplates();
    renderPreview();

    ['names', 'title', 'body', 'sign', 'date'].forEach(function (id) {
      $(id).addEventListener('input', renderPreview);
      $(id).addEventListener('change', renderPreview);
    });

    $('size').addEventListener('change', function () {
      state.size = this.value;
      updatePageSize();
      renderPreview();
    });

    $('clearBtn').addEventListener('click', function () {
      $('names').value = '';
      state.index = 0;
      renderPreview();
    });

    $('prevBtn').addEventListener('click', function () {
      var list = names();
      if (!list.length) return;
      state.index = (state.index - 1 + list.length) % list.length;
      renderPreview();
    });

    $('nextBtn').addEventListener('click', function () {
      var list = names();
      if (!list.length) return;
      state.index = (state.index + 1) % list.length;
      renderPreview();
    });

    $('printBtn').addEventListener('click', function () {
      if (!names().length) {
        $('names').focus();
        return;
      }
      renderPrint();
      window.print();
    });

    window.addEventListener('resize', function () {
      if (window.__shahadaResize) clearTimeout(window.__shahadaResize);
      window.__shahadaResize = setTimeout(renderPreview, 150);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { renderPreview(); });
    }

    updatePageSize();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* تجاهل */ });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
