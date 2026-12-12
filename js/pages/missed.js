/* ============================================================
   05 漏服处置
   安全约束：不输出任何医学结论，一切以医生或药师说明为准
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var CHOICE = 'consult';

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function nowHHMM() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  /** 路由参数优先；缺失时取第一顿待吃，再兜底午饭后 */
  function findDose(params) {
    var list = App.state.doses || [];
    var id = params && params[0];
    if (id) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i];
      }
    }
    for (var j = 0; j < list.length; j++) {
      if (list[j].status === 'pending') return list[j];
    }
    return App.doseById('noon') || list[0];
  }

  function consultIcon() {
    return (
      '<svg class="ic" width="26" height="26" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
        'aria-hidden="true" focusable="false">' +
        '<circle cx="8.6" cy="8.4" r="3.1"/>' +
        '<path d="M3.2 19.6c0-3.3 2.7-5.2 5.4-5.2 1.5 0 2.9.5 3.9 1.4"/>' +
        '<rect x="13.4" y="4.6" width="7.8" height="6.2" rx="1.8"/>' +
        '<path d="M15.6 10.8v2.2l2.4-2.2"/>' +
      '</svg>'
    );
  }

  function option(opts) {
    var cls = 'missed-opt' +
      (opts.disabled ? ' is-disabled' : '') +
      (opts.selected ? ' is-selected' : '');

    return (
      '<button type="button" class="' + cls + '" data-choice="' + opts.key + '"' +
        (opts.disabled ? ' aria-disabled="true"' : ' aria-pressed="' + (opts.selected ? 'true' : 'false') + '"') + '>' +
        '<span class="missed-opt__bubble missed-opt__bubble--' + opts.tone + '">' + opts.icon + '</span>' +
        '<span class="missed-opt__main">' +
          '<span class="missed-opt__title">' + opts.title + '</span>' +
          '<span class="missed-opt__desc">' + opts.desc + '</span>' +
        '</span>' +
      '</button>'
    );
  }

  function openContactSheet() {
    App.sheet({
      title: '联系医生或药师',
      sub: '演示状态 · 不会真实拨号',
      body:
        '<p class="missed-sheet-text">拿不准这顿药怎么处理时，先向医生或药师说明情况，' +
          '按他给出的说明处理，不要自行决定补服或跳过。</p>',
      actions: [
        {
          label: '电话咨询 400-000-0000',
          kind: 'primary',
          onClick: function () {
            App.toast('正在呼叫 400-000-0000（演示）');
          }
        },
        {
          label: '在线留言',
          kind: 'ghost',
          onClick: function () {
            App.toast('已留言，医生或药师会尽快回复（演示）');
          }
        },
        { label: '取消', kind: 'ghost' }
      ]
    });
  }

  App.registerPage('missed', {
    title: '漏服处置',

    render: function (params) {
      var dose = findDose(params);
      var canMark = dose && dose.status === 'pending';
      var markLabel = canMark
        ? '记录为漏服'
        : (dose && dose.status === 'missed' ? '已记录为漏服' : '这顿已不是待吃状态');

      /* 可补服 / 跳过 均未核对、不可选，进入时固定选中「咨询」 */
      return (
        C.topbar({
          title: '漏服处置',
          sub: dose
            ? '<span class="num">' + dose.time + '</span> · ' + dose.label + ' · 演示数据'
            : '演示数据'
        }) +
        '<div class="page__body missed-body">' +
          '<h1 class="missed-title">这顿药忘了吃，<br>现在怎么办？</h1>' +
          '<p class="missed-sub">当前没有已核对的漏服说明</p>' +

          '<section class="missed-list" aria-label="漏服处置选项">' +
            option({
              key: 'take',
              tone: 'blue',
              icon: C.icon('bottle', '', 26),
              title: '可补服',
              desc: '需有医生或药师确认的说明<br>才能补服',
              disabled: true
            }) +
            option({
              key: 'skip',
              tone: 'mint',
              icon: C.icon('clock', '', 26),
              title: '跳过',
              desc: '需有明确的跳过说明<br>才能跳过',
              disabled: true
            }) +
            option({
              key: 'consult',
              tone: 'warm',
              icon: consultIcon(),
              title: '咨询',
              desc: '现在还不能确定怎么处理',
              selected: true
            }) +
          '</section>' +

          '<p class="missed-note">演示内容不构成医学建议。能否补服、是否跳过，' +
            '请以医生或药师的说明为准。「记录为漏服」只是把这一顿记下来，' +
            '不会给出任何用药结论。</p>' +
        '</div>' +
        '<div class="page__footer"><div class="missed-foot">' +
          '<button type="button" class="btn btn--primary btn--block" data-act="contact">' +
            C.icon('phone', 'btn__ic', 21) + '联系医生或药师' +
          '</button>' +
          '<button type="button" class="btn btn--ghost btn--block" data-act="mark-missed"' +
            (canMark ? '' : ' disabled') + '>' +
            markLabel +
          '</button>' +
        '</div></div>'
      );
    },

    mount: function (root, params) {
      var dose = findDose(params);

      if (App.state.missedChoice !== CHOICE) {
        App.state.missedChoice = CHOICE;
        App.save();
      }

      Array.prototype.forEach.call(root.querySelectorAll('[data-choice]'), function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-choice');

          if (key === 'take') {
            App.toast('需要医生或药师确认后才能补服');
            return;
          }
          if (key === 'skip') {
            App.toast('需要明确的跳过说明才能跳过');
            return;
          }

          App.state.missedChoice = CHOICE;
          App.save();
          Array.prototype.forEach.call(root.querySelectorAll('[data-choice]'), function (other) {
            var on = other === btn;
            other.classList.toggle('is-selected', on);
            if (!other.hasAttribute('aria-disabled')) {
              other.setAttribute('aria-pressed', on ? 'true' : 'false');
            }
          });
        });
      });

      var contact = root.querySelector('[data-act="contact"]');
      if (contact) contact.addEventListener('click', openContactSheet);

      var mark = root.querySelector('[data-act="mark-missed"]');
      if (mark && !mark.disabled) {
        mark.addEventListener('click', function () {
          if (!dose || dose.status !== 'pending') {
            App.toast('这顿已不是待吃状态');
            return;
          }
          App.confirm({
            title: '记录这顿为漏服？',
            text: '记录后，' + dose.label + ' ' + dose.time + ' 这顿会显示「已漏服」，' +
              '并计入复诊统计。能不能补服，请以医生或药师的说明为准（演示）。',
            okText: '记录为漏服',
            onOk: function () {
              if (dose.status !== 'pending') {
                App.toast('这顿已不是待吃状态');
                return;
              }
              dose.status = 'missed';
              dose.missedAt = nowHHMM();
              App.state.report.missed = (App.state.report.missed || 0) + 1;
              App.save();
              App.go('/home');
              App.toast('已记录 ' + dose.time + ' 这顿漏服');
            }
          });
        });
      }
    }
  });
})();
