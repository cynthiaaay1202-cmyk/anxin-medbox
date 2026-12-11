/* ============================================================
   01 今日（时间线）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  function doseCard(dose) {
    var isTaken = dose.status === 'taken';
    var isUpcoming = dose.status === 'upcoming';
    var medCount = (dose.medIds || []).length;

    var meta;
    if (isTaken) {
      meta = '<span class="dose-card__state">已吃</span>' + C.icon('checkCircle', 'dose-card__mark', 27);
    } else if (isUpcoming) {
      meta = '<span class="dose-card__state">还没到时间</span>' + C.icon('clock', 'dose-card__mark dose-card__mark--muted', 26);
    } else {
      meta =
        '<span class="dose-card__state dose-card__state--pending">这顿待吃</span>' +
        '<span class="dose-card__count"><b class="num">' + medCount + '</b> 种药</span>';
    }

    return (
      '<article class="dose-card' + (isTaken ? ' is-taken' : '') + (isUpcoming ? ' is-upcoming' : '') +
        '" data-dose="' + dose.id + '" role="button" tabindex="0">' +
        '<div class="dose-card__icon">' + C.icon(dose.icon === 'moon' ? 'moon' : 'sunRise', '', 44) + '</div>' +
        '<div class="dose-card__main">' +
          '<div class="dose-card__top">' +
            '<h3 class="dose-card__label">' + dose.label + '</h3>' +
            '<span class="dose-card__time num">' + dose.time + '</span>' +
          '</div>' +
          '<div class="dose-card__rule"></div>' +
          '<div class="dose-card__status">' + meta + '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function connector() {
    return (
      '<div class="timeline__link" aria-hidden="true">' +
        '<span class="timeline__line"></span>' +
        '<span class="timeline__dot"></span>' +
        C.icon('chevronDown', 'timeline__chev', 17) +
      '</div>'
    );
  }

  App.registerPage('home', {
    title: '今日',
    tab: 'home',

    render: function () {
      var s = App.state;
      var doses = s.doses;
      var days = App.daysLeft();
      var noon = App.doseById('noon');
      var noonDone = noon.status === 'taken';

      var timeline = '';
      doses.forEach(function (d, i) {
        timeline += doseCard(d);
        if (i < doses.length - 1) timeline += connector();
      });

      var actionBlock;
      if (noonDone) {
        actionBlock =
          '<div class="home-action">' +
            '<h2 class="home-action__title">午饭后这顿已记好</h2>' +
            '<p class="home-action__sub">已记录 12:30 · 示例药 A、示例药 B</p>' +
            '<button type="button" class="btn btn--ghost home-action__btn" data-go="/report">' +
              C.icon('clipboard', '', 20) + '看看用药记录' +
            '</button>' +
          '</div>';
      } else {
        actionBlock =
          '<div class="home-action">' +
            '<h2 class="home-action__title">午饭后这顿</h2>' +
            '<button type="button" class="home-action__eat" data-go="/dose/noon">我吃了</button>' +
          '</div>';
      }

      return (
        '<div class="page__body home-body">' +
          '<header class="home-head">' +
            '<div class="home-head__left">' +
              '<h1 class="home-title">安心药匣</h1>' +
              '<p class="home-date">' + s.dateLabel + '</p>' +
            '</div>' +
            '<div class="home-left-days">' +
              '<span class="home-left-days__label">还剩</span>' +
              '<b class="home-left-days__num num">' + days + '</b>' +
              '<span class="home-left-days__label">天药量</span>' +
            '</div>' +
          '</header>' +

          '<section class="timeline" aria-label="今天的用药">' + timeline + '</section>' +
          actionBlock +
        '</div>'
      );
    },

    mount: function (root) {
      var cards = root.querySelectorAll('[data-dose]');
      Array.prototype.forEach.call(cards, function (card) {
        card.addEventListener('click', function () {
          var id = card.getAttribute('data-dose');
          var dose = App.doseById(id);

          if (dose.status === 'taken') {
            var meds = (dose.medIds || []).map(function (mid) {
              var m = App.medById(mid);
              if (!m) return '';
              var d = App.doseText(m.perDose);
              return (
                '<div class="record-row">' +
                  '<span class="record-row__dot"></span>' +
                  '<span class="record-row__name">' + m.name + '</span>' +
                  '<span class="record-row__dose">' + d.main + ' ' + d.unit + '</span>' +
                '</div>'
              );
            }).join('');

            App.sheet({
              title: dose.label + ' ' + dose.time,
              sub: '已记录（演示数据）',
              body:
                '<div class="record-list">' + meds + '</div>' +
                '<p class="record-note">记录时间 ' + (dose.takenAt || dose.time) +
                '。如与实际不符，可在药品卡中补记录。</p>',
              actions: [{ label: '知道了', kind: 'ghost' }]
            });
            return;
          }

          if (dose.status === 'upcoming') {
            App.toast('还没到 ' + dose.time + '，先别急着吃');
            return;
          }

          App.go('/dose/' + dose.id);
        });
      });
    },

    onEnter: function () {
      if (!App.activeMeds().length) {
        App.go('/empty', true);
      }
    }
  });
})();
