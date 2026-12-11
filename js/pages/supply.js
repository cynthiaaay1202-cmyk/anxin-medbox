/* ============================================================
   06 疗程与余量（栈页面）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var REFILL_OPTIONS = [
    { label: '12月20日', value: '12月20日' },
    { label: '12月27日', value: '12月27日' },
    { label: '暂不设置', value: '' }
  ];

  var VISIT_OPTIONS = [
    { label: '12月18日', value: '12月18日' },
    { label: '12月25日', value: '12月25日' }
  ];

  function firstEmptyMed() {
    var list = App.activeMeds().slice().sort(function (a, b) {
      return (Number(a.daysLeft) || 0) - (Number(b.daysLeft) || 0);
    });
    return list[0] || null;
  }

  function refillText() {
    return App.state.supply.refillDate || '还没填写';
  }

  function visitText() {
    return App.state.supply.visitDate || '还没填写';
  }

  function statHtml(icon, value, unit, cap) {
    return (
      '<div class="supply-stat">' +
        '<div class="supply-stat__top">' +
          '<span class="supply-stat__ic">' + C.icon(icon, '', 24) + '</span>' +
          '<b class="supply-stat__num num">' + value + '</b>' +
          '<span class="supply-stat__unit">' + unit + '</span>' +
        '</div>' +
        '<p class="supply-stat__cap">' + cap + '</p>' +
      '</div>'
    );
  }

  function medRowHtml(med) {
    var hasStock = med.stock !== null && med.stock !== undefined;
    var icon = med.tone === 'teal' ? 'bottle' : 'capsule';
    return (
      '<button type="button" class="list-row supply-med" data-go="/med/' + med.id + '">' +
        '<span class="list-row__icon supply-med__ic supply-med__ic--' + (med.tone || 'blue') + '">' +
          C.icon(icon, '', 26) +
        '</span>' +
        '<span class="list-row__main"><span class="list-row__title">' + med.name + '</span></span>' +
        '<span class="supply-med__value' + (hasStock ? '' : ' supply-med__value--muted') + '">' +
          (hasStock ? '剩余 <b class="num">' + med.stock + '</b> 片' : '余量待核对') +
        '</span>' +
        C.icon('chevronRight', 'list-row__chev', 18) +
      '</button>'
    );
  }

  function optionHtml(opt, active) {
    return (
      '<button type="button" class="supply-opt' + (active ? ' is-active' : '') +
        '" data-value="' + opt.value + '">' +
        '<span class="supply-opt__label">' + opt.label + '</span>' +
        '<span class="supply-opt__check">' + C.icon('check', '', 16) + '</span>' +
      '</button>'
    );
  }

  function updateRow(root, type) {
    var el = root.querySelector('[data-' + type + '-value]');
    if (!el) return;
    el.textContent = type === 'refill' ? refillText() : visitText();
  }

  function bindOptions(api, root, type) {
    var done = false;
    var btns = api.root.querySelectorAll('[data-value]');
    Array.prototype.forEach.call(btns, function (btn) {
      btn.addEventListener('click', function () {
        if (done) return;
        done = true;
        var value = btn.getAttribute('data-value') || '';
        if (type === 'refill') {
          App.state.supply.refillDate = value;
        } else {
          App.state.supply.visitDate = value;
        }
        App.save();
        api.close();
        updateRow(root, type);
        App.toast(type === 'refill' ? '续方日期已更新' : '复诊日期已保存');
      });
    });
  }

  function openDateSheet(root, type) {
    var current = type === 'refill' ? (App.state.supply.refillDate || '') : (App.state.supply.visitDate || '');
    var options = type === 'refill' ? REFILL_OPTIONS : VISIT_OPTIONS;
    var isRefill = type === 'refill';

    var body =
      '<div class="supply-opts">' +
        options.map(function (opt) { return optionHtml(opt, current === opt.value); }).join('') +
      '</div>';

    var api = App.sheet({
      title: isRefill ? '续方日期' : '复诊日期',
      sub: '演示数据 · 选一个提醒自己',
      body: body,
      actions: [{ label: '取消', kind: 'ghost' }]
    });

    bindOptions(api, root, type);
  }

  App.registerPage('supply', {
    title: '疗程与余量',

    render: function () {
      var s = App.state;
      if (!s.supply) s.supply = { refillDate: '', visitDate: '已保存' };

      var first = firstEmptyMed();
      var days = first && first.daysLeft !== null && first.daysLeft !== undefined ? String(first.daysLeft) : '—';
      var stock = first && first.stock !== null && first.stock !== undefined ? String(first.stock) : '—';
      var medRows = (s.meds || []).slice(0, 2).map(medRowHtml).join('');

      return (
        '<div class="supply-top">' +
          C.topbar({ title: '疗程与余量', right: '<span class="supply-demo">演示数据</span>' }) +
        '</div>' +
        '<div class="page__body supply-body">' +
          '<section class="card supply-hero">' +
            '<div class="supply-hero__head">' +
              '<span class="supply-hero__ic">' + C.icon('bottle', '', 26) + '</span>' +
              '<h2 class="supply-hero__title">' +
                (first ? '最先用完：' + first.name : '暂无在用药品') +
              '</h2>' +
            '</div>' +
            '<div class="supply-stats">' +
              statHtml('calendarCheck', days, '天', '预计可用') +
              '<span class="supply-stats__div"></span>' +
              statHtml('pill', stock, '片', '实存余量') +
            '</div>' +
          '</section>' +

          '<section class="card list-card supply-dates">' +
            '<button type="button" class="list-row" data-refill>' +
              '<span class="list-row__icon">' + C.icon('calendar', '', 24) + '</span>' +
              '<span class="list-row__main"><span class="list-row__title">续方日期</span></span>' +
              '<span class="list-row__value supply-value" data-refill-value>' + refillText() + '</span>' +
              C.icon('chevronRight', 'list-row__chev', 18) +
            '</button>' +
            '<button type="button" class="list-row" data-visit>' +
              '<span class="list-row__icon">' + C.icon('clipboard', '', 24) + '</span>' +
              '<span class="list-row__main"><span class="list-row__title">复诊日期</span></span>' +
              '<span class="list-row__value supply-value" data-visit-value>' + visitText() + '</span>' +
              C.icon('chevronRight', 'list-row__chev', 18) +
            '</button>' +
          '</section>' +

          C.sectionTitle('余药清单') +
          '<section class="card list-card supply-meds">' + medRows + '</section>' +
        '</div>'
      );
    },

    mount: function (root) {
      var refill = root.querySelector('[data-refill]');
      if (refill) refill.addEventListener('click', function () { openDateSheet(root, 'refill'); });

      var visit = root.querySelector('[data-visit]');
      if (visit) visit.addEventListener('click', function () { openDateSheet(root, 'visit'); });
    }
  });
})();
