/* ============================================================
   安心药匣 · 演示数据与本地持久化
   ============================================================ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'anxin_v1';

  function initialState() {
    return {
      version: 1,
      onboardingDone: false,
      loggedIn: false,
      user: { phone: '', name: '演示用户' },
      // 适老化 P1：默认使用「大字」，首次打开即按老人可读的字号呈现
      fontSize: 'large',
      tipsDone: false,
      alarmLog: {},
      dateLabel: '12月10日',
      lastSavedAt: '',

      /* 新用户从「干净」开始：药与三顿用药由新手引导逐步建立 */
      meds: [],
      doses: [],

      report: { window: '近 30 天', taken: 0, missed: 0 },

      supply: {
        refillDate: '',
        visitDate: ''
      },

      devices: {
        box: 'disconnected',
        bp: 'disconnected',
        card: 'disconnected',
        boxBattery: 62
      },

      family: {
        enabled: false,
        scopes: { dose: true, supply: true },
        level: 1
      },

      settings: {
        voice: true,
        times: { morning: '07:30', noon: '12:30', night: '21:00' }
      },

      missedChoice: null,

      scan: {
        step: 2,
        candidate: 'med-a',
        photo: ''
      }
    };
  }

  function load() {
    var base = initialState();
    var raw = null;
    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      raw = null;
    }
    if (!raw) return base;

    var saved;
    try {
      saved = JSON.parse(raw);
    } catch (e) {
      return base;
    }
    if (!saved || saved.version !== 1) return base;

    var state = Object.assign({}, base, saved);
    state.user = Object.assign({}, base.user, saved.user || {});
    state.supply = Object.assign({}, base.supply, saved.supply || {});
    state.devices = Object.assign({}, base.devices, saved.devices || {});
    state.family = Object.assign({}, base.family, saved.family || {});
    state.family.scopes = Object.assign({}, base.family.scopes, (saved.family || {}).scopes || {});
    state.settings = Object.assign({}, base.settings, saved.settings || {});
    state.settings.times = Object.assign({}, base.settings.times, (saved.settings || {}).times || {});
    state.report = Object.assign({}, base.report, saved.report || {});
    state.scan = Object.assign({}, base.scan, saved.scan || {});
    return state;
  }

  function save(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* 隐私模式下忽略 */
    }
  }

  function clear() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
  }

  global.AnxinData = {
    KEY: STORAGE_KEY,
    initialState: initialState,
    load: load,
    save: save,
    clear: clear
  };
})(window);
