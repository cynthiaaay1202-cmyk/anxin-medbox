/* ============================================================
   18 蓝牙连接中（药盒 / 身份牌）
   3D 设备模型缓慢旋转 + 连接进度
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /* ---------------- 3D 模型 ---------------- */

  function box3d() {
    return (
      '<div class="box3d">' +
        '<div class="box-face box-face--front">' +
          '<span class="box-band"></span>' +
          '<div class="box-brand"><span class="box-mark">' + C.logo(18) + '</span>安心药匣</div>' +
          '<div class="box-window"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
          '<div class="box-foot"><span class="box-led"></span>蓝牙药盒</div>' +
        '</div>' +
        '<div class="box-face box-face--back">' +
          '<div class="box-sheet">' +
            '<b>用药提醒</b>' +
            '<span>早 07:30 · 1 片</span>' +
            '<span>午 12:30 · 1 片</span>' +
            '<span>晚 21:00 · 1 片</span>' +
          '</div>' +
          '<div class="box-code"></div>' +
        '</div>' +
        '<div class="box-face box-face--left"><span class="box-side-text">安心药匣</span></div>' +
        '<div class="box-face box-face--right"><span class="box-usb"></span></div>' +
        '<div class="box-face box-face--top"><span class="box-top-bt">' + C.icon('bluetooth', '', 14) + '</span></div>' +
        '<div class="box-face box-face--bottom"><span class="box-feet"><i></i><i></i><i></i><i></i></span></div>' +
      '</div>'
    );
  }

  function card3d() {
    return (
      '<div class="card3d">' +
        '<div class="card-face card-face--front">' +
          '<div class="card-head">' +
            '<span class="card-mark">' + C.logo(18) + '</span>' +
            '<span class="card-brand">安心药匣</span>' +
            '<span class="card-nfc">' + C.icon('bluetooth', '', 13) + '</span>' +
          '</div>' +
          '<div class="card-kind">用药身份卡</div>' +
          '<div class="card-name">王阿姨</div>' +
          '<div class="card-no num">AX 2026 0042</div>' +
          '<span class="card-chip"></span>' +
        '</div>' +
        '<div class="card-face card-face--back">' +
          '<span class="card-stripe"></span>' +
          '<p class="card-fine">复诊时出示此卡<br>医生可查看用药记录</p>' +
          '<span class="card-brand-mini">安心药匣 · 演示</span>' +
        '</div>' +
        '<div class="card-edge card-edge--left"></div>' +
        '<div class="card-edge card-edge--right"></div>' +
        '<div class="card-edge card-edge--top"></div>' +
        '<div class="card-edge card-edge--bottom"></div>' +
      '</div>'
    );
  }

  /* ---------------- 页面 ---------------- */

  App.registerPage('connect', {
    title: '连接设备',

    render: function (params) {
      var isCard = params[0] === 'card';
      var name = isCard ? '身份牌' : '药盒';

      return (
        C.topbar({ title: '连接' + name }) +
        '<div class="page__body conn-body" data-conn="' + (isCard ? 'card' : 'box') + '">' +
          '<div class="conn-stage">' +
            '<div class="conn-rings" aria-hidden="true"><i></i><i></i><i></i></div>' +
            '<span class="conn-badge" aria-hidden="true">' + C.icon('bluetooth', '', 18) + '</span>' +
            '<div class="conn-3d conn-3d--' + (isCard ? 'card' : 'box') + '">' + (isCard ? card3d() : box3d()) + '</div>' +
            '<span class="conn-shadow" aria-hidden="true"></span>' +
          '</div>' +

          '<div class="conn-copy" role="status" aria-live="polite">' +
            '<h1 class="conn-title" data-conn-title>正在连接蓝牙' + name + '…</h1>' +
            '<p class="conn-sub" data-conn-sub>' +
              (isCard ? '把身份牌靠近手机背面' : '把药盒放在手机旁边，保持亮屏') +
            '</p>' +
          '</div>' +

          '<ol class="conn-steps">' +
            '<li class="conn-step is-active"><i></i>搜索设备</li>' +
            '<li class="conn-step"><i></i>正在配对</li>' +
            '<li class="conn-step"><i></i>连接成功</li>' +
          '</ol>' +

          '<button type="button" class="btn btn--ghost conn-cancel" data-cancel>取消连接</button>' +
          '<p class="conn-tip">演示：连接过程为模拟，不会读取真实设备</p>' +
        '</div>'
      );
    },

    mount: function (root, params) {
      var isCard = params[0] === 'card';
      var key = isCard ? 'card' : 'box';
      var name = isCard ? '身份牌' : '药盒';

      var devs = App.state.devices || (App.state.devices = {});
      var timers = [];
      var finished = false;

      var title = root.querySelector('[data-conn-title]');
      var sub = root.querySelector('[data-conn-sub]');
      var stage = root.querySelector('.conn-stage');
      var steps = root.querySelectorAll('.conn-step');

      function clearAll() {
        timers.forEach(function (t) { clearTimeout(t); });
        timers = [];
      }

      function abort() {
        clearAll();
        if (devs[key] === 'connecting') {
          devs[key] = 'disconnected';
          App.save();
        }
      }

      function step(n, heading, hint) {
        var last = steps.length - 1;
        Array.prototype.forEach.call(steps, function (el, i) {
          var done = i < n || (n === last && i === n);
          el.classList.toggle('is-done', done);
          el.classList.toggle('is-active', i === n && !done);
        });
        if (heading && title) title.textContent = heading;
        if (hint && sub) sub.textContent = hint;
      }

      function success() {
        if (finished) return;
        if (!root.isConnected) { abort(); return; }
        finished = true;

        devs[key] = 'connected';
        App.save();

        step(2, name + '已连接', '可以开始用药记录了');
        if (stage) stage.classList.add('is-done');
        var cancel = root.querySelector('[data-cancel]');
        if (cancel) cancel.textContent = '返回设备列表';

        timers.push(setTimeout(function () {
          if (!root.isConnected) return;
          App.go('/devices', true);
          App.toast(name + '已连接');
        }, 1000));
      }

      function later(fn, ms) {
        timers.push(setTimeout(function () {
          if (!root.isConnected) { abort(); return; }
          fn();
        }, ms));
      }

      if (devs[key] === 'connected') {
        finished = true;
        step(2, name + '已连接', '当前已连接，可直接使用');
        if (stage) stage.classList.add('is-done');
        var c0 = root.querySelector('[data-cancel]');
        if (c0) c0.textContent = '返回设备列表';
      } else {
        devs[key] = 'connecting';
        App.save();

        later(function () {
          step(1, '找到' + name + '，正在配对…',
            isCard ? '保持身份牌贴近手机背面' : '保持药盒靠近手机，不要合盖');
        }, 900);

        later(success, 2600);
      }

      root.querySelector('[data-cancel]').addEventListener('click', function () {
        abort();
        App.go('/devices', true);
      });
    }
  });
})();
