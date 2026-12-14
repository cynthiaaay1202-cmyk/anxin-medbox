/* ============================================================
   11 今日缺省页（新账号：干净的今日）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  App.registerPage('empty', {
    title: '今日',
    tab: 'home',

    render: function () {
      return (
        '<div class="page__body empty-body">' +
          '<h1 class="empty-title">安心药匣</h1>' +
          '<p class="empty-date">今天还没有用药安排</p>' +

          '<section class="card empty-card">' +
            '<span class="empty-card__mark">' + C.icon('cabinet', '', 44) + '</span>' +
            '<h2 class="empty-card__title">先排好早、中、晚三顿</h2>' +
            '<p class="empty-card__desc">跟着引导，一顿加一种药，点几下就好；' +
              '加完就能看到今天的提醒。</p>' +
            '<div class="empty-steps" aria-hidden="true">' +
              '<span class="empty-step">' +
                '<span class="empty-step__ic">' + C.icon('sunRise', '', 22) + '</span>' +
                '<b>早起后</b>' +
              '</span>' +
              '<span class="empty-step">' +
                '<span class="empty-step__ic">' + C.icon('utensils', '', 22) + '</span>' +
                '<b>午饭后</b>' +
              '</span>' +
              '<span class="empty-step">' +
                '<span class="empty-step__ic">' + C.icon('moon', '', 22) + '</span>' +
                '<b>睡前</b>' +
              '</span>' +
            '</div>' +
          '</section>' +

          '<button type="button" class="btn btn--primary btn--block empty-cta" data-empty-guide>' +
            '跟着引导添加用药' +
          '</button>' +
        '</div>'
      );
    },

    mount: function (root) {
      root.querySelector('[data-empty-guide]').addEventListener('click', function () {
        App.go('/guide');
      });
    }
  });
})();
