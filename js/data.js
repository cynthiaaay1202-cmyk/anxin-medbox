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
      dateLabel: '12月10日',
      lastSavedAt: '',

      meds: [
        {
          id: 'med-a',
          name: '示例药 A',
          generic: '演示数据',
          brand: '示例甲',
          form: '片剂',
          spec: '示例规格 · 片剂',
          appearance: '圆形片剂',
          perDose: 1,
          unit: '片',
          stock: 6,
          daysLeft: 6,
          source: '门诊处方',
          usage: '每日三次，饭后口服',
          usageDetail: '早起后 1 片，午饭后 1 片，睡前 1 片',
          active: true,
          tone: 'blue',
          color: '#2b5cbb'
        },
        {
          id: 'med-b',
          name: '示例药 B',
          generic: '演示数据',
          brand: '示例乙',
          form: '片剂',
          spec: '示例规格 · 片剂',
          appearance: '椭圆形片剂',
          perDose: 0.5,
          unit: '片',
          stock: null,
          daysLeft: 6,
          source: '门诊处方',
          usage: '每日三次，饭后口服',
          usageDetail: '早起后 半片，午饭后 半片，睡前 半片',
          active: true,
          tone: 'teal',
          color: '#4f8f9c'
        }
      ],

      doses: [
        {
          id: 'morning',
          label: '早起后',
          time: '07:30',
          icon: 'sun',
          status: 'taken',
          medIds: ['med-a', 'med-b'],
          takenAt: '07:34'
        },
        {
          id: 'noon',
          label: '午饭后',
          time: '12:30',
          icon: 'sun',
          status: 'pending',
          medIds: ['med-a', 'med-b'],
          snoozed: false
        },
        {
          id: 'night',
          label: '睡前',
          time: '21:00',
          icon: 'moon',
          status: 'upcoming',
          medIds: ['med-a', 'med-b']
        }
      ],

      report: { window: '近 30 天', taken: 82, missed: 8 },

      supply: {
        refillDate: '',
        visitDate: '已保存'
      },

      devices: {
        box: 'connected',
        bp: 'disconnected',
        card: 'connecting',
        boxBattery: 62
      },

      family: {
        enabled: true,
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
