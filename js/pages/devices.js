/* ============================================================
   08 连接设备（栈页面）
   蓝牙状态机模拟：connected / connecting / disconnected
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var DEVICES = [
    { key: 'box', name: '药盒', icon: 'deviceBox', delay: 0 },
    { key: 'bp', name: '血压计', icon: 'bpMonitor', delay: 1500 },
    { key: 'card', name: '复诊身份牌', icon: 'idCard', delay: 2000 }
  ];

  var timers = {};

  function deviceState(key) {
    var devs = App.state.devices || {};
    return devs[key] || 'disconnected';
  }

  function statusText(d) {
    var st = deviceState(d.key);
    if (d.key === 'box') {
      if (st === 'connected') return '药盒已连接，电量 ' + (App.state.devices.boxBattery || 62) + '%';
      if (st === 'connecting') return '药盒正在连接';
      return '药盒未连接';
    }
    if (d.key === 'bp') {
      if (st === 'connected') return '血压计已连接';
      if (st === 'connecting') return '血压计正在连接';
      return '血压计未连接';
    }
    if (st === 'connected') return '身份牌已连接';
    if (st === 'connecting') return '身份牌正在连接';
    return '身份牌未连接';
  }

  function actionHtml(key) {
    var st = deviceState(key);
    if (st === 'connected') return '查看' + C.icon('chevronRight', 'dev-btn__chev', 16);
    if (st === 'connecting') return C.icon('refresh', 'dev-btn__spin', 17) + '连接中';
    return '连接' + C.icon('chevronRight', 'dev-btn__chev', 16);
  }

  function actionClass(key) {
    var st = deviceState(key);
    if (st === 'connected') return 'dev-btn dev-btn--view';
    if (st === 'connecting') return 'dev-btn dev-btn--busy';
    return 'dev-btn dev-btn--connect';
  }

  function cardHtml(d) {
    return (
      '<article class="card dev-card" data-device="' + d.key + '">' +
        '<span class="dev-card__ic">' + C.icon(d.icon, '', 32) + '</span>' +
        '<div class="dev-card__main">' +
          '<h3 class="dev-card__name">' + d.name + '</h3>' +
          '<p class="dev-card__status" data-dev-status>' + statusText(d) + '</p>' +
        '</div>' +
        '<button type="button" class="' + actionClass(d.key) + '" data-dev-action>' + actionHtml(d.key) + '</button>' +
      '</article>'
    );
  }

  function paint(key, root) {
    var card = root.querySelector('[data-device="' + key + '"]');
    if (!card) return;
    var d = null;
    DEVICES.forEach(function (item) { if (item.key === key) d = item; });
    if (!d) return;

    var status = card.querySelector('[data-dev-status]');
    var btn = card.querySelector('[data-dev-action]');
    if (status) status.textContent = statusText(d);
    if (btn) {
      btn.className = actionClass(key);
      btn.innerHTML = actionHtml(key);
    }
  }

  function clearTimer(key) {
    if (timers[key]) {
      clearTimeout(timers[key]);
      timers[key] = null;
    }
  }

  function clearTimers() {
    Object.keys(timers).forEach(function (key) {
      if (timers[key]) clearTimeout(timers[key]);
      timers[key] = null;
    });
  }

  function infoRows(key) {
    var devs = App.state.devices || {};
    if (key === 'box') {
      return [
        ['电量', (devs.boxBattery || 62) + '%'],
        ['最近同步', '12月10日 07:34'],
        ['药品余量', App.daysLeft() + ' 天']
      ];
    }
    if (key === 'bp') {
      return [
        ['连接状态', '已连接'],
        ['最近测量', '暂无记录'],
        ['数据同步', '演示状态']
      ];
    }
    return [
      ['连接状态', '已连接'],
      ['最近写入', '12月10日 07:34'],
      ['写入内容', '复诊小结（演示）']
    ];
  }

  function openInfo(key) {
    var d = null;
    DEVICES.forEach(function (item) { if (item.key === key) d = item; });
    if (!d) return;

    var rows = infoRows(key).map(function (row) {
      return '<div class="dev-info__row"><span>' + row[0] + '</span><b>' + row[1] + '</b></div>';
    }).join('');

    App.sheet({
      title: d.name,
      sub: '演示数据 · 蓝牙模拟',
      body: '<div class="dev-info">' + rows + '</div>',
      actions: [{ label: '知道了', kind: 'ghost' }]
    });
  }

  function connect(key, root, manual) {
    clearTimer(key);
    if (!root || !root.isConnected) return;
    if (deviceState(key) === 'connected') return;

    App.state.devices[key] = 'connected';
    App.save();
    paint(key, root);

    if (key === 'bp') {
      App.toast('血压计已连接');
    } else if (key === 'card' && manual) {
      App.toast('身份牌已连接');
    }
  }

  function startConnect(key, root) {
    var d = null;
    DEVICES.forEach(function (item) { if (item.key === key) d = item; });
    if (!d) return;

    App.state.devices[key] = 'connecting';
    App.save();
    paint(key, root);

    clearTimer(key);
    timers[key] = setTimeout(function () {
      connect(key, root, false);
    }, key === 'bp' ? 1500 : d.delay || 2000);
  }

  App.registerPage('devices', {
    title: '连接设备',

    render: function () {
      var s = App.state;
      if (!s.devices) {
        s.devices = { box: 'disconnected', bp: 'disconnected', card: 'disconnected', boxBattery: 62 };
      }

      return (
        C.topbar({ title: '连接设备', sub: '通过蓝牙连接 · 演示状态' }) +
        '<div class="page__body dev-body">' +
          '<section class="dev-list">' +
            DEVICES.map(cardHtml).join('') +
          '</section>' +
          '<p class="dev-note">设备没连接，也可以手动记药</p>' +
        '</div>'
      );
    },

    mount: function (root) {
      clearTimers();

      /* 每次渲染时若仍在连接中，启动一次计时器完成连接 */
      if (deviceState('card') === 'connecting') {
        timers.card = setTimeout(function () {
          connect('card', root, false);
        }, 2000);
      }
      if (deviceState('bp') === 'connecting') {
        timers.bp = setTimeout(function () {
          connect('bp', root, false);
        }, 1500);
      }

      root.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-dev-action]') : null;
        if (!btn) return;
        var card = btn.closest('[data-device]');
        if (!card) return;

        var key = card.getAttribute('data-device');
        var st = deviceState(key);

        if (st === 'connected') {
          openInfo(key);
          return;
        }

        /* 药盒 / 身份牌：进入 3D 连接页 */
        if (key === 'box' || key === 'card') {
          App.go('/connect/' + key);
          return;
        }

        if (st === 'connecting') return;
        startConnect(key, root);
      });
    }
  });
})();
