/* ============================================================
   18 药匣（药品清单 · 设计稿缺失的补充页）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  function stockText(med) {
    if (typeof med.stock === 'number') {
      return '剩余 <b class="num">' + med.stock + '</b> 片';
    }
    return '余量待核对';
  }

  function medCard(med) {
    var tone = med.tone === 'teal' ? 'teal' : 'blue';
    return (
      '<article class="card card--tap cab-med" role="button" tabindex="0" data-go="/med/' + med.id + '">' +
        '<span class="cab-med__ic cab-med__ic--' + tone + '">' + C.medPhoto(med, 'cab-med__photo') + '</span>' +
        '<div class="cab-med__main">' +
          '<h2 class="cab-med__name">' + med.name + '</h2>' +
          '<p class="cab-med__usage">' + (med.usage || '用法待核对') + '</p>' +
        '</div>' +
        '<div class="cab-med__stock' + (typeof med.stock === 'number' ? '' : ' is-pending') + '">' +
          stockText(med) +
        '</div>' +
      '</article>'
    );
  }

  function entries() {
    return (
      '<section class="card cab-entries" aria-label="药匣入口">' +
        '<button type="button" class="cab-entry" data-go="/supply">' +
          '<span class="cab-entry__ic">' + C.icon('bottle', '', 22) + '</span>' +
          '<span class="cab-entry__main">' +
            '<span class="cab-entry__title">疗程与余量</span>' +
            '<span class="cab-entry__sub">看看药还够几天</span>' +
          '</span>' +
          '<span class="cab-entry__chev">' + C.icon('chevronRight', '', 19) + '</span>' +
        '</button>' +
        '<button type="button" class="cab-entry" data-act="remind">' +
          '<span class="cab-entry__ic">' + C.icon('bell', '', 22) + '</span>' +
          '<span class="cab-entry__main">' +
            '<span class="cab-entry__title">余药提醒设置</span>' +
            '<span class="cab-entry__sub">药快用完时提前准备</span>' +
          '</span>' +
          '<span class="cab-entry__chev">' + C.icon('chevronRight', '', 19) + '</span>' +
        '</button>' +
      '</section>'
    );
  }

  function emptyState() {
    return (
      '<section class="card cab-empty">' +
        '<span class="cab-empty__ic">' + C.icon('cabinet', '', 30) + '</span>' +
        '<h2 class="cab-empty__title">药匣还是空的</h2>' +
        '<p class="cab-empty__text">跟着引导，把早、中、晚三顿各加一种药，就能按顿提醒你吃药。</p>' +
        '<button type="button" class="btn btn--primary btn--block cab-empty__cta" data-go="/guide">' +
          '跟着引导添加用药' +
        '</button>' +
      '</section>'
    );
  }

  function openRemindSheet() {
    var api = App.sheet({
      title: '余药提醒设置',
      sub: '演示状态 · 不会真实推送',
      body:
        '<div class="cab-remind">' +
          '<div class="cab-remind__row">' +
            '<div class="cab-remind__main">' +
              '<p class="cab-remind__title">药量不足 7 天时提醒</p>' +
              '<p class="cab-remind__sub">每天提醒一次，直到补药或改用量</p>' +
            '</div>' +
            '<button type="button" class="cab-remind__toggle" data-switch aria-pressed="true" aria-label="药量不足提醒">' +
              '<span class="switch is-on"></span>' +
            '</button>' +
          '</div>' +
          '<p class="cab-remind__note">提醒只发给本人；是否同步给家属，由「家属协同」决定。</p>' +
        '</div>',
      actions: [{ label: '知道了', kind: 'ghost' }]
    });

    var toggle = api.root.querySelector('[data-switch]');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      var sw = toggle.querySelector('.switch');
      var on = sw.classList.toggle('is-on');
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      App.toast(on ? '余药提醒已开启（演示）' : '余药提醒已关闭（演示）');
    });
  }

  App.registerPage('cabinet', {
    title: '药匣',
    tab: 'cabinet',

    render: function () {
      var meds = App.activeMeds();

      var head =
        '<header class="cab-head">' +
          '<div>' +
            '<h1 class="cab-title">药匣</h1>' +
            '<p class="cab-sub">共 <span class="num">' + meds.length + '</span> 种在用药</p>' +
          '</div>' +
          '<button type="button" class="cab-add" data-go="/scan" aria-label="添加药品">' +
            C.icon('plus', '', 17) + '添加' +
          '</button>' +
        '</header>';

      var content = meds.length
        ? '<section class="cab-list" aria-label="在用药">' + meds.map(medCard).join('') + '</section>' + entries()
        : emptyState();

      return '<div class="page__body cab-body">' + head + content + '</div>';
    },

    mount: function (root) {
      var remind = root.querySelector('[data-act="remind"]');
      if (remind) remind.addEventListener('click', openRemindSheet);
    }
  });
})();
