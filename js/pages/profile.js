/* ============================================================
   10 我的
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var FONT_OPTIONS = [
    { value: 'standard', label: '标准' },
    { value: 'large', label: '大字' },
    { value: 'xlarge', label: '特大' }
  ];

  var FONT_LABEL = { standard: '标准', large: '大字', xlarge: '特大' };

  /** 手机号打码：13800138000 → 138 **** 8000 */
  function maskPhone(phone) {
    var v = String(phone || '').replace(/\D/g, '');
    if (v.length === 11) return v.slice(0, 3) + ' **** ' + v.slice(7);
    return '演示账号';
  }

  /** 页内 Aa 图标（衬线字母，与设计稿一致） */
  function aaIcon() {
    return (
      '<svg class="profile-aa" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
        'aria-hidden="true" focusable="false">' +
        '<text x="0.8" y="17" font-family="Georgia, serif" font-size="15.5" font-weight="600" ' +
          'fill="currentColor">A</text>' +
        '<text x="11.4" y="18.6" font-family="Georgia, serif" font-size="11.5" font-weight="600" ' +
          'fill="currentColor">a</text>' +
      '</svg>'
    );
  }

  function segHtml(current) {
    return (
      '<div class="seg profile-seg" role="group" aria-label="字号">' +
        FONT_OPTIONS.map(function (opt) {
          var on = opt.value === current;
          return (
            '<button type="button" class="seg__opt' + (on ? ' is-active' : '') + '"' +
              ' data-font-size="' + opt.value + '"' +
              ' aria-pressed="' + (on ? 'true' : 'false') + '">' + opt.label + '</button>'
          );
        }).join('') +
      '</div>'
    );
  }

  function tileHtml(opts) {
    return (
      '<button type="button" class="profile-tile' + (opts.danger ? ' is-danger' : '') + '"' +
        ' data-profile="' + opts.action + '"' +
        (opts.pressed === undefined ? '' : ' aria-pressed="' + opts.pressed + '"') + '>' +
        '<span class="profile-tile__ic">' + C.icon(opts.icon, '', 26) + '</span>' +
        '<span class="profile-tile__label">' + opts.label + '</span>' +
        '<span class="profile-tile__value' + (opts.on ? ' is-on' : '') + '">' + opts.value + '</span>' +
      '</button>'
    );
  }

  /* ---------------- 联系家属 ---------------- */

  var FAMILY = [
    { role: '女儿', name: '王女士', mask: '138 **** 8000', visible: true },
    { role: '儿子', name: '李先生', mask: '139 **** 9000', visible: false }
  ];

  function familyHtml() {
    var rows = FAMILY.map(function (f, i) {
      return (
        '<div class="pfam-row">' +
          '<span class="pfam-ava">' + f.role.charAt(0) + '</span>' +
          '<div class="pfam-main">' +
            '<b class="pfam-name">' + f.role + ' ' + f.name + '</b>' +
            '<span class="pfam-sub">' + f.mask +
              (f.visible ? ' · 可看到用药记录' : '') + '</span>' +
          '</div>' +
          '<button type="button" class="pfam-call" data-family-call="' + i + '">' +
            C.icon('phone', 'pfam-call__ic', 17) + '打电话' +
          '</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="card pfam-card" aria-label="联系家属">' +
        '<div class="pfam-list">' + rows + '</div>' +
        '<button type="button" class="btn btn--ghost btn--block pfam-send" data-family-send>' +
          C.icon('doc', 'btn__ic', 20) + '发送今天的用药近况' +
        '</button>' +
      '</section>'
    );
  }

  function callFamily(i) {
    var f = FAMILY[i];
    if (!f) return;
    App.sheet({
      title: '给' + f.role + '打电话',
      sub: f.mask + ' · 演示',
      body: '<p class="profile-sheet__note">演示环境不会真的拨出电话；正式使用时会直接呼叫 ' +
        f.mask + '。</p>',
      actions: [
        { label: '取消', kind: 'ghost' },
        {
          label: '拨打',
          kind: 'primary',
          onClick: function () { App.toast('正在呼叫 ' + f.role + '（演示）'); }
        }
      ]
    });
  }

  function sendFamily() {
    var st = App.state.report || {};
    var taken = st.taken || 0;
    var missed = st.missed || 0;
    var days = App.activeMeds().length ? App.daysLeft() : 0;

    App.sheet({
      title: '发送今天的用药近况',
      sub: '将发给女儿 王女士（演示）',
      body:
        '<div class="pfam-report">' +
          '<div class="pfam-report__row"><span>今天已记录</span><b class="num">' + taken + ' 顿</b></div>' +
          '<div class="pfam-report__row"><span>记录为漏服</span><b class="num">' + missed + ' 顿</b></div>' +
          '<div class="pfam-report__row"><span>最早用完的药</span><b class="num">还够 ' + days + ' 天</b></div>' +
        '</div>' +
        '<p class="profile-sheet__note">只发送上面这些信息，不包含药品照片和聊天记录。</p>',
      actions: [
        { label: '取消', kind: 'ghost' },
        {
          label: '发送',
          kind: 'primary',
          onClick: function () { App.toast('已发给女儿（演示）'); }
        }
      ]
    });
  }

  /* ---------------- 账号：退出登录 / 切换账号 ---------------- */

  function openLogout() {
    App.confirm({
      title: '退出登录？',
      text: '退出后，本机的用药记录会保留，下次登录还能看到。',
      okText: '退出登录',
      onOk: function () {
        App.state.loggedIn = false;
        App.save();
        App.go('/login', true);
        App.toast('已退出登录');
      }
    });
  }

  function openSwitch() {
    App.confirm({
      title: '切换账号？',
      text: '切换会清空本机的演示记录，用新账号从「干净的今日」重新开始。',
      okText: '清空并切换',
      danger: true,
      onOk: function () {
        window.AnxinData.clear();
        App.state = window.AnxinData.load();
        App.applyFont();
        App.go('/login', true);
        App.toast('已清空本机记录，请用新账号登录');
      }
    });
  }

  App.registerPage('profile', {
    title: '我的',
    tab: 'profile',

    render: function () {
      var s = App.state;

      return (
        '<div class="page__body profile-body">' +
          '<h1 class="profile-title">我的</h1>' +

          '<div class="card profile-account">' +
            '<span class="profile-account__avatar">' + C.icon('user', '', 24) + '</span>' +
            '<div class="profile-account__main">' +
              '<span class="profile-account__phone">' + maskPhone(s.user && s.user.phone) + '</span>' +
              '<span class="profile-account__sub">当前登录 · 演示账号</span>' +
            '</div>' +
          '</div>' +

          '<section class="card profile-fontcard" aria-label="字号设置">' +
            '<div class="profile-fontcard__head">' +
              '<span class="profile-fontcard__aa">' + aaIcon() + '</span>' +
              '<h2 class="profile-fontcard__title">字号</h2>' +
            '</div>' +
            segHtml(s.fontSize) +
            '<div class="profile-preview-head">' +
              '<span class="profile-preview-head__label">' +
                C.icon('doc', 'profile-preview-head__ic', 16) + '文字预览' +
              '</span>' +
              '<span class="profile-preview-head__eye">' + C.icon('eye', '', 20) + '</span>' +
            '</div>' +
            '<div class="profile-preview">' +
              '<p class="profile-preview__text">该吃降压药了，一片</p>' +
            '</div>' +
          '</section>' +

          '<h2 class="profile-section">联系家属</h2>' +
          familyHtml() +

          '<h2 class="profile-section">账号</h2>' +
          '<div class="profile-grid">' +
            tileHtml({ action: 'switch', icon: 'switchAccount', label: '切换账号', value: '换个人使用' }) +
            tileHtml({
              action: 'logout', icon: 'logout', label: '退出登录',
              value: '记录会保留', danger: true
            }) +
          '</div>' +
        '</div>'
      );
    },

    mount: function (root) {
      /* 字号：只切选中态，不整页重渲染 */
      var opts = root.querySelectorAll('[data-font-size]');
      Array.prototype.forEach.call(opts, function (btn) {
        btn.addEventListener('click', function () {
          var value = btn.getAttribute('data-font-size');
          if (App.state.fontSize === value) return;

          App.state.fontSize = value;
          document.documentElement.setAttribute('data-font', value);
          App.save();

          Array.prototype.forEach.call(opts, function (b) {
            var on = b.getAttribute('data-font-size') === value;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });

          App.toast('已切换为' + FONT_LABEL[value]);
        });
      });

      /* 联系家属 */
      Array.prototype.forEach.call(root.querySelectorAll('[data-family-call]'), function (btn) {
        btn.addEventListener('click', function () {
          callFamily(Number(btn.getAttribute('data-family-call')));
        });
      });
      var send = root.querySelector('[data-family-send]');
      if (send) send.addEventListener('click', sendFamily);

      /* 账号 */
      root.querySelector('[data-profile="logout"]').addEventListener('click', openLogout);
      root.querySelector('[data-profile="switch"]').addEventListener('click', openSwitch);
    }
  });
})();
