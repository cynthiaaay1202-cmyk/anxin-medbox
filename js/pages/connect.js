/* ============================================================
   18 蓝牙连接中 / 连接成功
   一周药盒（7 天 × 早中晚 21 格）与复诊卡的 3D 产品外观
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /* ---------------- 3D 智能药箱（按产品图：屏幕 + 我吃了 + 早中晚三仓） ---------------- */

  function box3d() {
    var labels = ['早', '中', '晚'];
    var bays = '';
    for (var i = 0; i < 3; i++) {
      bays +=
        '<span class="pbay' + (i === 0 ? ' is-lit' : '') + '">' +
          '<b class="pbay__label">' + labels[i] + '</b>' +
          '<i class="pbay__tube"><s></s><s></s><s></s><s></s><s></s></i>' +
          '<i class="pbay__tray"><s></s><s></s></i>' +
        '</span>';
    }

    return (
      '<div class="box3d">' +
        '<div class="box-face box-face--front">' +
          '<div class="p-screen">' +
            '<span class="p-sun">' + C.icon('sunRise', '', 24) + '</span>' +
            '<b class="p-screen-title">现在吃：降压药</b>' +
          '</div>' +
          '<span class="p-eat">我吃了</span>' +
          '<div class="p-bays">' + bays + '</div>' +
        '</div>' +
        '<div class="box-face box-face--back">' +
          '<div class="box-code"></div>' +
          '<span class="box-back-text">安心药匣 · 智能药盒<br>早 07:30 · 中 12:30 · 晚 21:00</span>' +
        '</div>' +
        '<div class="box-face box-face--left"></div>' +
        '<div class="box-face box-face--right"><span class="box-usb"></span></div>' +
        '<div class="box-face box-face--top"></div>' +
        '<div class="box-face box-face--bottom"><span class="box-feet"><i></i><i></i><i></i><i></i></span></div>' +
      '</div>'
    );
  }

  /* ---------------- 3D 复诊卡 ---------------- */

  function card3d() {
    return (
      '<div class="card3d">' +
        '<div class="card-face card-face--front">' +
          '<div class="card-head">' +
            '<span class="card-mark">' + C.logo(18) + '</span>' +
            '<span class="card-brand">安心药匣</span>' +
            '<span class="card-nfc">' + C.icon('bluetooth', '', 13) + '</span>' +
          '</div>' +
          '<div class="card-kind">复诊卡</div>' +
          '<div class="card-name">王阿姨</div>' +
          '<div class="card-no num">AX 2026 0042</div>' +
          '<span class="card-chip"></span>' +
          '<span class="card-shine" aria-hidden="true"></span>' +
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

  /* ---------------- 连接中 ---------------- */

  var TIMING = {
    box: { pair: 1400, read: 5000, done: 10000 },
    card: { pair: 1200, read: 4200, done: 8400 }
  };

  /** 从药匣来就连完回药匣，否则回设备列表 */
  function returnTarget() {
    if (App._connectFrom === 'cabinet') {
      App._connectFrom = null;
      return '/cabinet';
    }
    return '/devices';
  }

  App.registerPage('connect', {
    title: '连接设备',

    render: function (params) {
      var isCard = params[0] === 'card';
      var name = isCard ? '复诊卡' : '药盒';

      return (
        C.topbar({ title: '连接' + name }) +
        '<div class="page__body conn-body" data-conn="' + (isCard ? 'card' : 'box') + '">' +
          '<div class="conn-stage">' +
            '<div class="conn-rings" aria-hidden="true"><i></i><i></i><i></i></div>' +
            '<span class="conn-burst" data-burst aria-hidden="true"></span>' +
            '<span class="conn-badge" aria-hidden="true">' + C.icon('bluetooth', '', 18) + '</span>' +
            '<div class="conn-3d conn-3d--' + (isCard ? 'card' : 'box') + '" role="button" tabindex="0" ' +
              'aria-label="点一下，看看' + name + '的反应" data-poke>' +
              '<div class="conn-poke" data-poke-layer>' + (isCard ? card3d() : box3d()) + '</div>' +
            '</div>' +
            '<span class="conn-pokehint" data-pokehint aria-live="polite"></span>' +
            '<span class="conn-shadow" aria-hidden="true"></span>' +
          '</div>' +

          '<div class="conn-copy" role="status" aria-live="polite">' +
            '<h1 class="conn-title" data-conn-title>正在连接蓝牙' + name + '…</h1>' +
            '<p class="conn-sub" data-conn-sub>' +
              (isCard ? '把复诊卡靠近手机背面' : '把药盒放在手机旁边，保持亮屏') +
            '</p>' +
          '</div>' +

          '<ol class="conn-steps">' +
            '<li class="conn-step is-active"><i></i>搜索设备</li>' +
            '<li class="conn-step"><i></i>正在配对</li>' +
            '<li class="conn-step"><i></i>连接成功</li>' +
          '</ol>' +

          '<button type="button" class="btn btn--ghost conn-cancel" data-cancel>取消连接</button>' +
          '<p class="conn-tip">连接过程约需几秒到十几秒，请保持设备靠近手机</p>' +
        '</div>'
      );
    },

    mount: function (root, params) {
      var isCard = params[0] === 'card';
      var key = isCard ? 'card' : 'box';
      var name = isCard ? '复诊卡' : '药盒';
      var time = TIMING[key];

      var devs = App.state.devices || (App.state.devices = {});
      var timers = [];
      var finished = false;

      var title = root.querySelector('[data-conn-title]');
      var sub = root.querySelector('[data-conn-sub]');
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

        step(2, '连接成功', isCard ? '复诊卡已就绪' : '药盒已就绪');

        timers.push(setTimeout(function () {
          if (!root.isConnected) return;
          App.go('/connected/' + key, true);
        }, 800));
      }

      function later(fn, ms) {
        timers.push(setTimeout(function () {
          if (!root.isConnected) { abort(); return; }
          fn();
        }, ms));
      }

      if (devs[key] === 'connected') {
        App.go('/connected/' + key, true);
        return;
      }

      devs[key] = 'connecting';
      App.save();

      later(function () {
        step(1, '找到' + name + '，正在配对…',
          isCard ? '保持复诊卡贴近手机背面' : '保持药盒靠近手机，不要合盖');
      }, time.pair);

      later(function () {
        step(1, isCard ? '正在写入复诊卡…' : '正在读取药盒信息…',
          isCard ? '快好了，请不要移开' : '药盒正在转动，请稍等');
      }, time.read);

      later(success, time.done);

      /* 点击模型：转一圈 + 波纹 + 小提示 */
      var poke = root.querySelector('[data-poke]');
      var pokeLayer = root.querySelector('[data-poke-layer]');
      var burst = root.querySelector('[data-burst]');
      var hint = root.querySelector('[data-pokehint]');
      var hintTimer = null;

      function doPoke() {
        if (!pokeLayer) return;
        pokeLayer.classList.remove('is-poked');
        void pokeLayer.offsetWidth;
        pokeLayer.classList.add('is-poked');

        if (burst) {
          burst.classList.remove('is-on');
          void burst.offsetWidth;
          burst.classList.add('is-on');
        }

        if (navigator.vibrate) {
          try { navigator.vibrate(25); } catch (e) { /* ignore */ }
        }

        if (hint) {
          hint.textContent = isCard ? '复诊卡轻轻震了一下' : '药盒指示灯闪了一下';
          hint.classList.add('is-on');
          if (hintTimer) clearTimeout(hintTimer);
          hintTimer = setTimeout(function () {
            if (hint && root.isConnected) hint.classList.remove('is-on');
          }, 1200);
        }
      }

      poke.addEventListener('click', doPoke);
      poke.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          doPoke();
        }
      });

      root.querySelector('[data-cancel]').addEventListener('click', function () {
        abort();
        App.go(returnTarget(), true);
      });
    }
  });

  /* ---------------- 连接成功 ---------------- */

  App.registerPage('connected', {
    title: '连接成功',

    render: function (params) {
      var isCard = params[0] === 'card';
      var name = isCard ? '复诊卡' : '药盒';

      var rows = isCard
        ? [['复诊卡号', 'AX 2026 0042'], ['最近写入', '演示数据'], ['用途', '复诊时出示']]
        : [['设备', '智能药盒 · 早中晚药仓'], ['电量', (App.state.devices.boxBattery || 62) + '%'],
           ['提醒', '早 07:30 · 中 12:30 · 晚 21:00']];

      var info = rows.map(function (row) {
        return '<div class="done-row"><span>' + row[0] + '</span><b>' + row[1] + '</b></div>';
      }).join('');

      return (
        '<div class="page__body done-body">' +
          '<div class="done-hero">' +
            '<span class="done-halo"></span>' +
            '<span class="done-check">' + C.icon('checkCircle', '', 40) + '</span>' +
          '</div>' +
          '<h1 class="done-title">连接成功</h1>' +
          '<p class="done-sub">' + name + '已连接，' +
            (isCard ? '复诊时带上它' : '可以开始记录用药了') + '</p>' +

          '<div class="done-stage">' +
            '<div class="conn-3d conn-3d--' + (isCard ? 'card' : 'box') + ' done-3d">' +
              (isCard ? card3d() : box3d()) +
            '</div>' +
            '<span class="conn-shadow" aria-hidden="true"></span>' +
          '</div>' +

          '<div class="done-info">' + info + '</div>' +
          '<button type="button" class="btn btn--primary btn--block done-btn" data-done-go>完成</button>' +
          '<p class="done-tip">演示：连接结果为模拟</p>' +
        '</div>'
      );
    },

    mount: function (root) {
      root.querySelector('[data-done-go]').addEventListener('click', function () {
        App.go(returnTarget(), true);
      });
    }
  });
})();
