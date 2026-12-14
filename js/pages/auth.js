/* ============================================================
   13 手机号登录
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;
  var countdownTimer = null;

  /* ---------------- 演示文本 ---------------- */

  var DOCS = {
    terms: {
      title: '用户协议（演示）',
      body:
        '<div class="login-doc">' +
          '<p class="login-doc__p">本页面是「安心药匣」交互演示原型中的用户协议示例文本，仅用于演示登录流程，不构成真实的法律文件。</p>' +
          '<p class="login-doc__p">演示环境不会创建真实账号，也不会向任何服务器提交你的手机号；所有数据只保存在本机浏览器的本地存储中。</p>' +
          '<p class="login-doc__p">提醒、用药记录、余量与复诊一页均为演示数据，不提供医学结论；具体用药请以医生或药师的说明为准。</p>' +
        '</div>'
    },
    privacy: {
      title: '隐私政策（演示）',
      body:
        '<div class="login-doc">' +
          '<p class="login-doc__p">演示环境只在你本机保存演示用的手机号与页面状态，用于刷新后保持登录态，不会上传、不会共享、不用于任何营销。</p>' +
          '<p class="login-doc__p">页面不会读取通讯录、短信或位置；拍照建档为演示功能，照片只在当前页面预览。</p>' +
          '<p class="login-doc__p">你可以在「我的 → 重置演示数据」中一键清除全部本地数据，清除后回到启动页。</p>' +
        '</div>'
    }
  };

  App.registerPage('login', {
    title: '登录',

    render: function () {
      return (
        '<div class="page__body login-body">' +
          '<header class="login-head">' +
            '<div class="login-brand">' +
              '<span class="login-brand__mark">' + C.logo(30) + '</span>' +
              '<h1 class="login-brand__title">登录安心药匣</h1>' +
            '</div>' +
            '<p class="login-sub">用手机号和验证码登录</p>' +
          '</header>' +

          '<div class="card login-card">' +
            '<div class="field">' +
              '<label class="field__label" for="login-phone">手机号</label>' +
              '<input id="login-phone" class="field__input" type="tel" inputmode="numeric" maxlength="11" ' +
                'placeholder="请输入手机号" autocomplete="tel" data-phone>' +
            '</div>' +
            '<div class="field login-card__field">' +
              '<label class="field__label" for="login-code">验证码</label>' +
              '<div class="login-code">' +
                '<input id="login-code" class="field__input login-code__input" type="tel" inputmode="numeric" maxlength="4" ' +
                  'placeholder="请输入验证码" autocomplete="one-time-code" data-code>' +
                '<button type="button" class="login-code__btn" data-send>获取验证码</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="login-agree">' +
            '<button type="button" class="login-check" role="checkbox" aria-checked="false" aria-label="我已阅读并同意" data-agree>' +
              '<span class="login-check__box">' + C.icon('check', '', 15) + '</span>' +
            '</button>' +
            '<button type="button" class="login-agree__text" data-agree>我已阅读并同意</button>' +
          '</div>' +
          '<div class="login-links">' +
            '<button type="button" class="login-link" data-doc="terms">用户协议</button>' +
            '<button type="button" class="login-link" data-doc="privacy">隐私政策</button>' +
          '</div>' +

          '<button type="button" class="btn btn--primary btn--block login-submit is-disabled" disabled data-submit>登录</button>' +
          '<p class="login-tip">收不到验证码时，可让家人帮忙。</p>' +
          '<button type="button" class="btn btn--ghost btn--block login-demo" data-demo>演示账号直接进入（无需验证码）</button>' +
          '<button type="button" class="login-help" data-help>登录遇到问题</button>' +
        '</div>'
      );
    },

    mount: function (root) {
      var phoneEl = root.querySelector('[data-phone]');
      var codeEl = root.querySelector('[data-code]');
      var sendBtn = root.querySelector('[data-send]');
      var agreeBtns = root.querySelectorAll('[data-agree]');
      var checkBtn = root.querySelector('.login-check');
      var submitBtn = root.querySelector('[data-submit]');
      var agreed = false;
      var timer = null;

      /* 离开页面时清理上一轮的倒计时 */
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }

      function phoneOk(v) {
        return /^\d{11}$/.test(v);
      }

      function codeOk(v) {
        return /^\d{4}$/.test(v);
      }

      function syncSubmit() {
        var ok = phoneOk(phoneEl.value.trim()) && codeOk(codeEl.value.trim()) && agreed;
        submitBtn.disabled = !ok;
        submitBtn.classList.toggle('is-disabled', !ok);
      }

      function doLogin(phone) {
        var s = App.state;
        s.loggedIn = true;
        s.onboardingDone = true;
        s.user.phone = phone;
        App.save();
        /* 本机还没有用药：直接进新手引导，从干净页开始添加 */
        var needGuide = !App.activeMeds().length;
        App.go(needGuide ? '/guide' : '/home', true);
        App.toast('登录成功');
        /* 登录后立刻检查一次：已经到点的药直接弹提醒 */
        setTimeout(function () { App.checkAlarms(); }, 900);
      }

      /* 输入：只保留数字，并同步按钮状态 */
      phoneEl.addEventListener('input', function () {
        phoneEl.value = phoneEl.value.replace(/\D/g, '').slice(0, 11);
        syncSubmit();
      });

      codeEl.addEventListener('input', function () {
        codeEl.value = codeEl.value.replace(/\D/g, '').slice(0, 4);
        syncSubmit();
      });

      /* 获取验证码：校验手机号 → 60s 倒计时 */
      sendBtn.addEventListener('click', function () {
        if (sendBtn.disabled) return;

        if (!phoneOk(phoneEl.value.trim())) {
          App.toast('请先输入 11 位手机号');
          phoneEl.focus();
          return;
        }

        App.toast('验证码已发送（演示：1234）');

        var left = 60;
        sendBtn.disabled = true;
        sendBtn.classList.add('is-counting');
        sendBtn.textContent = left + 's';

        timer = setInterval(function () {
          if (!root.isConnected) {
            clearInterval(timer);
            if (countdownTimer === timer) countdownTimer = null;
            timer = null;
            return;
          }
          left -= 1;
          if (left <= 0) {
            clearInterval(timer);
            if (countdownTimer === timer) countdownTimer = null;
            timer = null;
            sendBtn.disabled = false;
            sendBtn.classList.remove('is-counting');
            sendBtn.textContent = '获取验证码';
            return;
          }
          sendBtn.textContent = left + 's';
        }, 1000);

        countdownTimer = timer;
      });

      /* 协议勾选 */
      Array.prototype.forEach.call(agreeBtns, function (btn) {
        btn.addEventListener('click', function () {
          agreed = !agreed;
          checkBtn.classList.toggle('is-on', agreed);
          checkBtn.setAttribute('aria-checked', agreed ? 'true' : 'false');
          syncSubmit();
        });
      });

      /* 协议文本 */
      Array.prototype.forEach.call(root.querySelectorAll('[data-doc]'), function (btn) {
        btn.addEventListener('click', function () {
          var doc = DOCS[btn.getAttribute('data-doc')];
          if (!doc) return;
          App.sheet({
            title: doc.title,
            sub: '演示文本',
            body: doc.body,
            actions: [{ label: '知道了', kind: 'ghost' }]
          });
        });
      });

      /* 登录 */
      submitBtn.addEventListener('click', function () {
        if (submitBtn.disabled) return;
        doLogin(phoneEl.value.trim());
      });

      /* 登录遇到问题 */
      root.querySelector('[data-help]').addEventListener('click', function () {
        App.sheet({
          title: '登录遇到问题',
          sub: '演示说明',
          body:
            '<div class="login-doc">' +
              '<p class="login-doc__p">演示环境不会发送真实短信：输入任意 11 位手机号，验证码填 1234 即可登录。</p>' +
              '<p class="login-doc__p">收不到验证码时，可以让家人帮忙，或点「演示账号直接进入（无需验证码）」。</p>' +
            '</div>',
          actions: [{ label: '知道了', kind: 'ghost' }]
        });
      });

      /* 演示账号直接进入 */
      root.querySelector('[data-demo]').addEventListener('click', function () {
        phoneEl.value = '13800138000';
        doLogin('13800138000');
      });

      syncSubmit();
    }
  });
})();
