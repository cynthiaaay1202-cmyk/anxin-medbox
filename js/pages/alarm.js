/* ============================================================
   20 吃药提醒（轻柔闹钟页：声音 + 震动 + 波动）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  function findDose(id) {
    var list = App.state.doses || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /** 优先用路由里的顿次；否则取第一顿待吃 / 未到时间 */
  function alarmDose(params) {
    var byId = params && params[0] ? findDose(params[0]) : null;
    if (byId) return byId;

    var list = App.state.doses || [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].status === 'pending') return list[i];
    }
    for (i = 0; i < list.length; i++) {
      if (list[i].status === 'upcoming') return list[i];
    }
    return list[0] || null;
  }

  function doseLabel(perDose) {
    var d = App.doseText(perDose);
    return /^[0-9]/.test(d.main) ? d.main + ' ' + d.unit : d.main + d.unit;
  }

  function medRows(dose) {
    return (dose.medIds || []).map(function (id) {
      var m = App.medById(id);
      if (!m) return '';
      return (
        '<div class="alarm-med">' +
          '<span class="alarm-med__name">' + m.name + '</span>' +
          '<span class="alarm-med__dose num">' + doseLabel(m.perDose) + '</span>' +
        '</div>'
      );
    }).join('');
  }

  App.registerPage('alarm', {
    title: '吃药提醒',

    render: function (params) {
      var dose = alarmDose(params);

      if (!dose) {
        return (
          '<div class="page__body alarm-body alarm-body--empty">' +
            '<div class="alarm-stage">' +
              '<span class="alarm-bell">' + C.icon('bell', '', 42) + '</span>' +
            '</div>' +
            '<h1 class="alarm-title">今天还没有用药安排</h1>' +
            '<p class="alarm-sub">先去添加药，到点就会提醒你。</p>' +
          '</div>' +
          '<div class="page__footer alarm-foot">' +
            '<button type="button" class="btn btn--primary btn--block" data-dismiss>去添加</button>' +
          '</div>'
        );
      }

      var meds = dose.medIds || [];
      var count = meds.length;
      var taken = dose.status === 'taken';

      return (
        '<div class="page__body alarm-body">' +
          '<div class="alarm-clock">' +
            '<span class="alarm-clock__time num">' + dose.time + '</span>' +
            '<span class="alarm-clock__date">' + App.state.dateLabel + ' · ' + dose.label + '</span>' +
          '</div>' +

          '<div class="alarm-stage" aria-hidden="true">' +
            '<span class="alarm-wave"></span>' +
            '<span class="alarm-wave alarm-wave--2"></span>' +
            '<span class="alarm-wave alarm-wave--3"></span>' +
            '<span class="alarm-bell">' + C.icon('bell', '', 44) + '</span>' +
          '</div>' +

          '<h1 class="alarm-title">' + (taken ? '这顿已经记好了' : '该吃' + dose.label + '的药了') + '</h1>' +
          '<p class="alarm-sub">' + (taken
            ? '不用再吃，等下一顿再提醒你。'
            : count + ' 种药，慢慢来，不着急。') + '</p>' +

          (count
            ? '<div class="card alarm-list">' + medRows(dose) + '</div>'
            : '') +

          '<button type="button" class="alarm-sound" data-sound aria-pressed="true">' +
            C.icon('speaker', '', 18) +
            '<span data-sound-label>声音已开</span>' +
          '</button>' +
        '</div>' +

        '<div class="page__footer alarm-foot">' +
          (taken
            ? '<button type="button" class="btn btn--primary btn--block" data-dismiss>知道了</button>'
            : '<button type="button" class="btn btn--primary btn--block" data-eat>我吃了</button>' +
              '<button type="button" class="btn btn--ghost btn--block" data-snooze>10 分钟后再提醒</button>' +
              '<button type="button" class="alarm-dismiss" data-dismiss>关掉提醒</button>') +
        '</div>'
      );
    },

    mount: function (root, params) {
      var dose = alarmDose(params);
      var ctx = null;
      var loopId = null;
      var soundOn = true;

      var AC = window.AudioContext || window.webkitAudioContext;

      function ensureCtx() {
        if (ctx || !AC) return ctx;
        try { ctx = new AC(); } catch (e) { ctx = null; }
        return ctx;
      }

      /** 轻柔的三音上行钟声 */
      function chime() {
        var c = ensureCtx();
        if (!c) return;
        try {
          if (c.state === 'suspended') c.resume();
          var t0 = c.currentTime + 0.06;
          [880, 1174.66, 1567.98].forEach(function (freq, i) {
            var osc = c.createOscillator();
            var gain = c.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            var at = t0 + i * 0.18;
            gain.gain.setValueAtTime(0.0001, at);
            gain.gain.exponentialRampToValueAtTime(0.085, at + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.25);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(at);
            osc.stop(at + 1.3);
          });
        } catch (e) { /* 忽略音频不可用 */ }
      }

      /** 轻柔双震 */
      function vibrate() {
        if (typeof navigator.vibrate !== 'function') return;
        try { navigator.vibrate([80, 140, 80]); } catch (e) { /* 忽略 */ }
      }

      function tick() {
        if (!document.body.contains(root)) {
          cleanup();
          return;
        }
        if (!soundOn) return;
        chime();
        vibrate();
      }

      function startLoop() {
        if (loopId) return;
        loopId = setInterval(tick, 6000);
      }

      function cleanup() {
        if (loopId) {
          clearInterval(loopId);
          loopId = null;
        }
        if (typeof navigator.vibrate === 'function') {
          try { navigator.vibrate(0); } catch (e) { /* 忽略 */ }
        }
        if (ctx && ctx.close) {
          try { ctx.close(); } catch (e) { /* 忽略 */ }
          ctx = null;
        }
      }

      /* 进页面先轻轻提醒一次，之后每 6 秒一次 */
      chime();
      vibrate();
      startLoop();

      var soundBtn = root.querySelector('[data-sound]');
      var soundLabel = root.querySelector('[data-sound-label]');
      if (soundBtn) {
        soundBtn.addEventListener('click', function () {
          soundOn = !soundOn;
          soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
          soundBtn.classList.toggle('is-off', !soundOn);
          if (soundLabel) soundLabel.textContent = soundOn ? '声音已开' : '声音已关';
          if (soundOn) {
            chime();
            vibrate();
          } else if (typeof navigator.vibrate === 'function') {
            try { navigator.vibrate(0); } catch (e) { /* 忽略 */ }
          }
        });
      }

      var eat = root.querySelector('[data-eat]');
      if (eat) {
        eat.addEventListener('click', function () {
          cleanup();
          App.go('/dose/' + dose.id);
        });
      }

      var snooze = root.querySelector('[data-snooze]');
      if (snooze) {
        snooze.addEventListener('click', function () {
          cleanup();
          dose.snoozed = true;
          App.save();
          App.go('/home');
          App.toast('10 分钟后再提醒你');
        });
      }

      Array.prototype.forEach.call(root.querySelectorAll('[data-dismiss]'), function (btn) {
        btn.addEventListener('click', function () {
          cleanup();
          App.go('/home');
        });
      });
    }
  });
})();
