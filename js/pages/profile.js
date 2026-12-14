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

  /* ---------------- 提醒时段 ---------------- */

  var TIME_PRESETS = {
    morning: { label: '早起后', times: ['06:30', '07:00', '07:30'] },
    noon: { label: '午饭后', times: ['12:00', '12:30', '13:00'] },
    night: { label: '睡前', times: ['20:30', '21:00', '21:30'] }
  };

  var TIME_KEYS = ['morning', 'noon', 'night'];

  function syncChips(root, key) {
    var input = root.querySelector('[data-time="' + key + '"]');
    var value = input ? input.value : '';
    Array.prototype.forEach.call(root.querySelectorAll('[data-time-chip="' + key + '"]'), function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-value') === value);
    });
  }

  function openTimesSheet() {
    var times = (App.state.settings && App.state.settings.times) || {};

    var body = '<div class="times">' +
      TIME_KEYS.map(function (key) {
        var preset = TIME_PRESETS[key];
        var current = times[key] || '';
        return (
          '<section class="times__sec">' +
            '<span class="times__label">' + preset.label + '</span>' +
            '<div class="times__chips">' +
              preset.times.map(function (t) {
                return (
                  '<button type="button" class="times__chip' + (t === current ? ' is-active' : '') + '"' +
                    ' data-time-chip="' + key + '" data-value="' + t + '" aria-pressed="' +
                    (t === current ? 'true' : 'false') + '">' + t + '</button>'
                );
              }).join('') +
            '</div>' +
            '<label class="times__custom">' +
              '<span class="times__custom-label">自定义时间</span>' +
              '<input class="times__input" type="time" step="60" data-time="' + key + '"' +
                ' value="' + current + '" aria-label="' + preset.label + '自定义时间">' +
            '</label>' +
          '</section>'
        );
      }).join('') +
      '</div>' +
      '<p class="profile-sheet__note">点常用时间即可选中；修改后会在下一顿提醒时生效（演示）。</p>';

    var api = App.sheet({
      title: '提醒时段',
      sub: '每天三顿的提醒时间（演示）',
      dismissible: false,
      body: body,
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

    Array.prototype.forEach.call(api.root.querySelectorAll('[data-time-chip]'), function (chip) {
      chip.addEventListener('click', function () {
        var key = chip.getAttribute('data-time-chip');
        var input = api.root.querySelector('[data-time="' + key + '"]');
        if (input) input.value = chip.getAttribute('data-value');
        syncChips(api.root, key);
        Array.prototype.forEach.call(
          api.root.querySelectorAll('[data-time-chip="' + key + '"]'),
          function (other) {
            other.setAttribute('aria-pressed', other === chip ? 'true' : 'false');
          }
        );
      });
    });

    Array.prototype.forEach.call(api.root.querySelectorAll('[data-time]'), function (input) {
      input.addEventListener('input', function () {
        var key = input.getAttribute('data-time');
        syncChips(api.root, key);
        Array.prototype.forEach.call(
          api.root.querySelectorAll('[data-time-chip="' + key + '"]'),
          function (chip) {
            chip.setAttribute('aria-pressed',
              chip.getAttribute('data-value') === input.value ? 'true' : 'false');
          }
        );
      });
    });
  }

  /* ---------------- 记录与导出（P8） ---------------- */

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function fmtSaved(iso) {
    if (!iso) return '本次还没有保存过';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '本次还没有保存过';
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function downloadBackup() {
    var now = new Date();
    var payload = {
      app: 'anxin-medbox',
      version: 1,
      exportedAt: now.toISOString(),
      state: App.state
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'anxin-medbox-backup-' + now.getFullYear() + pad2(now.getMonth() + 1) +
        pad2(now.getDate()) + '-' + pad2(now.getHours()) + pad2(now.getMinutes()) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      App.toast('备份文件已导出');
    } catch (e) {
      App.toast('导出失败，请稍后重试');
    }
  }

  function importBackup(file, api) {
    var reader = new FileReader();
    reader.onload = function () {
      var data = null;
      try { data = JSON.parse(String(reader.result)); } catch (e) { data = null; }

      var restored = data && data.state ? data.state : null;
      var okVersion = data && (data.version === 1 || (restored && restored.version === 1));
      var okShape = restored && Array.isArray(restored.meds) && Array.isArray(restored.doses);

      if (!restored || !okVersion || !okShape) {
        App.toast('备份文件版本不符，未改动原有数据');
        return;
      }

      restored.version = 1;
      window.AnxinData.save(restored);
      App.state = window.AnxinData.load();
      App.applyFont();
      App.save();
      if (api) api.close();
      App.go('/home');
      App.toast('备份已导入，已恢复到导出的状态');
    };
    reader.onerror = function () {
      App.toast('文件读取失败，请重新选择');
    };
    reader.readAsText(file);
  }

  function openBackupSheet() {
    var api = App.sheet({
      title: '记录与导出',
      sub: '演示数据 · 只保存在本机',
      body:
        '<div class="backup">' +
          '<p class="backup__note">用药记录、余量和家属授权只保存在本机浏览器里。' +
            '清理缓存、换手机或换浏览器都会丢失，建议定期导出备份。</p>' +
          '<p class="backup__time">上次保存：<b>' + fmtSaved(App.state.lastSavedAt) + '</b></p>' +
        '</div>' +
        '<div class="backup__acts">' +
          '<button type="button" class="btn btn--ghost btn--block" data-backup="export">' +
            C.icon('download', 'btn__ic', 20) + '导出备份文件' +
          '</button>' +
          '<button type="button" class="btn btn--ghost btn--block" data-backup="import">' +
            C.icon('doc', 'btn__ic', 20) + '导入备份文件' +
          '</button>' +
          '<button type="button" class="btn btn--primary btn--block" data-backup="report">' +
            C.icon('clipboard', 'btn__ic', 20) + '查看复诊一页' +
          '</button>' +
          '<input type="file" class="backup__file" accept="application/json,.json" data-backup-file hidden>' +
        '</div>',
      actions: [{ label: '取消', kind: 'ghost' }]
    });

    var fileInput = api.root.querySelector('[data-backup-file]');

    Array.prototype.forEach.call(api.root.querySelectorAll('[data-backup]'), function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-backup');
        if (act === 'export') {
          downloadBackup();
          return;
        }
        if (act === 'import') {
          if (fileInput) fileInput.click();
          return;
        }
        if (act === 'report') {
          api.close();
          App.go('/report');
        }
      });
    });

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        importBackup(file, api);
        fileInput.value = '';
      });
    }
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
      var voiceOn = !!(s.settings && s.settings.voice);
      var times = (s.settings && s.settings.times) || { morning: '07:30', noon: '12:30', night: '21:00' };
      var records = ((s.report && s.report.taken) || 0) + ((s.report && s.report.missed) || 0);
      var familyOn = !!(s.family && s.family.enabled);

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

          '<h2 class="profile-section">常用设置</h2>' +
          '<div class="profile-grid">' +
            tileHtml({
              action: 'times', icon: 'clock', label: '提醒时段',
              value: '早 ' + times.morning + '<br>中 ' + times.noon + ' · 晚 ' + times.night
            }) +
            tileHtml({
              action: 'voice', icon: 'speaker', label: '语音提醒',
              value: voiceOn ? '已开启' : '已关闭', on: voiceOn, pressed: voiceOn
            }) +
            tileHtml({
              action: 'export', icon: 'doc', label: '记录与导出',
              value: records ? records + ' 条记录' : '还没有记录'
            }) +
            tileHtml({
              action: 'devices', icon: 'deviceBox', label: '设备与家属',
              value: familyOn ? '家属可见' : '仅本机'
            }) +
          '</div>' +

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

      /* 语音开关 */
      var voiceTile = root.querySelector('[data-profile="voice"]');
      var voiceValue = voiceTile.querySelector('.profile-tile__value');

      function toggleVoice() {
        var on = !App.state.settings.voice;
        App.state.settings.voice = on;
        App.save();
        voiceTile.setAttribute('aria-pressed', on ? 'true' : 'false');
        voiceValue.textContent = on ? '已开启' : '已关闭';
        voiceValue.classList.toggle('is-on', on);
        App.toast(on ? '语音提醒已开启' : '语音提醒已关闭');
      }

      voiceTile.addEventListener('click', toggleVoice);

      /* 提醒时段 / 设备与家属 / 记录与导出 */
      root.querySelector('[data-profile="times"]').addEventListener('click', openTimesSheet);
      root.querySelector('[data-profile="devices"]').addEventListener('click', openDevicesSheet);
      root.querySelector('[data-profile="export"]').addEventListener('click', openBackupSheet);

      /* 账号 */
      root.querySelector('[data-profile="logout"]').addEventListener('click', openLogout);
      root.querySelector('[data-profile="switch"]').addEventListener('click', openSwitch);
    }
  });
})();
