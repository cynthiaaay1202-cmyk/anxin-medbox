/* ============================================================
   11 今日缺省页（无在用药品）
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

          '<section class="card empty-card">' +
            '<span class="empty-card__mark">' + C.icon('cabinet', '', 44) + '</span>' +
            '<h2 class="empty-card__title">还没有用药计划</h2>' +
            '<p class="empty-card__desc">添加第一种药，就可以设置吃药提醒。</p>' +
          '</section>' +

          '<button type="button" class="btn btn--primary btn--block empty-cta" data-empty-add>添加第一种药</button>' +
        '</div>'
      );
    },

    mount: function (root) {
      root.querySelector('[data-empty-add]').addEventListener('click', function () {
        App.go('/scan');
      });
    }
  });
})();
