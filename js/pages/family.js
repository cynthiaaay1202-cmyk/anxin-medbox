/* ============================================================
   09 家属协同（栈页面）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var LEVELS = ['只查看', '药量少时提醒', '未记录也提醒'];

  function levelOf() {
    var n = Number(App.state.family.level);
    if (isNaN(n)) return 0;
    return Math.min(2, Math.max(0, n));
  }

  function headHtml(icon, title) {
    return (
      '<div class="fam-head">' +
        C.icon(icon, 'fam-head__ic', 24) +
        '<h2 class="fam-head__title">' + title + '</h2>' +
      '</div>'
    );
  }

  function scopeHtml(key, label, icon) {
    var on = !!App.state.family.scopes[key];
    return (
      '<button type="button" class="fam-scope' + (on ? ' is-checked' : '') +
        '" data-scope="' + key + '" role="checkbox" aria-checked="' + (on ? 'true' : 'false') + '">' +
        '<span class="fam-check">' + C.icon('check', 'fam-check__tick', 14) + '</span>' +
        '<span class="fam-scope__ic">' + C.icon(icon, '', 22) + '</span>' +
        '<span class="fam-scope__label">' + label + '</span>' +
      '</button>'
    );
  }

  function ticksHtml() {
    return LEVELS.map(function (label, i) {
      return (
        '<button type="button" class="fam-scale__tick" data-level="' + i +
          '" aria-label="' + label + '"><span class="fam-scale__dot"></span></button>'
      );
    }).join('');
  }

  function labelsHtml(level) {
    return LEVELS.map(function (label, i) {
      return (
        '<button type="button" class="fam-level' + (i === level ? ' is-active' : '') +
          '" data-level="' + i + '">' + label + '</button>'
      );
    }).join('');
  }

  function syncSwitch(root) {
    var on = !!App.state.family.enabled;
    var btn = root.querySelector('[data-fam-switch]');
    if (btn) {
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      var knob = btn.querySelector('.switch');
      if (knob) knob.classList.toggle('is-on', on);
    }
    var status = root.querySelector('[data-fam-status]');
    if (status) status.textContent = on ? '已开启' : '已关闭';

    var blocks = root.querySelectorAll('[data-fam-block]');
    Array.prototype.forEach.call(blocks, function (block) {
      block.classList.toggle('is-disabled', !on);
    });
  }

  function syncLevel(root) {
    var level = levelOf();
    var fill = root.querySelector('[data-fill]');
    var knob = root.querySelector('[data-knob]');
    if (fill) fill.style.width = (level * 50) + '%';
    if (knob) knob.style.left = (level * 50) + '%';

    var ticks = root.querySelectorAll('.fam-scale__tick');
    Array.prototype.forEach.call(ticks, function (tick) {
      tick.classList.toggle('is-active', Number(tick.getAttribute('data-level')) === level);
    });

    var labels = root.querySelectorAll('.fam-level');
    Array.prototype.forEach.call(labels, function (label) {
      label.classList.toggle('is-active', Number(label.getAttribute('data-level')) === level);
    });
  }

  function syncScope(root, key) {
    var btn = root.querySelector('[data-scope="' + key + '"]');
    if (!btn) return;
    var on = !!App.state.family.scopes[key];
    btn.classList.toggle('is-checked', on);
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  function guard() {
    if (!App.state.family.enabled) {
      App.toast('请先开启家属查看');
      return false;
    }
    return true;
  }

  /* ---------------- 预览家属看到的内容（P10） ---------------- */

  var previewApi = null;

  function noonDose() {
    return App.doseById('noon');
  }

  function dosePreviewText() {
    var dose = noonDose();
    if (!dose) return '今天还没有记录';
    var when = dose.label + ' ' + dose.time;
    if (dose.status === 'taken') return when + ' · 已记录（' + (dose.takenAt || dose.time) + '）';
    if (dose.status === 'missed') return when + ' · 已记录为漏服';
    if (dose.status === 'pending') return when + ' · 这顿还没记录';
    return when + ' · 还没到时间';
  }

  function supplyPreviewText() {
    var list = App.activeMeds();
    if (!list.length) return '暂无在用药品';

    var target = list[0];
    list.forEach(function (m) {
      if ((Number(m.daysLeft) || 0) < (Number(target.daysLeft) || 0)) target = m;
    });
    var days = Number(target.daysLeft) || 0;
    if (days <= 7) return '最先用完：' + target.name + '，还剩 ' + days + ' 天';
    return '药量还够 ' + days + ' 天';
  }

  function previewRow(label, icon, on, value) {
    return (
      '<div class="fam-prev__row' + (on ? '' : ' is-off') + '">' +
        '<span class="fam-prev__ic">' + C.icon(icon, '', 22) + '</span>' +
        '<div class="fam-prev__main">' +
          '<span class="fam-prev__label">' + label + '</span>' +
          '<span class="fam-prev__value">' +
            (on ? value : '你未勾选这项，家人看不到') +
          '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function previewBody() {
    var fam = App.state.family;

    if (!fam.enabled) {
      return (
        '<div class="fam-prev fam-prev--off">' +
          '<span class="fam-prev__lock">' + C.icon('lock', '', 28) + '</span>' +
          '<p class="fam-prev__off">未开启授权</p>' +
          '<p class="fam-prev__note">现在家人看不到你的任何用药信息。</p>' +
        '</div>'
      );
    }

    return (
      '<div class="fam-prev">' +
        previewRow('这顿有没有记录', 'utensils', !!fam.scopes.dose, dosePreviewText()) +
        previewRow('药量快用完', 'cabinet', !!fam.scopes.supply, supplyPreviewText()) +
        '<p class="fam-prev__note">这是家人能看到的全部内容（演示）。' +
          '没有勾选的项目，家人看不到。</p>' +
      '</div>'
    );
  }

  function refreshPreview() {
    if (!previewApi) return;
    previewApi.root.innerHTML = previewBody();
  }

  function openPreview() {
    previewApi = App.sheet({
      title: '家人看到的内容',
      sub: '演示预览 · 不含其他隐私信息',
      body: previewBody(),
      actions: [{ label: '知道了', kind: 'ghost' }],
      onClose: function () { previewApi = null; }
    });
  }

  App.registerPage('family', {
    title: '家属协同',

    render: function () {
      var s = App.state;
      if (!s.family) s.family = { enabled: true, scopes: { dose: true, supply: true }, level: 1 };
      if (!s.family.scopes) s.family.scopes = { dose: true, supply: true };

      var on = !!s.family.enabled;
      var level = levelOf();

      return (
        C.topbar({
          title: '家属协同',
          sub: '演示状态',
          right: '<span class="fam-top__ic">' + C.icon('users', '', 24) + '</span>'
        }) +
        '<div class="page__body fam-body">' +
          '<section class="card fam-card fam-card--main">' +
            '<span class="fam-card__ic">' + C.icon('eye', '', 26) + '</span>' +
            '<div class="fam-main__body">' +
              '<h2 class="fam-main__title">允许家属查看</h2>' +
              '<p class="fam-main__status" data-fam-status>' + (on ? '已开启' : '已关闭') + '</p>' +
            '</div>' +
            '<button type="button" class="fam-switch" data-fam-switch role="switch" aria-checked="' +
              (on ? 'true' : 'false') + '" aria-label="允许家属查看">' +
              '<span class="switch' + (on ? ' is-on' : '') + '"></span>' +
            '</button>' +
          '</section>' +
          '<p class="fam-note">开启后，家人只能看到你勾选的信息。</p>' +

          '<section class="card fam-card' + (on ? '' : ' is-disabled') + '" data-fam-block="scopes">' +
            headHtml('users', '可见范围') +
            '<div class="fam-scopes">' +
              scopeHtml('dose', '这顿有没有记录', 'utensils') +
              scopeHtml('supply', '药量快用完', 'cabinet') +
            '</div>' +
          '</section>' +

          '<section class="card fam-card' + (on ? '' : ' is-disabled') + '" data-fam-block="level">' +
            headHtml('bell', '提醒强度') +
            '<div class="fam-scale" data-scale>' +
              '<span class="fam-scale__line"></span>' +
              '<span class="fam-scale__fill" data-fill style="width:' + (level * 50) + '%"></span>' +
              '<span class="fam-scale__knob" data-knob style="left:' + (level * 50) + '%"></span>' +
              ticksHtml() +
            '</div>' +
            '<div class="fam-levels">' + labelsHtml(level) + '</div>' +
          '</section>' +

          '<button type="button" class="btn btn--soft btn--block fam-preview" data-preview>' +
            C.icon('eye', 'btn__ic', 20) + '预览家属看到的内容' +
          '</button>' +

          '<button type="button" class="btn btn--ghost fam-revoke" data-revoke>' +
            C.icon('shield', '', 22) + '收回授权' +
          '</button>' +
        '</div>'
      );
    },

    mount: function (root) {
      var sw = root.querySelector('[data-fam-switch]');
      if (sw) {
        sw.addEventListener('click', function () {
          App.state.family.enabled = !App.state.family.enabled;
          App.save();
          syncSwitch(root);
          refreshPreview();
        });
      }

      var scopes = root.querySelectorAll('[data-scope]');
      Array.prototype.forEach.call(scopes, function (btn) {
        btn.addEventListener('click', function () {
          if (!guard()) return;
          var key = btn.getAttribute('data-scope');
          App.state.family.scopes[key] = !App.state.family.scopes[key];
          App.save();
          syncScope(root, key);
          refreshPreview();
        });
      });

      var levels = root.querySelectorAll('[data-level]');
      Array.prototype.forEach.call(levels, function (btn) {
        btn.addEventListener('click', function () {
          if (!guard()) return;
          var next = Number(btn.getAttribute('data-level'));
          if (isNaN(next)) return;
          App.state.family.level = Math.min(2, Math.max(0, next));
          App.save();
          syncLevel(root);
        });
      });

      var preview = root.querySelector('[data-preview]');
      if (preview) preview.addEventListener('click', openPreview);

      var revoke = root.querySelector('[data-revoke]');
      if (revoke) {
        revoke.addEventListener('click', function () {
          App.confirm({
            title: '收回家属授权？',
            text: '收回后家属将看不到用药记录和余量提醒。',
            okText: '收回',
            danger: true,
            onOk: function () {
              App.state.family.enabled = false;
              App.state.family.level = 0;
              App.save();
              App.toast('已收回家属授权');
              App.rerender();
            }
          });
        });
      }
    }
  });
})();
