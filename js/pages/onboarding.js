/* ============================================================
   12 启动闪屏 + 14–17 引导页（共 4 页）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /* ---------------- 引导插画（浅蓝圆底 + #2F6BE0 + #8FBBF0 + 白色高光） ---------------- */

  /* 01 闹钟 + 药盒 */
  function artClock() {
    return (
      '<svg class="onb-art__svg" viewBox="0 0 240 240" fill="none" aria-hidden="true">' +
        '<circle cx="120" cy="114" r="94" fill="#d9e7fb"/>' +
        '<path d="M26 114a94 94 0 0 1 94-94 94 94 0 0 1 60 22c-18-4-38 2-58 18-30 24-62 30-96 18z" fill="#e9f2fd" opacity=".8"/>' +
        '<circle cx="42" cy="104" r="5" fill="#fff"/>' +
        '<circle cx="200" cy="118" r="4.5" fill="#fff"/>' +
        '<circle cx="70" cy="196" r="4" fill="#fff" opacity=".9"/>' +

        '<ellipse cx="74" cy="62" rx="18" ry="10" transform="rotate(-38 74 62)" fill="#2F6BE0"/>' +
        '<ellipse cx="146" cy="62" rx="18" ry="10" transform="rotate(38 146 62)" fill="#2F6BE0"/>' +
        '<path d="M70 141 58 160M150 141l12 19" stroke="#2F6BE0" stroke-width="8" stroke-linecap="round"/>' +
        '<circle cx="110" cy="108" r="50" fill="#fff" stroke="#2F6BE0" stroke-width="9"/>' +
        '<circle cx="110" cy="108" r="41" fill="#f8fbff"/>' +
        '<path d="M110 108V78" stroke="#1c2d4a" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="m110 108 19 25" stroke="#1c2d4a" stroke-width="6.5" stroke-linecap="round"/>' +
        '<circle cx="110" cy="108" r="4.6" fill="#1c2d4a"/>' +

        '<ellipse cx="176" cy="188" rx="39" ry="7" fill="#a9c1e2" opacity=".3"/>' +
        '<rect x="138" y="142" width="76" height="45" rx="10" fill="#8FBBF0"/>' +
        '<rect x="138" y="142" width="76" height="16" rx="8" fill="#b7d4f8"/>' +
        '<path d="M138 158h76" stroke="#7fabe4" stroke-width="1.4"/>' +
        '<rect x="167" y="146" width="19" height="17" rx="5" fill="#2F6BE0"/>' +
        '<rect x="146" y="163" width="9" height="17" rx="4.5" fill="#fff" opacity=".26"/>' +
      '</svg>'
    );
  }

  /* 02 清单 + 对勾徽章 */
  function artRecord() {
    return (
      '<svg class="onb-art__svg" viewBox="0 0 240 240" fill="none" aria-hidden="true">' +
        '<circle cx="120" cy="114" r="94" fill="#d9e7fb"/>' +
        '<path d="M26 114a94 94 0 0 1 94-94 94 94 0 0 1 60 22c-18-4-38 2-58 18-30 24-62 30-96 18z" fill="#e9f2fd" opacity=".75"/>' +
        '<circle cx="44" cy="120" r="5" fill="#fff"/>' +
        '<circle cx="198" cy="118" r="4.5" fill="#fff"/>' +

        '<rect x="76" y="62" width="96" height="118" rx="15" fill="#bfd5f1" opacity=".5"/>' +
        '<rect x="70" y="54" width="96" height="118" rx="15" fill="#fff"/>' +
        '<rect x="98" y="43" width="40" height="21" rx="9" fill="#8FBBF0"/>' +
        '<rect x="107" y="49" width="22" height="8" rx="4" fill="#fff" opacity=".75"/>' +
        '<rect x="88" y="84" width="44" height="7" rx="3.5" fill="#2F6BE0"/>' +
        '<rect x="88" y="99" width="63" height="7" rx="3.5" fill="#4b82e6"/>' +
        '<rect x="88" y="114" width="39" height="7" rx="3.5" fill="#6f9dea"/>' +
        '<rect x="88" y="129" width="55" height="7" rx="3.5" fill="#8FBBF0"/>' +

        '<circle cx="156" cy="154" r="39" fill="#dbe9fb"/>' +
        '<circle cx="156" cy="160" r="33" fill="#b8cee9" opacity=".5"/>' +
        '<circle cx="156" cy="152" r="33" fill="#2F6BE0"/>' +
        '<path d="m141 152 10.5 10.5L171 141" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  /* 03 药盒 + 日历 */
  function artSupply() {
    return (
      '<svg class="onb-art__svg" viewBox="0 0 240 240" fill="none" aria-hidden="true">' +
        '<circle cx="120" cy="114" r="94" fill="#d9e7fb"/>' +
        '<path d="M26 114a94 94 0 0 1 94-94 94 94 0 0 1 60 22c-18-4-38 2-58 18-30 24-62 30-96 18z" fill="#e9f2fd" opacity=".75"/>' +
        '<circle cx="54" cy="76" r="5" fill="#fff"/>' +
        '<circle cx="190" cy="92" r="4" fill="#fff"/>' +
        '<circle cx="70" cy="196" r="4" fill="#fff" opacity=".9"/>' +

        '<ellipse cx="116" cy="181" rx="62" ry="8" fill="#a9c1e2" opacity=".28"/>' +
        '<rect x="56" y="83" width="122" height="92" rx="15" fill="#8FBBF0"/>' +
        '<path d="M56 98a15 15 0 0 1 15-15h92a15 15 0 0 1 15 15v13H56z" fill="#b7d4f8"/>' +
        '<path d="M56 111h122" stroke="#7fabe4" stroke-width="1.4"/>' +
        '<rect x="104" y="100" width="27" height="20" rx="6" fill="#2F6BE0"/>' +
        '<rect x="68" y="124" width="10" height="36" rx="5" fill="#fff" opacity=".22"/>' +

        '<rect x="128" y="120" width="88" height="86" rx="13" fill="#b9cfe9" opacity=".45"/>' +
        '<rect x="120" y="112" width="88" height="86" rx="13" fill="#fff"/>' +
        '<rect x="136" y="104" width="6" height="18" rx="3" fill="#1e3350"/>' +
        '<rect x="160" y="104" width="6" height="18" rx="3" fill="#1e3350"/>' +
        '<rect x="184" y="104" width="6" height="18" rx="3" fill="#1e3350"/>' +
        '<rect x="134" y="134" width="13" height="13" rx="3.5" fill="#dbe9fb"/>' +
        '<rect x="155" y="134" width="13" height="13" rx="3.5" fill="#dbe9fb"/>' +
        '<rect x="176" y="134" width="13" height="13" rx="3.5" fill="#dbe9fb"/>' +
        '<rect x="134" y="155" width="13" height="13" rx="3.5" fill="#dbe9fb"/>' +
        '<path d="m151 177 9 9 16-18" stroke="#2F6BE0" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  /* 04 复诊身份卡 + 蓝牙 + 已连接浮层 */
  function artCard() {
    return (
      '<svg class="onb-art__svg" viewBox="0 0 240 240" fill="none" aria-hidden="true">' +
        '<path d="M26 218V122a94 94 0 0 1 188 0v96z" fill="#d9e7fb"/>' +
        '<path d="M62 218V126a58 58 0 0 1 116 0v92z" fill="#e9f2fd" opacity=".7"/>' +
        '<circle cx="86" cy="86" r="5" fill="#fff"/>' +
        '<circle cx="196" cy="130" r="4.5" fill="#fff"/>' +
        '<circle cx="52" cy="188" r="4" fill="#fff"/>' +

        '<rect x="54" y="108" width="136" height="94" rx="15" fill="#8FBBF0"/>' +
        '<rect x="54" y="108" width="136" height="40" rx="15" fill="#b7d4f8"/>' +
        '<rect x="54" y="134" width="136" height="14" fill="#b7d4f8"/>' +
        '<circle cx="84" cy="142" r="16" fill="#eaf3fe"/>' +
        '<circle cx="84" cy="137" r="5.4" fill="#8FBBF0"/>' +
        '<path d="M75 154a9 9 0 0 1 18 0z" fill="#8FBBF0"/>' +
        '<rect x="108" y="134" width="46" height="7" rx="3.5" fill="#18233A"/>' +
        '<rect x="108" y="149" width="32" height="6" rx="3" fill="#3a4f74"/>' +

        '<g transform="translate(156 40) scale(2.2)" stroke="#2F6BE0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M7 8l10 8-5 4.2V3.8L17 8 7 16"/>' +
        '</g>' +

        '<rect x="112" y="152" width="118" height="64" rx="12" fill="#a8c0e0" opacity=".35"/>' +
        '<rect x="108" y="146" width="118" height="64" rx="12" fill="#fff"/>' +
        '<text x="122" y="172" font-size="12" font-weight="700" fill="#18233A" font-family="-apple-system, PingFang SC, sans-serif">复诊身份卡</text>' +
        '<path d="m122 189 3.6 3.6 6.4-7" stroke="#2F6BE0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<text x="137" y="194" font-size="10.5" fill="#5A6B82" font-family="-apple-system, PingFang SC, sans-serif">身份卡已连接</text>' +
      '</svg>'
    );
  }

  var SLIDES = [
    {
      title: '到点提醒吃药',
      desc: '早起后、午饭后、睡前，<br>按你设定的时间提醒。',
      art: artClock
    },
    {
      title: '吃了，点一下就记好',
      desc: '先看这一顿的药和片数，<br>吃完再点确认。',
      art: artRecord
    },
    {
      title: '药还够几天，一眼看清',
      desc: '药快用完时提前准备，<br>复诊时带上用药记录。',
      art: artSupply
    },
    {
      title: '连接复诊身份卡',
      desc: '把用药小结写入身份卡。<br>复诊时，带给医生看。',
      art: artCard
    }
  ];

  /* ---------------- 12 启动闪屏 ---------------- */

  App.registerPage('splash', {
    title: '启动',

    render: function () {
      return (
        '<div class="page__body splash-body">' +
          '<div class="splash-mark">' + C.logo(72) + '</div>' +
          '<h1 class="splash-name">安心药匣</h1>' +
          '<p class="splash-sub">记住每一顿药</p>' +
        '</div>'
      );
    },

    mount: function (root) {
      var jumped = false;
      var timer = null;

      function jump() {
        if (jumped) return;
        jumped = true;
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        root.removeEventListener('click', jump);

        var s = App.state;
        var target = s.onboardingDone
          ? (s.loggedIn ? '/home' : '/login')
          : '/onboarding';
        App.go(target, true);
      }

      root.addEventListener('click', jump);

      timer = setTimeout(function () {
        timer = null;
        /* 页面已被替换时不再跳转 */
        if (!root.isConnected) return;
        jump();
      }, 1400);
    }
  });

  /* ---------------- 14–17 引导页 ---------------- */

  App.registerPage('onboarding', {
    title: '引导',

    render: function (params) {
      var start = parseInt(params && params[0], 10);
      if (!(start >= 1 && start <= SLIDES.length)) start = 1;

      var dots = '';
      for (var i = 0; i < SLIDES.length; i++) {
        dots += '<span class="onb-dot' + (i === start - 1 ? ' is-active' : '') + '" data-onb-dot aria-hidden="true"></span>';
      }

      return (
        '<div class="page__body onb-body" data-onb-start="' + start + '">' +
          '<div class="onb-head">' +
            '<button type="button" class="onb-skip" data-onb-skip>跳过</button>' +
          '</div>' +
          '<div class="onb-view" data-onb-view aria-live="polite"></div>' +
          '<div class="onb-foot">' +
            '<p class="onb-count" data-onb-count>第 ' + start + ' 页，共 ' + SLIDES.length + ' 页</p>' +
            '<div class="onb-dots">' + dots + '</div>' +
            '<button type="button" class="btn btn--primary btn--block onb-next" data-onb-next>下一页</button>' +
          '</div>' +
        '</div>'
      );
    },

    mount: function (root) {
      var view = root.querySelector('[data-onb-view]');
      var countEl = root.querySelector('[data-onb-count]');
      var dotEls = root.querySelectorAll('[data-onb-dot]');
      var nextBtn = root.querySelector('[data-onb-next]');
      var skipBtn = root.querySelector('[data-onb-skip]');
      var bodyEl = root.querySelector('[data-onb-start]');
      var start = parseInt(bodyEl && bodyEl.getAttribute('data-onb-start'), 10);
      if (!(start >= 1 && start <= SLIDES.length)) start = 1;
      var index = start - 1;
      var lastSwitch = 0;

      function paint(dir) {
        var slide = SLIDES[index];
        view.innerHTML =
          '<div class="onb-slide' + (dir < 0 ? ' onb-slide--back' : '') + '">' +
            '<div class="onb-art">' + slide.art() + '</div>' +
            '<h1 class="onb-title">' + slide.title + '</h1>' +
            '<p class="onb-desc">' + slide.desc + '</p>' +
          '</div>';

        countEl.textContent = '第 ' + (index + 1) + ' 页，共 ' + SLIDES.length + ' 页';
        Array.prototype.forEach.call(dotEls, function (el, i) {
          el.classList.toggle('is-active', i === index);
        });
        nextBtn.textContent = index === SLIDES.length - 1 ? '开始使用' : '下一页';
      }

      function finish() {
        App.state.onboardingDone = true;
        App.save();
        App.go(App.state.loggedIn ? '/home' : '/login', true);
      }

      function next() {
        if (index < SLIDES.length - 1) {
          index += 1;
          lastSwitch = Date.now();
          paint(1);
        } else {
          finish();
        }
      }

      nextBtn.addEventListener('click', next);
      skipBtn.addEventListener('click', finish);

      /* 左右滑动切页：横向位移 > 40px 且大于纵向位移，320ms 节流 */
      var startX = 0;
      var startY = 0;
      var tracking = false;

      root.addEventListener('touchstart', function (e) {
        var t = e.touches[0];
        if (!t) return;
        startX = t.clientX;
        startY = t.clientY;
        tracking = true;
      }, { passive: true });

      root.addEventListener('touchend', function (e) {
        if (!tracking) return;
        tracking = false;

        var t = e.changedTouches[0];
        if (!t) return;
        var dx = t.clientX - startX;
        var dy = t.clientY - startY;
        if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
        if (Date.now() - lastSwitch < 320) return;

        if (dx < 0) {
          if (index < SLIDES.length - 1) {
            index += 1;
            lastSwitch = Date.now();
            paint(1);
          }
        } else if (index > 0) {
          index -= 1;
          lastSwitch = Date.now();
          paint(-1);
        }
      }, { passive: true });

      paint();
    }
  });
})();
