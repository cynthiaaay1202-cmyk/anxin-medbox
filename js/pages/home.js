/* ============================================================
   01 今日（时间线）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /* 状态胶囊：文字 + 图标 */
  var STATE = {
    taken: { text: '已吃', icon: 'checkCircle', cls: 'is-taken' },
    pending: { text: '待吃', icon: 'utensils', cls: 'is-pending' },
    upcoming: { text: '未到时间', icon: 'clock', cls: 'is-upcoming' },
    missed: { text: '已漏服', icon: 'alert', cls: 'is-missed' }
  };

  function statePill(dose) {
    var st = STATE[dose.status] || STATE.upcoming;
    return (
      '<span class="dose-pill ' + st.cls + '">' +
        C.icon(st.icon, 'dose-pill__ic', 16) +
        '<span>' + st.text + '</span>' +
      '</span>'
    );
  }

  function doseCard(dose, currentId) {
    var medCount = (dose.medIds || []).length;
    var isPending = dose.status === 'pending';
    var isCurrent = isPending && dose.id === currentId;

    var extra = '';
    if (isPending) {
      extra =
        '<span class="dose-card__count"><b class="num">' + medCount + '</b> 种药</span>';
    }

    var forgot = isPending
      ? '<button type="button" class="dose-card__forgot" data-forgot="' + dose.id + '">' +
          '这顿忘了吃？' +
        '</button>'
      : '';

    return (
      '<article class="dose-card dose-card--' + dose.status + (isCurrent ? ' is-current' : '') +
        '" data-dose="' + dose.id + '" role="button" tabindex="0">' +
        '<div class="dose-card__icon">' + C.icon(dose.icon === 'moon' ? 'moon' : 'sunRise', '', 44) + '</div>' +
        '<div class="dose-card__main">' +
          '<div class="dose-card__top">' +
            '<h3 class="dose-card__label">' + dose.label + '</h3>' +
            '<span class="dose-card__time num">' + dose.time + '</span>' +
          '</div>' +
          '<div class="dose-card__rule"></div>' +
          '<div class="dose-card__status">' +
            '<div class="dose-card__status-line">' + statePill(dose) + extra + '</div>' +
            forgot +
          '</div>' +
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

  /** 现在该吃：取第一顿待吃的药 */
  function currentDose(doses) {
    for (var i = 0; i < doses.length; i++) {
      if (doses[i].status === 'pending') return doses[i];
    }
    return null;
  }

  function nowBanner(dose) {
    var medCount = (dose.medIds || []).length;
    return (
      '<button type="button" class="home-now" data-go="/dose/' + dose.id + '">' +
        '<span class="home-now__top">' +
          '<span class="home-now__tag">现在该吃</span>' +
          '<span class="home-now__go">去确认' + C.icon('chevronRight', 'home-now__arrow', 18) + '</span>' +
        '</span>' +
        '<span class="home-now__title">' + dose.label + ' · <span class="num">' + dose.time + '</span></span>' +
        '<span class="home-now__sub">' + medCount + ' 种药，吃完点一下记好</span>' +
      '</button>'
    );
  }

  App.registerPage('home', {
    title: '今日',
    tab: 'home',

    render: function () {
      var s = App.state;
      var doses = s.doses;
      var days = App.daysLeft();
      var now = currentDose(doses);
      var focus = App.focusDose();
      var names = focus
        ? (focus.medIds || []).map(function (id) {
            var m = App.medById(id);
            return m ? m.name : '';
          }).filter(Boolean).join('、')
        : '';

      var timeline = '';
      doses.forEach(function (d, i) {
        timeline += doseCard(d, now ? now.id : '');
        if (i < doses.length - 1) timeline += connector();
      });

      var actionBlock = '';
      if (focus && focus.status === 'taken') {
        actionBlock =
          '<div class="home-action">' +
            '<h2 class="home-action__title">' + focus.label + '这顿已记好</h2>' +
            '<p class="home-action__sub">已记录 ' + (focus.takenAt || focus.time) +
              (names ? ' · ' + names : '') + '</p>' +
            '<button type="button" class="btn btn--ghost home-action__btn" data-go="/report">' +
              C.icon('clipboard', '', 20) + '看看用药记录' +
            '</button>' +
          '</div>';
      } else if (focus && focus.status === 'missed') {
        actionBlock =
          '<div class="home-action">' +
            '<h2 class="home-action__title">' + focus.label + '这顿已记录为漏服</h2>' +
            '<p class="home-action__sub">是否补服，请以医生或药师的说明为准。</p>' +
            '<button type="button" class="btn btn--ghost home-action__btn" data-go="/missed/' + focus.id + '">' +
              C.icon('phone', '', 20) + '联系医生或药师' +
            '</button>' +
          '</div>';
      } else if (focus && focus.status === 'upcoming') {
        actionBlock =
          '<div class="home-action">' +
            '<h2 class="home-action__title">' + focus.label + '这顿还没到时间</h2>' +
            '<p class="home-action__sub">到 <span class="num">' + focus.time + '</span> 会提醒你，先不用着急。</p>' +
            '<button type="button" class="btn btn--ghost home-action__btn" data-go="/dose/' + focus.id + '">' +
              C.icon('clock', '', 20) + '先看看这顿的药' +
            '</button>' +
          '</div>';
      } else if (focus) {
        actionBlock =
          '<div class="home-action">' +
            '<h2 class="home-action__title">' + focus.label + '这顿</h2>' +
            '<button type="button" class="home-action__eat" data-go="/dose/' + focus.id + '">我吃了</button>' +
          '</div>';
      }

      return (
        '<div class="page__body home-body">' +
          '<header class="home-head">' +
            '<div class="home-head__left">' +
              '<h1 class="home-title">安心药匣</h1>' +
              '<p class="home-date">' + s.dateLabel + '</p>' +
            '</div>' +
            '<button type="button" class="home-left-days" data-go="/supply" aria-label="查看疗程与余量">' +
              '<span class="home-left-days__label">还剩</span>' +
              '<b class="home-left-days__num num">' + days + '</b>' +
              '<span class="home-left-days__label">天药量</span>' +
              C.icon('chevronRight', 'home-left-days__arrow', 18) +
            '</button>' +
          '</header>' +

          (now ? nowBanner(now) : '') +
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

          if (dose.status === 'missed') {
            App.sheet({
              title: dose.label + ' ' + dose.time,
              sub: '已记录为漏服（演示数据）',
              body:
                '<p class="record-note">这顿已标记为漏服，记录已写入统计。' +
                '能否补服、是否跳过，请以医生或药师的说明为准。</p>',
              actions: [
                {
                  label: '联系医生或药师',
                  kind: 'primary',
                  onClick: function () { App.go('/missed/' + dose.id); }
                },
                { label: '知道了', kind: 'ghost' }
              ]
            });
            return;
          }

          if (dose.status === 'upcoming') {
            App.toast('还没到 ' + dose.time + '，先别急着吃（演示）');
            return;
          }

          App.go('/dose/' + dose.id);
        });
      });

      /* 待吃卡片：这顿忘了吃？ → 漏服处置（不触发卡片跳转） */
      Array.prototype.forEach.call(root.querySelectorAll('[data-forgot]'), function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          App.go('/missed/' + btn.getAttribute('data-forgot'));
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
