/* ============================================================
   安心药匣 · 应用内核
   路由 / 状态 / 弹层 / Toast / 页面注册
   ============================================================ */

(function (global) {
  'use strict';

  var App = {
    pages: {},
    state: null,
    current: null,
    _stack: [],
    _escHandler: null,

    /* ---------------- 注册与启动 ---------------- */

    registerPage: function (name, def) {
      this.pages[name] = def;
      return this;
    },

    boot: function () {
      /* 访客模式：每次打开链接都从干净状态开始，重新录入药品、重新连接药箱 */
      var keepFont = 'large';
      try {
        keepFont = (global.AnxinData.load() || {}).fontSize || 'large';
      } catch (e) { keepFont = 'large'; }
      global.AnxinData.clear();
      this.state = global.AnxinData.load();
      this.state.fontSize = keepFont;
      global.AnxinData.save(this.state);
      this.applyFont();

      /* 每次打开链接都从开屏开始：开屏 → 引导 → 登录 */
      if (location.hash !== '#/splash') {
        try {
          history.replaceState(null, '', '#/splash');
        } catch (e) {
          location.hash = '#/splash';
        }
      }

      var self = this;
      global.addEventListener('hashchange', function () { self.render(); });
      document.addEventListener('click', function (e) { self.onGlobalClick(e); });

      this.render();
      this.startAlarmWatch();
    },

    /* ---------------- 到点提醒 ---------------- */

    startAlarmWatch: function () {
      if (this._watchId) return;
      var self = this;
      this._watchId = setInterval(function () { self.checkAlarms(); }, 20000);
      setTimeout(function () { self.checkAlarms(); }, 1800);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) self.checkAlarms();
      });
    },

    /** 每 20 秒检查一次；到点且这顿还没记录时自动打开提醒页 */
    checkAlarms: function () {
      if (this._alarmBusy) return;

      var path = (location.hash || '').replace(/^#/, '');
      if (/^\/(alarm|splash|login|guide|empty)/.test(path)) return;
      if (document.querySelector('.overlay')) return;
      if (document.querySelector('.tips-layer')) return;

      var due = this.dueDose();
      if (!due) return;

      var self = this;
      this._alarmBusy = true;
      setTimeout(function () { self._alarmBusy = false; }, 3000);
      this.go('/alarm/' + due.id);
    },

    /** 找出此刻该提醒的一顿：到点 30 分钟内、未记录、当天未提醒过 */
    dueDose: function (nowTs) {
      var s = this.state;
      if (!s || !s.loggedIn) return null;

      var doses = s.doses || [];
      if (!doses.length) return null;

      var now = nowTs || Date.now();
      var d = new Date(now);
      var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();

      s.alarmLog = s.alarmLog || {};
      var log = s.alarmLog[key] || (s.alarmLog[key] = {});
      var nowMin = d.getHours() * 60 + d.getMinutes();

      for (var i = 0; i < doses.length; i++) {
        var dose = doses[i];
        if (dose.status !== 'pending') continue;

        /* 稍后再提醒：时间到了就再弹一次 */
        if (dose.snoozeUntil) {
          if (now < dose.snoozeUntil) continue;
          delete dose.snoozeUntil;
          log[dose.id] = now;
          this.save();
          return dose;
        }

        if (log[dose.id]) continue;

        var parts = String(dose.time || '').split(':');
        var at = Number(parts[0]) * 60 + Number(parts[1]);
        if (isNaN(at)) continue;

        if (nowMin < at || nowMin > at + 30) continue;

        log[dose.id] = now;
        this.save();
        return dose;
      }

      return null;
    },

    onGlobalClick: function (e) {
      var backBtn = e.target.closest ? e.target.closest('[data-back]') : null;
      if (backBtn) {
        e.preventDefault();
        this.back();
        return;
      }
      var goEl = e.target.closest ? e.target.closest('[data-go]') : null;
      if (goEl) {
        e.preventDefault();
        this.go(goEl.getAttribute('data-go'));
        return;
      }
      var toastEl = e.target.closest ? e.target.closest('[data-toast]') : null;
      if (toastEl) {
        e.preventDefault();
        this.toast(toastEl.getAttribute('data-toast'));
      }
    },

    /* ---------------- 路由 ---------------- */

    render: function () {
      var raw = (location.hash || '').replace(/^#/, '');
      if (raw === '/' || raw === '') {
        raw = this.state.loggedIn ? '/home' : '/splash';
      }

      var segs = raw.split('/').filter(Boolean);
      var name = segs.shift() || 'home';
      var def = this.pages[name] || this.pages.home;
      if (!def) return;

      var params = segs;
      var screen = document.getElementById('screen');
      var html =
        '<div class="page' + (def.tab ? ' page--tab' : '') + '">' +
        def.render(params, name) +
        '</div>';
      if (def.tab) html += global.Components.tabbar(def.tab);

      screen.innerHTML = html;

      var el = screen.querySelector('.page');
      var body = el && el.querySelector('.page__body');
      if (body) body.scrollTop = 0;

      this.current = { name: name, def: def, params: params, el: el };

      if (def.mount) def.mount(el, params);
      if (def.onEnter) def.onEnter(params);

      document.title = (def.title ? def.title + ' · ' : '') + '安心药匣';
      this._stack.push(name);
      if (this._stack.length > 24) this._stack.shift();
    },

    go: function (path, replace) {
      if (!path) return;
      if (path.charAt(0) !== '/') path = '/' + path;
      var target = '#' + path;
      if (location.hash === target) {
        this.render();
        return;
      }
      if (replace) {
        history.replaceState(null, '', target);
        this.render();
      } else {
        location.hash = target;
      }
    },

    back: function () {
      if (this._stack.length > 1) {
        this._stack.pop();
        history.back();
      } else {
        this.go('/home');
      }
    },

    rerender: function () {
      this.render();
    },

    /* ---------------- 数据工具 ---------------- */

    save: function () {
      if (this.state) {
        try { this.state.lastSavedAt = new Date().toISOString(); } catch (e) { /* ignore */ }
      }
      global.AnxinData.save(this.state);
    },

    applyFont: function () {
      document.documentElement.setAttribute('data-font', this.state.fontSize || 'standard');
    },

    medById: function (id) {
      var list = this.state.meds || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i];
      }
      return null;
    },

    activeMeds: function () {
      return (this.state.meds || []).filter(function (m) { return m.active; });
    },

    daysLeft: function () {
      var list = this.activeMeds();
      if (!list.length) return 0;
      return Math.min.apply(null, list.map(function (m) { return m.daysLeft; }));
    },

    doseById: function (id) {
      var list = this.state.doses || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i];
      }
      return list[0];
    },

    /** 首页/预览的「焦点那一顿」：优先待吃，其次漏服，最后最近已吃 */
    focusDose: function () {
      var list = this.state.doses || [];
      if (!list.length) return null;
      var i;
      for (i = 0; i < list.length; i++) {
        if (list[i].status === 'pending') return list[i];
      }
      for (i = list.length - 1; i >= 0; i--) {
        if (list[i].status === 'missed') return list[i];
      }
      for (i = list.length - 1; i >= 0; i--) {
        if (list[i].status === 'taken') return list[i];
      }
      return list[0];
    },

    /** 1 → {main:'1', unit:'片'}；0.5 → {main:'半', unit:'片'} */
    doseText: function (n) {
      var unit = '片';
      if (n === 0.5) return { main: '半', unit: unit };
      if (n === 0.25) return { main: '¼', unit: unit };
      if (n === 0.75) return { main: '¾', unit: unit };
      return { main: String(n), unit: unit };
    },

    /* ---------------- Toast ---------------- */

    toast: function (msg, duration) {
      var root = document.getElementById('toast-root');
      if (!root) return;
      var el = document.createElement('div');
      el.className = 'toast';
      el.textContent = msg;
      root.appendChild(el);

      setTimeout(function () {
        el.classList.add('toast--out');
        setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 220);
      }, duration || 2000);
    },

    /* ---------------- 浮层 ---------------- */

    /**
     * 底部弹层
     * @param {{title?:string, sub?:string, body?:string,
     *          actions?: Array<{label:string, kind?:string, close?:boolean, onClick?:Function}>,
     *          dismissible?:boolean}} opts
     */
    sheet: function (opts) {
      opts = opts || {};
      var root = document.getElementById('overlay-root');
      var actions = opts.actions || [];

      var ov = document.createElement('div');
      ov.className = 'overlay';

      var actionsHtml = actions.map(function (a, i) {
        var kind = a.kind || 'primary';
        return (
          '<button type="button" class="btn btn--block btn--' + kind + '" data-idx="' + i + '">' +
          a.label +
          '</button>'
        );
      }).join('');

      ov.innerHTML =
        '<div class="sheet" role="dialog" aria-modal="true">' +
          '<button type="button" class="sheet__close" data-sheet-close aria-label="关闭">' +
            global.Components.icon('x', '', 20) +
          '</button>' +
          '<div class="sheet__handle"></div>' +
          (opts.title ? '<div class="sheet__title">' + opts.title + '</div>' : '') +
          (opts.sub ? '<div class="sheet__sub">' + opts.sub + '</div>' : '') +
          '<div class="sheet__body">' + (opts.body || '') + '</div>' +
          (actions.length
            ? '<div class="sheet__actions' + (opts.row ? ' sheet__actions--row' : '') + '">' + actionsHtml + '</div>'
            : '') +
        '</div>';

      root.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('is-open'); });

      var closed = false;
      function close() {
        if (closed) return;
        closed = true;
        ov.classList.remove('is-open');
        setTimeout(function () {
          if (ov.parentNode) ov.parentNode.removeChild(ov);
        }, 280);
        if (opts.onClose) opts.onClose();
      }

      ov.addEventListener('click', function (e) {
        if (e.target === ov) {
          if (opts.dismissible !== false) close();
          return;
        }
        if (e.target.closest && e.target.closest('[data-sheet-close]')) {
          close();
          return;
        }
        var btn = e.target.closest ? e.target.closest('[data-idx]') : null;
        if (!btn) return;
        var action = actions[Number(btn.getAttribute('data-idx'))];
        if (!action) return;
        if (action.onClick) action.onClick(api);
        if (action.close !== false) close();
      });

      var api = { el: ov, close: close, root: ov.querySelector('.sheet__body') };
      return api;
    },

    /**
     * 居中确认框
     * @param {{title:string, text?:string, okText?:string, cancelText?:string,
     *          danger?:boolean, onOk?:Function, onCancel?:Function}} opts
     */
    confirm: function (opts) {
      opts = opts || {};
      var root = document.getElementById('overlay-root');
      var ov = document.createElement('div');
      ov.className = 'overlay overlay--center';

      ov.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true">' +
          '<div class="modal__title">' + (opts.title || '') + '</div>' +
          (opts.text ? '<p class="modal__text">' + opts.text + '</p>' : '') +
          '<div class="modal__actions">' +
            '<button type="button" class="btn btn--ghost btn--sm" data-cancel>' +
              (opts.cancelText || '取消') +
            '</button>' +
            '<button type="button" class="btn ' + (opts.danger ? 'btn--danger' : 'btn--primary') + ' btn--sm" data-ok>' +
              (opts.okText || '确定') +
            '</button>' +
          '</div>' +
        '</div>';

      root.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('is-open'); });

      var closed = false;
      function close() {
        if (closed) return;
        closed = true;
        ov.classList.remove('is-open');
        setTimeout(function () {
          if (ov.parentNode) ov.parentNode.removeChild(ov);
        }, 220);
      }

      ov.addEventListener('click', function (e) {
        if (e.target === ov) {
          close();
          if (opts.onCancel) opts.onCancel();
          return;
        }
        if (e.target.closest && e.target.closest('[data-ok]')) {
          close();
          if (opts.onOk) opts.onOk();
          return;
        }
        if (e.target.closest && e.target.closest('[data-cancel]')) {
          close();
          if (opts.onCancel) opts.onCancel();
        }
      });

      return { close: close };
    }
  };

  global.App = App;

  document.addEventListener('DOMContentLoaded', function () {
    App.boot();
  });
})(window);
