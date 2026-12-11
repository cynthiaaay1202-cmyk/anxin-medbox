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

  function rowButton(iconName, label, action) {
    return (
      '<button type="button" class="card profile-row" data-profile="' + action + '">' +
        '<span class="profile-row__ic">' + C.icon(iconName, '', 22) + '</span>' +
        '<span class="profile-row__label">' + label + '</span>' +
        '<span class="profile-row__tail">' + C.icon('chevronRight', '', 20) + '</span>' +
      '</button>'
    );
  }

  /* ---------------- 提醒时段 ---------------- */

  function openTimesSheet() {
    var times = (App.state.settings && App.state.settings.times) || {};

    function field(key, label) {
      return (
        '<label class="profile-time">' +
          '<span class="profile-time__label">' + label + '</span>' +
          '<input class="profile-time__input" type="time" data-time="' + key + '"' +
            ' value="' + (times[key] || '') + '" aria-label="' + label + '">' +
        '</label>'
      );
    }

    App.sheet({
      title: '提醒时段',
      sub: '每天三顿的提醒时间（演示）',
      body:
        '<div class="profile-times">' +
          field('morning', '早起后') +
          field('noon', '午饭后') +
          field('night', '睡前') +
        '</div>' +
        '<p class="profile-sheet__note">修改后会在下一顿提醒时生效。</p>',
      actions: [
        {
          label: '保存',
          kind: 'primary',
          close: false,
          onClick: function (api) {
            var inputs = api.root.querySelectorAll('[data-time]');
            Array.prototype.forEach.call(inputs, function (input) {
              var key = input.getAttribute('data-time');
              if (input.value) App.state.settings.times[key] = input.value;
            });
            App.save();
            api.close();
            App.toast('提醒时段已保存');
          }
        },
        { label: '取消', kind: 'ghost' }
      ]
    });
  }

  /* ---------------- 设备与家属 ---------------- */

  function openDevicesSheet() {
    App.sheet({
      title: '设备与家属',
      sub: '演示状态',
      body:
        '<p class="profile-sheet__note">连接设备后，用药小结可以写入复诊身份牌；家属协同可让家人看到记录情况。</p>',
      actions: [
        {
          label: '连接设备',
          kind: 'primary',
          onClick: function () { App.go('/devices'); }
        },
        {
          label: '家属协同',
          kind: 'ghost',
          onClick: function () { App.go('/family'); }
        }
      ]
    });
  }

  /* ---------------- 重置演示数据 ---------------- */

  function openReset() {
    App.confirm({
      title: '重置演示数据？',
      text: '将清空本机记录并回到启动页。',
      okText: '重置',
      danger: true,
      onOk: function () { App.resetDemo(); }
    });
  }

  App.registerPage('profile', {
    title: '我的',
    tab: 'profile',

    render: function () {
      var s = App.state;
      var voiceOn = !!(s.settings && s.settings.voice);

      return (
        '<div class="page__body profile-body">' +
          '<h1 class="profile-title">我的</h1>' +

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

          '<section class="profile-group" aria-label="提醒设置">' +
            rowButton('clock', '提醒时段', 'times') +
            '<div class="card profile-row profile-row--switch" role="button" tabindex="0"' +
              ' data-profile="voice" aria-pressed="' + (voiceOn ? 'true' : 'false') + '">' +
              '<span class="profile-row__ic">' + C.icon('speaker', '', 22) + '</span>' +
              '<span class="profile-row__label">语音</span>' +
              '<span class="switch' + (voiceOn ? ' is-on' : '') + '" data-voice-switch ' +
                'aria-hidden="true"></span>' +
            '</div>' +
          '</section>' +

          '<section class="profile-group">' +
            rowButton('doc', '记录与导出', 'report') +
          '</section>' +

          '<section class="profile-group">' +
            rowButton('deviceBox', '设备与家属', 'devices') +
          '</section>' +

          '<button type="button" class="profile-reset" data-profile="reset">重置演示数据</button>' +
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

      /* 语音开关 */
      var voiceRow = root.querySelector('[data-profile="voice"]');
      var voiceSwitch = voiceRow.querySelector('[data-voice-switch]');

      function toggleVoice() {
        var on = !App.state.settings.voice;
        App.state.settings.voice = on;
        App.save();
        voiceSwitch.classList.toggle('is-on', on);
        voiceRow.setAttribute('aria-pressed', on ? 'true' : 'false');
        App.toast(on ? '语音提醒已开启' : '语音提醒已关闭');
      }

      voiceRow.addEventListener('click', toggleVoice);
      voiceRow.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          toggleVoice();
        }
      });

      /* 提醒时段 / 设备与家属 / 记录与导出 */
      root.querySelector('[data-profile="times"]').addEventListener('click', openTimesSheet);
      root.querySelector('[data-profile="devices"]').addEventListener('click', openDevicesSheet);
      root.querySelector('[data-profile="report"]').addEventListener('click', function () {
        App.go('/report');
      });

      /* 重置演示数据 */
      root.querySelector('[data-profile="reset"]').addEventListener('click', openReset);
    }
  });
})();
