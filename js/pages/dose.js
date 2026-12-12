/* ============================================================
   02 一顿确认
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /** 路由参数兜底：非法或缺失时回到「午饭后」这一顿 */
  function findDose(id) {
    var list = App.state.doses || [];
    for (var i = 0; i < list.length; i++) {
      if (id && list[i].id === id) return list[i];
    }
    return App.doseById('noon') || list[0];
  }

  function medCard(med) {
    var d = App.doseText(med.perDose);
    return (
      '<article class="card dose-med">' +
        '<div class="dose-med__art">' +
          C.blister(med.tone) +
          '<span class="dose-med__tag">外观示意</span>' +
        '</div>' +
        '<div class="dose-med__main">' +
          '<div class="dose-med__name">' +
            C.icon('capsule', '', 21) +
            '<span>' + med.name + '</span>' +
          '</div>' +
          '<div class="dose-med__qty">' +
            '<span class="dose-med__qty-ic">' + C.icon('tablet', '', 22) + '</span>' +
            '<b class="dose-med__num num">' + d.main + '</b>' +
            '<span class="dose-med__unit">' + d.unit + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /** 12:30 + 10 → 12:40；23:55 + 10 → 00:05 */
  function addMinutes(hhmm, mins) {
    var parts = String(hhmm || '00:00').split(':');
    var h = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    if (isNaN(h)) h = 0;
    if (isNaN(m)) m = 0;
    var total = ((h * 60 + m + mins) % 1440 + 1440) % 1440;
    return pad2(Math.floor(total / 60)) + ':' + pad2(total % 60);
  }

  function nowHHMM() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  App.registerPage('dose', {
    title: '一顿确认',

    render: function (params) {
      var dose = findDose(params && params[0]);
      var taken = dose.status === 'taken';
      var missed = dose.status === 'missed';
      var meds = (dose.medIds || [])
        .map(function (id) { return App.medById(id); })
        .filter(function (m) { return !!m; });

      var topbar = C.topbar({
        title: dose.label + '这顿',
        sub: '<span class="num">' + dose.time + '</span> · 演示数据'
      });

      var statusBar = '';
      if (taken) {
        statusBar = '<div class="dose-status">' + C.icon('checkCircle', '', 19) +
            '<span>这顿已记录 ' + (dose.takenAt || dose.time) + '（演示数据）</span>' +
          '</div>';
      } else if (missed) {
        statusBar = '<div class="dose-status is-missed">' + C.icon('alert', '', 19) +
            '<span>这顿已记录为漏服（演示数据），是否补服请以医生或药师说明为准</span>' +
          '</div>';
      }

      var footer;
      if (taken) {
        footer = '<div class="page__footer"><div class="dose-foot">' +
            '<button type="button" class="btn btn--primary btn--block dose-eat" disabled>已记录</button>' +
          '</div></div>';
      } else if (missed) {
        footer = '<div class="page__footer"><div class="dose-foot">' +
            '<button type="button" class="btn btn--primary btn--block dose-eat" disabled>已记录为漏服</button>' +
            '<button type="button" class="btn btn--ghost btn--block dose-snooze" data-go="/missed/' + dose.id + '">' +
              C.icon('phone', 'btn__ic', 21) + '联系医生或药师' +
            '</button>' +
          '</div></div>';
      } else {
        footer = '<div class="page__footer"><div class="dose-foot">' +
            '<button type="button" class="btn btn--primary btn--block dose-eat" data-act="eat">' +
              C.icon('utensils', 'btn__ic', 22) + '吃了' +
            '</button>' +
            '<button type="button" class="btn btn--ghost btn--block dose-snooze" data-act="snooze">' +
              C.icon('bell', 'btn__ic', 21) + '晚点提醒 10 分钟' +
            '</button>' +
          '</div></div>';
      }

      return (
        topbar +
        '<div class="page__body dose-body">' + statusBar +
          '<section class="dose-list" aria-label="这一顿的药">' +
            (meds.length
              ? meds.map(medCard).join('')
              : '<p class="dose-empty">这一顿暂时没有需要吃的药。</p>') +
          '</section>' +
        '</div>' +
        footer
      );
    },

    mount: function (root, params) {
      var dose = findDose(params && params[0]);

      var eat = root.querySelector('[data-act="eat"]');
      if (eat) {
        eat.addEventListener('click', function () {
          (dose.medIds || []).forEach(function (id) {
            var med = App.medById(id);
            if (!med || typeof med.stock !== 'number') return;
            med.stock = Math.max(0, med.stock - med.perDose);
            med.daysLeft = Math.max(0, med.daysLeft - 1);
          });
          dose.status = 'taken';
          dose.takenAt = nowHHMM();
          App.state.report.taken = (App.state.report.taken || 0) + 1;
          App.save();
          App.go('/home');
          App.toast('已记录 ' + dose.time + ' 这顿');
        });
      }

      var snooze = root.querySelector('[data-act="snooze"]');
      if (snooze) {
        snooze.addEventListener('click', function () {
          dose.time = addMinutes(dose.time, 10);
          dose.snoozed = true;
          App.save();
          App.go('/home');
          App.toast('10 分钟后再提醒你');
        });
      }
    }
  });
})();
