/* ============================================================
   03 药品卡详情
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var USAGE_OPTIONS = [
    '每日三次，饭后口服',
    '每日两次，早晚口服',
    '每日一次，睡前口服'
  ];

  /** 缺失参数兜底 med-a；非法 id 返回 null 由 mount 提示返回 */
  function resolveMed(params) {
    var id = params && params[0];
    if (!id) return App.medById('med-a') || (App.state.meds || [])[0] || null;
    return App.medById(id);
  }

  function pillPhrase(n) {
    if (n === 0.5) return '半片';
    if (n === 0.25) return '四分之一片';
    if (n === 0.75) return '四分之三片';
    return n + ' 片';
  }

  function tabletArt() {
    return (
      '<svg class="med-pillart" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="medPillArt" x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0" stop-color="#ffffff"/>' +
            '<stop offset="0.5" stop-color="#dce9fa"/>' +
            '<stop offset="1" stop-color="#9cbbeb"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<circle cx="24" cy="24" r="15.4" fill="url(#medPillArt)" stroke="#b6ccea" stroke-width="1.2"/>' +
        '<path d="M10.4 24h27.2" stroke="#9db6dd" stroke-width="1.4" stroke-linecap="round"/>' +
        '<ellipse cx="19.4" cy="17.6" rx="5.6" ry="3.6" fill="#ffffff" opacity="0.6"/>' +
      '</svg>'
    );
  }

  function infoRow(opts) {
    return (
      '<article class="card med-info">' +
        '<span class="med-info__ic">' + C.icon(opts.icon, '', 22) + '</span>' +
        '<div class="med-info__main">' +
          '<h3 class="med-info__title">' + opts.title + '</h3>' +
          '<p class="med-info__sub">' + opts.sub + '</p>' +
        '</div>' +
        '<div class="med-info__value">' + opts.value + '</div>' +
      '</article>'
    );
  }

  function stockValue(med) {
    var days = typeof med.daysLeft === 'number' ? med.daysLeft : null;
    if (typeof med.stock === 'number') {
      return '<span class="med-info__num">剩余 <b class="num">' + med.stock + '</b> 片</span>' +
        (days !== null ? '<small>还够 <b class="num">' + days + '</b> 天</small>' : '') +
        '<small>效期待核对</small>';
    }
    return '<span class="med-info__num">余量待核对</span>' +
      (days !== null ? '<small>还够 <b class="num">' + days + '</b> 天</small>' : '') +
      '<small>效期待核对</small>';
  }

  /** 余量 ≤7 天：警示胶囊 + 还够 N 天 */
  function warnHtml(med) {
    if (typeof med.daysLeft !== 'number' || med.daysLeft > 7 || !med.active) return '';
    return (
      '<div class="med-warn">' +
        C.icon('alert', 'med-warn__ic', 20) +
        '<div class="med-warn__main">' +
          '<span class="badge badge--danger">余量不足</span>' +
          '<p class="med-warn__text">按当前用法，还够 <b class="num">' + med.daysLeft +
            '</b> 天，请提前准备或续方（演示）。</p>' +
        '</div>' +
      '</div>'
    );
  }

  function chipGroup(label, group, values, selected) {
    return (
      '<div class="med-field">' +
        '<span class="med-field__label">' + label + '</span>' +
        '<div class="med-chips">' +
          values.map(function (v) {
            return (
              '<button type="button" class="med-chip' + (v === selected ? ' is-active' : '') + '"' +
                ' data-group="' + group + '" data-value="' + v + '">' + v + '</button>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function openUsageSheet(med) {
    var options = USAGE_OPTIONS.map(function (opt) {
      var on = med.usage === opt;
      return (
        '<button type="button" class="med-usage-opt' + (on ? ' is-active' : '') + '" data-usage="' + opt + '">' +
          '<span class="med-usage-opt__text">' + opt + '</span>' +
          (on
            ? C.icon('checkCircle', 'med-usage-opt__mark', 20)
            : C.icon('chevronRight', 'med-usage-opt__chev', 18)) +
        '</button>'
      );
    }).join('');

    var api = App.sheet({
      title: '改用法',
      sub: '演示数据 · 以核对后的用法为准',
      dismissible: false,
      body:
        '<div class="med-sheet-cur">' +
          '<span class="med-sheet-cur__label">当前用法</span>' +
          '<p class="med-sheet-cur__text">' + (med.usageDetail || med.usage || '待核对') + '</p>' +
        '</div>' +
        '<div class="med-usage-list">' + options + '</div>',
      actions: [{ label: '取消', kind: 'ghost' }]
    });

    Array.prototype.forEach.call(api.root.querySelectorAll('[data-usage]'), function (btn) {
      btn.addEventListener('click', function () {
        var opt = btn.getAttribute('data-usage');
        med.usage = opt;
        med.usageDetail = opt + '，每次 ' + pillPhrase(med.perDose);
        App.save();
        api.close();
        App.toast('用法已更新');
      });
    });
  }

  function openRecordSheet(med) {
    var sel = { date: '今天', time: '午饭后', count: '1 片' };

    var api = App.sheet({
      title: '补记录',
      sub: med.name + ' · 演示数据',
      dismissible: false,
      body:
        '<div class="med-form">' +
          chipGroup('日期', 'date', ['今天', '昨天'], sel.date) +
          chipGroup('时段', 'time', ['早起后', '午饭后', '睡前'], sel.time) +
          chipGroup('片数', 'count', ['1 片', '半片'], sel.count) +
        '</div>' +
        '<p class="med-form__note">补记录只用于补齐历史记录，不会改变今天的提醒时间。</p>',
      actions: [
        {
          label: '保存记录',
          kind: 'primary',
          onClick: function () {
            App.state.report.taken = (App.state.report.taken || 0) + 1;
            App.save();
            App.toast('补记录已保存');
          }
        },
        { label: '取消', kind: 'ghost' }
      ]
    });

    Array.prototype.forEach.call(api.root.querySelectorAll('.med-chip'), function (chip) {
      chip.addEventListener('click', function () {
        var group = chip.getAttribute('data-group');
        sel[group] = chip.getAttribute('data-value');
        Array.prototype.forEach.call(
          api.root.querySelectorAll('.med-chip[data-group="' + group + '"]'),
          function (other) {
            other.classList.toggle('is-active', other === chip);
          }
        );
      });
    });
  }

  App.registerPage('med', {
    title: '药品卡详情',

    render: function (params) {
      var topbar = C.topbar({ title: '药品卡详情' });
      var med = resolveMed(params);

      if (!med) {
        return topbar + '<div class="page__body med-body"><p class="dose-empty">没有找到这张药品卡。</p></div>';
      }

      return (
        topbar +
        '<div class="page__body med-body">' +
          '<header class="med-head">' +
            '<h1 class="med-head__name">' + med.name + '</h1>' +
            '<div class="med-head__meta">' +
              '<span>通用名：' + (med.generic || '演示数据') + '</span>' +
              '<span>商品名：' + (med.brand || '示例甲') + '</span>' +
            '</div>' +
          '</header>' +

          warnHtml(med) +

          '<div class="med-acts">' +
            '<button type="button" class="med-act" data-act="usage">' +
              C.icon('pencil', '', 20) + '<span>改用法</span>' +
            '</button>' +
            '<button type="button" class="med-act" data-act="record">' +
              '<span class="med-act__ic">' + C.icon('list', '', 20) +
                C.icon('plus', 'med-act__plus', 10) +
              '</span><span>补记录</span>' +
            '</button>' +
          '</div>' +

          '<section class="med-info-list" aria-label="药品信息">' +
            infoRow({
              icon: 'pill',
              title: '规格与剂型',
              sub: '示例规格 · 片剂',
              value: '<span>' + (med.spec || '示例规格 · 片剂') + '</span>'
            }) +
            infoRow({
              icon: 'shieldCheck',
              title: '药品外观',
              sub: '外观示意',
              value: tabletArt() + '<small>' + (med.appearance || '圆形片剂') + '</small>'
            }) +
            infoRow({
              icon: 'calendarCheck',
              title: '效期与余量',
              sub: '效期待核对',
              value: stockValue(med)
            }) +
            infoRow({
              icon: 'doc',
              title: '用法与来源',
              sub: '按已核对用法记录',
              value: '<span>按已核对用法记录</span><small>来源：' + (med.source || '门诊处方') + '</small>'
            }) +
          '</section>' +

          '<div class="med-danger">' +
            '<button type="button" class="med-stop" data-act="stop">停用这个药</button>' +
            '<p class="med-stop__note">停用后不再提醒这顿药，已记录的内容会保留。</p>' +
          '</div>' +
        '</div>'
      );
    },

    mount: function (root, params) {
      var med = resolveMed(params);
      if (!med) {
        App.toast('没有找到这张药品卡');
        App.back();
        return;
      }

      var usage = root.querySelector('[data-act="usage"]');
      if (usage) usage.addEventListener('click', function () { openUsageSheet(med); });

      var record = root.querySelector('[data-act="record"]');
      if (record) record.addEventListener('click', function () { openRecordSheet(med); });

      var stop = root.querySelector('[data-act="stop"]');
      if (stop) {
        stop.addEventListener('click', function () {
          App.confirm({
            title: '停用' + med.name + '？',
            text: '停用后不再提醒这顿药，记录会保留。',
            okText: '停用',
            danger: true,
            onOk: function () {
              med.active = false;
              App.save();
              App.go('/cabinet');
              App.toast('已停用');
            }
          });
        });
      }
    }
  });
})();
