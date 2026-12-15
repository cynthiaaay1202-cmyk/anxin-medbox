/* ============================================================
   18 药匣：先连接药箱 → 智能药盒正面（复诊卡 + 屏幕 + 四药仓）
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /* ---------------- 数据 ---------------- */

  function isConnected() {
    return !!(App.state.devices && App.state.devices.box === 'connected');
  }

  function bays() {
    if (!Array.isArray(App.state.cabinetBays)) {
      App.state.cabinetBays = [0, 1, 2, 3].map(function (i) {
        var m = App.activeMeds()[i];
        return m ? { medId: m.id, name: m.name } : null;
      });
      App.state._cabSeeded = true;
    }
    return App.state.cabinetBays;
  }

  function currentDose() {
    var ds = App.state.doses || [];
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].status === 'pending') return ds[i];
    }
    return null;
  }

  /* ---------------- 视图 ---------------- */

  function pills(n, cls) {
    var out = '';
    for (var i = 0; i < n; i++) out += '<s class="' + cls + '"></s>';
    return out;
  }

  function bayLabel(bay, i) {
    if (!bay) return '第 ' + (i + 1) + ' 个药仓，空';
    return '第 ' + (i + 1) + ' 个药仓，' + bay.name;
  }

  function bayHtml(bay, i, active) {
    return (
      '<button type="button" class="cabx-bay' + (bay ? '' : ' is-empty') +
        (bay && active ? ' is-active' : '') + '" data-bay="' + i + '" ' +
        'aria-label="' + bayLabel(bay, i) + '">' +
        '<span class="cabx-tube">' +
          (bay ? pills(8, 'cabx-pill') : '<b class="cabx-plus">＋</b>') +
        '</span>' +
        '<i class="cabx-tray">' + (bay ? pills(2, 'cabx-pill cabx-pill--sm') : '') + '</i>' +
        '<span class="cabx-name">' + (bay ? bay.name : '空药仓') + '</span>' +
      '</button>'
    );
  }

  /* ---------------- 未连接：缺省页 ---------------- */

  function waitingHtml() {
    return (
      '<div class="page__body cab-wait">' +
        '<div class="cab-wait__art" aria-hidden="true">' +
          '<span class="cab-wait__ring"></span>' +
          '<span class="cab-wait__ring cab-wait__ring--2"></span>' +
          '<span class="cab-wait__icon">' + C.icon('bluetooth', '', 38) + '</span>' +
        '</div>' +
        '<h1 class="cab-wait__title">先连接药箱</h1>' +
        '<p class="cab-wait__sub">连接后，这里会出现药箱正面：四个药仓、复诊卡和「我吃了」。</p>' +
        '<button type="button" class="btn btn--primary btn--block cab-wait__btn" data-connect>' +
          C.icon('deviceBox', 'btn__ic', 22) + '连接药箱' +
        '</button>' +
        '<button type="button" class="cab-wait__dev" data-go="/devices">' +
          '查看蓝牙设备' + C.icon('chevronRight', 'cab-wait__chev', 15) +
        '</button>' +
        '<p class="cab-wait__tip">演示：连接过程为模拟，大约需要 10 秒</p>' +
      '</div>'
    );
  }

  /* ---------------- 填药 ---------------- */

  function openFill(root, i) {
    var list = App.activeMeds();
    var cur = bays()[i] || null;

    var rows = list.map(function (m) {
      var on = cur && cur.medId === m.id;
      return (
        '<button type="button" class="cab-pick' + (on ? ' is-on' : '') + '" data-pick="' + m.id + '">' +
          '<span class="cab-pick__name">' + m.name + '</span>' +
          '<span class="cab-pick__sub">' + (m.usage || '用法待核对') + '</span>' +
        '</button>'
      );
    }).join('');

    var api = App.sheet({
      title: '第 ' + (i + 1) + ' 个药仓',
      sub: '选择放进去的药，或直接输入药名',
      body:
        (rows ? '<div class="cab-picks">' + rows + '</div>' : '') +
        '<input class="cab-input cab-name" type="text" maxlength="12" placeholder="输入药名，如：降压药"' +
          (cur ? ' value="' + cur.name + '"' : '') + '>' +
        (cur
          ? '<button type="button" class="cab-clear" data-clear>清空这个药仓</button>'
          : ''),
      actions: [
        {
          label: '保存',
          kind: 'primary',
          close: false,
          onClick: function (a) {
            var on = a.root.querySelector('[data-pick].is-on');
            var input = a.root.querySelector('.cab-name');
            var typed = (input && input.value || '').replace(/^\s+|\s+$/g, '');
            var bay = null;

            if (typed) {
              bay = { medId: '', name: typed };
            } else if (on) {
              var id = on.getAttribute('data-pick');
              var med = App.medById(id);
              bay = { medId: id, name: med ? med.name : '未命名' };
            }

            if (!bay) {
              App.toast('先选一种药，或输入药名');
              return;
            }

            App.state.cabinetBays[i] = bay;
            App.save();
            a.close();
            App.rerender();
            App.toast('已放入第 ' + (i + 1) + ' 个药仓');
          }
        },
        { label: '取消', kind: 'ghost' }
      ]
    });

    api.root.addEventListener('click', function (e) {
      var target = e.target;

      var clear = target.closest ? target.closest('[data-clear]') : null;
      if (clear) {
        App.state.cabinetBays[i] = null;
        App.save();
        api.close();
        App.rerender();
        App.toast('第 ' + (i + 1) + ' 个药仓已清空');
        return;
      }

      var pick = target.closest ? target.closest('[data-pick]') : null;
      if (!pick) return;

      Array.prototype.forEach.call(api.root.querySelectorAll('[data-pick]'), function (el) {
        el.classList.toggle('is-on', el === pick);
      });

      var input = api.root.querySelector('.cab-name');
      var med = App.medById(pick.getAttribute('data-pick'));
      if (input && med) input.value = med.name;
    });

    /* 手动改药名时，取消已选中的药品，避免两处不一致 */
    var nameInput = api.root.querySelector('.cab-name');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        Array.prototype.forEach.call(api.root.querySelectorAll('[data-pick]'), function (el) {
          el.classList.remove('is-on');
        });
      });
    }
  }

  /* ---------------- 页面 ---------------- */

  App.registerPage('cabinet', {
    title: '药匣',
    tab: 'cabinet',

    render: function () {
      if (!isConnected()) return waitingHtml();

      var list = bays();
      var dose = currentDose();
      var med = dose ? App.medById((dose.medIds || [])[0]) : null;

      var screenTitle = med ? '现在吃：' + med.name : '今天已记好';
      var screenSub = dose
        ? dose.time + ' · ' + dose.label
        : '三顿都记好了，按时吃药真棒';

      var firstFilled = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i]) { firstFilled = i; break; }
      }

      return (
        '<div class="page__body cabx-body">' +
          '<div class="cabx-front">' +
            '<button type="button" class="cabx-card" data-report-card aria-label="查看复诊卡">' +
              '<span>复诊卡</span><i></i>' +
            '</button>' +
            '<span class="cabx-slot" aria-hidden="true"></span>' +

            '<div class="cabx-screen">' +
              '<span class="cabx-sun">' + C.icon('sunRise', '', 34) + '</span>' +
              '<p class="cabx-screen-title">' + screenTitle + '</p>' +
              '<p class="cabx-screen-sub">' + screenSub + '</p>' +
            '</div>' +

            '<button type="button" class="cabx-eat" data-eat>我吃了</button>' +

            '<div class="cabx-bays" aria-label="四个药仓">' +
              list.map(function (bay, idx) {
                return bayHtml(bay, idx, idx === firstFilled);
              }).join('') +
            '</div>' +

            '<p class="cabx-tip">点药仓放药；点复诊卡看复诊记录</p>' +
            '<button type="button" class="cabx-dev" data-go="/devices">' +
              '蓝牙药盒 · 已连接' + C.icon('chevronRight', 'cabx-dev__chev', 15) +
            '</button>' +
          '</div>' +

          '<div class="cab-links">' +
            '<button type="button" class="cab-link" data-go="/supply">疗程与余量</button>' +
            '<button type="button" class="cab-link" data-go="/scan">添加药品</button>' +
          '</div>' +
        '</div>'
      );
    },

    mount: function (root) {
      if (App.state._cabSeeded) {
        App.state._cabSeeded = false;
        App.save();
      }

      var connectBtn = root.querySelector('[data-connect]');
      if (connectBtn) {
        connectBtn.addEventListener('click', function () {
          App._connectFrom = 'cabinet';
          App.go('/connect/box');
        });
      }

      var card = root.querySelector('[data-report-card]');
      if (card) {
        card.addEventListener('click', function () {
          if (card.classList.contains('is-pulling')) return;
          card.classList.add('is-pulling');
          var front = root.querySelector('.cabx-front');
          if (front) front.classList.add('is-pulling');
          /* 复诊卡先拔出一半，再进入复诊一页 */
          setTimeout(function () { App.go('/report'); }, 340);
        });
      }

      Array.prototype.forEach.call(root.querySelectorAll('[data-bay]'), function (btn) {
        btn.addEventListener('click', function () {
          openFill(root, Number(btn.getAttribute('data-bay')));
        });
      });

      var eat = root.querySelector('[data-eat]');
      if (eat) {
        eat.addEventListener('click', function () {
          var dose = currentDose();
          if (dose) {
            App.go('/dose/' + dose.id);
          } else {
            App.toast('今天三顿都记好了');
          }
        });
      }
    }
  });
})();
