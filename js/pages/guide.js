/* ============================================================
   19 新手引导（添加早 / 中 / 晚三顿用药）
   新账号进入时药匣为空，按三步各加一种药，完成后生成今日时间线
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var PERIODS = [
    {
      id: 'morning',
      label: '早起后',
      title: '早上起床后，<br>先吃哪一种药？',
      icon: 'sunRise',
      times: ['07:00', '07:30', '08:00'],
      defTime: '07:30',
      tone: 'blue',
      presets: ['降压药', '降糖药', '钙片']
    },
    {
      id: 'noon',
      label: '午饭后',
      title: '午饭后，<br>吃哪一种药？',
      icon: 'utensils',
      times: ['12:00', '12:30', '13:00'],
      defTime: '12:30',
      tone: 'teal',
      presets: ['降压药', '降糖药', '维生素']
    },
    {
      id: 'night',
      label: '睡前',
      title: '睡觉前，<br>吃哪一种药？',
      icon: 'moon',
      times: ['20:30', '21:00', '21:30'],
      defTime: '21:00',
      tone: 'blue',
      presets: ['他汀', '钙片', '阿司匹林']
    }
  ];

  var PER_DOSE = [
    { label: '半片', value: 0.5 },
    { label: '1 片', value: 1 },
    { label: '2 片', value: 2 }
  ];

  /* ---------------- 拍照识别（演示） ---------------- */

  var RECOGNIZED = { morning: '降压药', noon: '降糖药', night: '钙片' };

  var KEYWORDS = [
    { k: '降压', v: '降压药' },
    { k: '降糖', v: '降糖药' },
    { k: '血糖', v: '降糖药' },
    { k: '钙', v: '钙片' },
    { k: '他汀', v: '他汀' },
    { k: '阿司匹林', v: '阿司匹林' },
    { k: '维生素', v: '维生素' }
  ];

  function guessName(fileName, period) {
    var n = String(fileName || '');
    for (var i = 0; i < KEYWORDS.length; i++) {
      if (n.indexOf(KEYWORDS[i].k) >= 0) return KEYWORDS[i].v;
    }
    return RECOGNIZED[period.id] || period.presets[0];
  }

  /* ---------------- 数据 ---------------- */

  function findDose(id) {
    var list = App.state.doses || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function readStep(period) {
    var dose = findDose(period.id);
    var med = dose && (dose.medIds || []).length ? App.medById(dose.medIds[0]) : null;
    return {
      dose: dose,
      med: med,
      name: med ? med.name : '',
      perDose: med ? med.perDose : 1,
      time: dose ? dose.time : period.defTime
    };
  }

  function sortDoses() {
    var order = {};
    PERIODS.forEach(function (p, i) { order[p.id] = i; });
    App.state.doses.sort(function (a, b) {
      var ia = order[a.id] === undefined ? 9 : order[a.id];
      var ib = order[b.id] === undefined ? 9 : order[b.id];
      return ia - ib;
    });
  }

  /** 1 片 / 半片：中文数字不空格 */
  function doseLabel(perDose) {
    var d = App.doseText(perDose);
    return /^[0-9]/.test(d.main) ? d.main + ' ' + d.unit : d.main + d.unit;
  }

  /** 每加一种药，同时建好这一顿的用药记录 */
  function saveStep(period, name, perDose, time) {
    var medId = 'med-g-' + period.id;
    var med = App.medById(medId);
    var text = doseLabel(perDose);

    if (!med) {
      med = {
        id: medId,
        name: name,
        generic: '手动添加',
        brand: '本机添加',
        form: '片剂',
        spec: '演示规格 · 片剂',
        appearance: '圆形片剂',
        perDose: perDose,
        unit: '片',
        stock: 30,
        daysLeft: 30,
        source: '手动添加',
        usage: '每日一次，' + period.label + '口服',
        usageDetail: period.label + ' ' + text,
        active: true,
        tone: period.tone,
        color: '#2b5cbb'
      };
      App.state.meds.push(med);
    } else {
      med.name = name;
      med.perDose = perDose;
      med.usageDetail = period.label + ' ' + text;
      if (med.stock === null || med.stock === undefined) med.stock = 30;
      if (med.daysLeft === null || med.daysLeft === undefined) med.daysLeft = 30;
    }

    var dose = findDose(period.id);
    if (!dose) {
      dose = {
        id: period.id,
        label: period.label,
        time: time,
        icon: period.id === 'night' ? 'moon' : 'sun',
        status: 'pending',
        medIds: [medId]
      };
      App.state.doses.push(dose);
    } else {
      dose.time = time;
      dose.medIds = [medId];
      if (dose.status !== 'taken' && dose.status !== 'missed') dose.status = 'pending';
    }

    sortDoses();
    App.save();
  }

  /* ---------------- 片段 ---------------- */

  function progressHtml(step) {
    var bars = '';
    for (var i = 1; i <= PERIODS.length; i++) {
      bars += '<span class="guide-bars__bar' + (i <= step ? ' is-on' : '') + '"></span>';
    }
    return (
      '<div class="guide-progress" role="progressbar" aria-valuemin="1" aria-valuemax="' + PERIODS.length +
        '" aria-valuenow="' + step + '">' +
        '<p class="guide-progress__text">第 <b class="num">' + step + '</b> 步，共 ' + PERIODS.length + ' 步</p>' +
        '<div class="guide-bars">' + bars + '</div>' +
      '</div>'
    );
  }

  function chipHtml(label, attr, active) {
    return (
      '<button type="button" class="guide-chip' + (active ? ' is-active' : '') + '"' +
        ' ' + attr + ' aria-pressed="' + (active ? 'true' : 'false') + '">' + label + '</button>'
    );
  }

  function stepHtml(step, data, period) {
    var nameChips = period.presets.map(function (name) {
      return chipHtml(name, 'data-preset="' + name + '"', data.name === name);
    }).join('');

    var doseChips = PER_DOSE.map(function (opt) {
      return chipHtml(opt.label, 'data-pdose="' + opt.value + '"', Number(data.perDose) === opt.value);
    }).join('');

    var timeChips = period.times.map(function (t) {
      return chipHtml(t, 'data-time="' + t + '"', data.time === t);
    }).join('');

    return (
      C.topbar({ title: '新手引导' }) +
      '<div class="page__body guide-body">' +
        progressHtml(step) +
        '<h1 class="guide-q">' + period.title + '</h1>' +
        '<p class="guide-hint">一次只加一种，跟着提示做就好。演示用药，实际以药盒和医生说明为准。</p>' +

        '<section class="guide-block guide-scan">' +
          '<h2 class="guide-label">拍照识别药盒</h2>' +
          '<label class="guide-scan__box" data-scan-box>' +
            '<input type="file" accept="image/*" capture="environment" data-photo hidden>' +
            '<span class="guide-scan__ic">' + C.icon('camera', '', 24) + '</span>' +
            '<span class="guide-scan__main">' +
              '<span class="guide-scan__title">拍药盒正面，自动填好药名</span>' +
              '<span class="guide-scan__sub">演示识别 · 照片只用于本次识别，不保存</span>' +
            '</span>' +
          '</label>' +
          '<div class="guide-scan__result" data-scan-result hidden></div>' +
        '</section>' +

        '<section class="guide-block">' +
          '<h2 class="guide-label">药名</h2>' +
          '<div class="guide-chips">' + nameChips + '</div>' +
          '<input class="guide-input" type="text" maxlength="16" data-name' +
            ' value="' + data.name.replace(/"/g, '&quot;') + '" placeholder="也可以自己填药名" aria-label="药名">' +
        '</section>' +

        '<section class="guide-block">' +
          '<h2 class="guide-label">每次吃几片</h2>' +
          '<div class="guide-seg">' + doseChips + '</div>' +
        '</section>' +

        '<section class="guide-block">' +
          '<h2 class="guide-label">几点提醒</h2>' +
          '<div class="guide-chips">' + timeChips + '</div>' +
        '</section>' +
      '</div>' +

      '<div class="page__footer guide-foot">' +
        '<button type="button" class="btn btn--primary btn--block guide-next" data-next' +
          (data.name ? '' : ' disabled') + '>下一步</button>' +
        '<button type="button" class="btn btn--ghost btn--block" data-skip>这顿先跳过</button>' +
      '</div>'
    );
  }

  function doneHtml() {
    var added = 0;
    var rows = PERIODS.map(function (period) {
      var data = readStep(period);
      if (data.med) {
        added += 1;
        return (
          '<div class="guide-sum__row">' +
            '<span class="guide-sum__ic">' + C.icon(period.icon, '', 24) + '</span>' +
            '<div class="guide-sum__main">' +
              '<span class="guide-sum__label">' + period.label + ' · <span class="num">' + data.time + '</span></span>' +
              '<span class="guide-sum__name">' + data.med.name + '　' + doseLabel(data.med.perDose) + '</span>' +
            '</div>' +
            '<span class="guide-sum__ok">' + C.icon('checkCircle', '', 22) + '</span>' +
          '</div>'
        );
      }
      return (
        '<div class="guide-sum__row is-empty">' +
          '<span class="guide-sum__ic">' + C.icon(period.icon, '', 24) + '</span>' +
          '<div class="guide-sum__main">' +
            '<span class="guide-sum__label">' + period.label + '</span>' +
            '<span class="guide-sum__name">这顿先跳过，之后可以再添加</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      C.topbar({ title: '新手引导', back: false }) +
      '<div class="page__body guide-body guide-body--done">' +
        '<div class="guide-done__mark">' + C.icon(added ? 'checkCircle' : 'cabinet', '', 46) + '</div>' +
        '<h1 class="guide-done__title">' + (added ? '今天的药已经排好了' : '还没有添加用药') + '</h1>' +
        '<p class="guide-done__sub">' + (added
          ? '已经有 ' + added + ' 顿；到点会提醒你，吃完点一下「我吃了」。'
          : '跟着引导加一种药，就能看到今天的用药安排。') + '</p>' +
        '<section class="card guide-sum">' + rows + '</section>' +
      '</div>' +
      '<div class="page__footer guide-foot">' +
        (added
          ? '<button type="button" class="btn btn--primary btn--block" data-start>开始用</button>' +
            '<button type="button" class="btn btn--ghost btn--block" data-again>再改一遍</button>'
          : '<button type="button" class="btn btn--primary btn--block" data-again>开始添加</button>' +
            '<button type="button" class="btn btn--ghost btn--block" data-home>先回家看看</button>') +
      '</div>'
    );
  }

  /* ---------------- 页面 ---------------- */

  App.registerPage('guide', {
    title: '新手引导',

    render: function (params) {
      var seg = params && params[0];
      if (seg === 'done') return doneHtml();

      var step = Number(seg);
      if (!(step >= 1 && step <= PERIODS.length)) step = 1;
      var period = PERIODS[step - 1];
      return stepHtml(step, readStep(period), period);
    },

    mount: function (root, params) {
      var seg = params && params[0];
      var done = seg === 'done';
      var step = Number(seg);
      if (!done && !(step >= 1 && step <= PERIODS.length)) step = 1;

      /* 顶部返回：不要退出站点，按引导步骤回退 */
      var back = root.querySelector('[data-back]');
      if (back) {
        back.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (!done && step > 1) {
            App.go('/guide/' + (step - 1));
          } else {
            App.go('/home');
          }
        });
      }

      if (done) {
        var start = root.querySelector('[data-start]');
        if (start) {
          start.addEventListener('click', function () {
            App.go('/home');
          });
        }
        var again = root.querySelector('[data-again]');
        if (again) again.addEventListener('click', function () { App.go('/guide/1'); });

        var home = root.querySelector('[data-home]');
        if (home) home.addEventListener('click', function () { App.go('/home'); });
        return;
      }

      var period = PERIODS[step - 1];
      var data = readStep(period);
      var input = root.querySelector('[data-name]');
      var next = root.querySelector('[data-next]');
      var perDose = Number(data.perDose) || 1;
      var time = data.time || period.defTime;

      function syncNext() {
        if (!next) return;
        var ok = !!input.value.trim();
        next.disabled = !ok;
        next.classList.toggle('is-disabled', !ok);
      }

      input.addEventListener('input', function () {
        var value = input.value.trim();
        Array.prototype.forEach.call(root.querySelectorAll('[data-preset]'), function (chip) {
          var on = chip.getAttribute('data-preset') === value;
          chip.classList.toggle('is-active', on);
          chip.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        syncNext();
      });

      Array.prototype.forEach.call(root.querySelectorAll('[data-preset]'), function (chip) {
        chip.addEventListener('click', function () {
          input.value = chip.getAttribute('data-preset');
          Array.prototype.forEach.call(root.querySelectorAll('[data-preset]'), function (other) {
            var on = other === chip;
            other.classList.toggle('is-active', on);
            other.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          syncNext();
        });
      });

      Array.prototype.forEach.call(root.querySelectorAll('[data-pdose]'), function (chip) {
        chip.addEventListener('click', function () {
          perDose = Number(chip.getAttribute('data-pdose')) || 1;
          Array.prototype.forEach.call(root.querySelectorAll('[data-pdose]'), function (other) {
            var on = other === chip;
            other.classList.toggle('is-active', on);
            other.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });

      Array.prototype.forEach.call(root.querySelectorAll('[data-time]'), function (chip) {
        chip.addEventListener('click', function () {
          time = chip.getAttribute('data-time');
          Array.prototype.forEach.call(root.querySelectorAll('[data-time]'), function (other) {
            var on = other === chip;
            other.classList.toggle('is-active', on);
            other.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });

      /* 拍照识别药盒（演示） */
      var photo = root.querySelector('[data-photo]');
      var scanBox = root.querySelector('[data-scan-box]');
      var scanResult = root.querySelector('[data-scan-result]');
      var scanTimer = null;

      function scanPreview(url) {
        scanBox.hidden = true;
        scanResult.hidden = false;
        scanResult.innerHTML =
          '<div class="guide-scan__preview">' +
            '<img class="guide-scan__thumb" src="' + url + '" alt="药盒照片预览" onerror="this.style.display=&quot;none&quot;">' +
            '<div class="guide-scan__main">' +
              '<span class="guide-scan__status"><i class="guide-scan__pulse"></i>正在识别药盒…</span>' +
              '<span class="guide-scan__sub">马上就好</span>' +
            '</div>' +
          '</div>';
      }

      function scanDone(fileName, url) {
        if (!document.body.contains(root)) return;
        var name = guessName(fileName, period);
        scanResult.innerHTML =
          '<div class="guide-scan__preview">' +
            '<img class="guide-scan__thumb" src="' + url + '" alt="药盒照片预览" onerror="this.style.display=&quot;none&quot;">' +
            '<div class="guide-scan__main">' +
              '<span class="guide-scan__ok">' + C.icon('checkCircle', 'guide-scan__okic', 16) +
                '识别到：' + name + '（演示）</span>' +
              '<span class="guide-scan__sub">请核对药盒上的药名，不对可以直接改</span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="guide-scan__again" data-rescan>重新拍照</button>';

        input.value = name;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        App.toast('已识别：' + name + '，请核对');
      }

      if (photo) {
        photo.addEventListener('change', function () {
          var file = photo.files && photo.files[0];
          if (!file) return;
          var url = window.URL.createObjectURL(file);
          scanPreview(url);
          if (scanTimer) clearTimeout(scanTimer);
          scanTimer = setTimeout(function () { scanDone(file.name || '', url); }, 1200);
        });
      }

      if (scanResult) {
        scanResult.addEventListener('click', function (e) {
          if (e.target.closest && e.target.closest('[data-rescan]')) photo.click();
        });
      }

      next.addEventListener('click', function () {
        if (next.disabled) return;
        var name = input.value.trim();
        if (!name) {
          App.toast('先填一个药名');
          return;
        }
        saveStep(period, name, perDose, time);
        if (step < PERIODS.length) {
          App.go('/guide/' + (step + 1));
        } else {
          App.go('/guide/done');
        }
      });

      var skip = root.querySelector('[data-skip]');
      if (skip) {
        skip.addEventListener('click', function () {
          App.go(step < PERIODS.length ? '/guide/' + (step + 1) : '/guide/done');
        });
      }

      syncNext();
    }
  });
})();
