/* ============================================================
   04 拍照建档（栈页面）
   第 2 步：拍照 + 选择药品；第 3 步核对用法以 Sheet 承载
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  var BRAND_TEXT = { 'med-a': '厂家甲 · 片剂', 'med-b': '厂家乙 · 片剂' };

  /* 药盒插画：白 / 浅青盒体 + 绿色叶片与色块 */
  function boxArt() {
    return (
      '<svg class="scan-photo__art" viewBox="0 0 320 210" fill="none" aria-hidden="true">' +
        '<ellipse cx="162" cy="174" rx="92" ry="11" fill="#c4d5e5" opacity=".48"/>' +
        '<path d="M96 78l20-18h140l20 18z" fill="#eef5f4" stroke="#d9e7e5" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<rect x="96" y="78" width="160" height="86" rx="4" fill="#f8fbfb" stroke="#d9e7e5" stroke-width="1.4"/>' +
        '<path d="M256 78l20-18v84l-20 20z" fill="#e3eeec" stroke="#d9e7e5" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<rect x="112" y="96" width="72" height="20" rx="3" fill="#a7cdc8" opacity=".62"/>' +
        '<rect x="112" y="126" width="38" height="5" rx="2.5" fill="#cbdedb"/>' +
        '<rect x="156" y="126" width="22" height="5" rx="2.5" fill="#cbdedb"/>' +
        '<rect x="112" y="140" width="52" height="4" rx="2" fill="#dde9e7"/>' +
        '<rect x="196" y="96" width="30" height="30" rx="5" fill="#cfe3df" opacity=".55"/>' +
        '<path d="M214 146c0-13 9-22 20-24-1 13-8 22-20 24z" fill="#7fb0a4"/>' +
        '<path d="M214 146c5-8 11-14 20-24" stroke="#5f958a" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="M206 140c-4-8-11-12-19-12 1 9 8 13 16 13z" fill="#9ac5ba"/>' +
      '</svg>'
    );
  }

  function corners() {
    return (
      '<span class="scan-corner scan-corner--tl"></span>' +
      '<span class="scan-corner scan-corner--tr"></span>' +
      '<span class="scan-corner scan-corner--bl"></span>' +
      '<span class="scan-corner scan-corner--br"></span>'
    );
  }

  function mediaHtml(sc) {
    if (sc.photo) {
      return '<img class="scan-photo__img" alt="药盒照片预览" src="' + sc.photo + '">';
    }
    return boxArt();
  }

  function markHtml(on) {
    if (!on) return C.icon('chevronRight', 'scan-opt__chev', 20);
    return '<span class="scan-opt__badge">' + C.icon('check', '', 14) + '</span>';
  }

  function optionHtml(med, current) {
    var on = med.id === current;
    var ic = med.id === 'med-b' ? 'capsule' : 'bottle';
    var sub = BRAND_TEXT[med.id] || (med.brand + ' · ' + med.form);
    return (
      '<button type="button" class="card scan-opt' + (on ? ' is-selected' : '') +
        '" data-med="' + med.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="scan-opt__ic">' + C.icon(ic, '', 26) + '</span>' +
        '<span class="scan-opt__main">' +
          '<span class="scan-opt__name">' + med.name + '</span>' +
          '<span class="scan-opt__sub">' + sub + '</span>' +
        '</span>' +
        '<span class="scan-opt__mark" data-mark>' + markHtml(on) + '</span>' +
      '</button>'
    );
  }

  function doseLabel(med) {
    var d = App.doseText(med.perDose);
    return /^[0-9]/.test(d.main) ? d.main + ' ' + d.unit : d.main + d.unit;
  }

  function openReviewSheet() {
    var s = App.state;
    var med = App.medById(s.scan.candidate) || (s.meds && s.meds[0]);
    if (!med) {
      App.toast('暂无可加入的药品');
      return;
    }

    var confirming = false;

    App.sheet({
      title: '核对用法',
      sub: '第 3 步，共 4 步 · 演示数据',
      body:
        '<div class="scan-confirm">' +
          '<div class="scan-confirm__name">' + med.name + '</div>' +
          '<div class="scan-confirm__row"><span>用法</span><b>' + (med.usage || '每日三次，饭后口服') + '</b></div>' +
          '<div class="scan-confirm__row"><span>每次片数</span><b class="num">' + doseLabel(med) + '</b></div>' +
        '</div>',
      actions: [
        { label: '返回修改', kind: 'ghost' },
        {
          label: '确认并加入药匣',
          kind: 'primary',
          onClick: function () {
            if (confirming) return;
            confirming = true;
            var target = App.medById(App.state.scan.candidate) || med;
            if (target) target.active = true;
            App.state.scan.step = 4;
            App.save();
            App.go('/home');
            App.toast(target.name + ' 已加入药匣');
          }
        }
      ]
    });
  }

  App.registerPage('scan', {
    title: '拍照建档',

    render: function () {
      var s = App.state;
      if (!s.scan) s.scan = { step: 2, candidate: 'med-a', photo: '' };

      var step = Math.min(4, Math.max(1, Number(s.scan.step) || 2));
      /* 已完成的建档（step=4）再次进入时回到第 2 步 */
      if (step >= 4) step = 2;
      var meds = (s.meds || []).slice(0, 2);
      var current = s.scan.candidate || 'med-a';
      if (!App.medById(current) && meds[0]) current = meds[0].id;

      var bars = '';
      for (var i = 1; i <= 4; i++) {
        bars += '<span class="scan-steps__bar' + (i <= step ? ' is-on' : '') + '"></span>';
      }

      return (
        C.topbar({ title: '拍照建档' }) +
        '<div class="page__body scan-body">' +
          '<div class="scan-steps">' +
            '<p class="scan-steps__text">第 <b class="scan-steps__num num">' + step + '</b> 步，共 4 步</p>' +
            '<div class="scan-steps__bars" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + step + '">' +
              bars +
            '</div>' +
          '</div>' +

          '<section class="card scan-photo-card">' +
            '<div class="scan-photo" data-photo>' +
              '<div class="scan-photo__media" data-media>' + mediaHtml(s.scan) + '</div>' +
              corners() +
            '</div>' +
            '<button type="button" class="scan-retake" data-retake>' +
              '<span class="scan-retake__label">重新拍照</span>' +
              C.icon('camera', 'scan-retake__ic', 24) +
            '</button>' +
            '<input class="scan-file" type="file" accept="image/*" capture="environment" data-file tabindex="-1" aria-hidden="true">' +
          '</section>' +

          '<h2 class="scan-question">药盒上写的是哪一种？</h2>' +
          '<div class="scan-opts" role="radiogroup" aria-label="选择药品">' +
            meds.map(function (m) { return optionHtml(m, current); }).join('') +
          '</div>' +
        '</div>' +

        '<div class="page__footer scan-footer">' +
          '<button type="button" class="btn btn--primary scan-next" data-next>下一步</button>' +
          '<button type="button" class="scan-voice" data-voice>' +
            '找不到，用语音输入' + C.icon('mic', 'scan-voice__ic', 18) +
          '</button>' +
        '</div>'
      );
    },

    mount: function (root) {
      var s = App.state;
      if (!s.scan) s.scan = { step: 2, candidate: 'med-a', photo: '' };

      var photo = root.querySelector('[data-photo]');
      var media = root.querySelector('[data-media]');
      var retake = root.querySelector('[data-retake]');
      var fileInput = root.querySelector('[data-file]');
      var flashTimer = null;
      var lastSim = 0;
      var changeSeq = 0;

      function flash() {
        if (!photo) return;
        if (flashTimer) clearTimeout(flashTimer);
        photo.classList.remove('is-flash');
        void photo.offsetWidth;
        photo.classList.add('is-flash');
        flashTimer = setTimeout(function () {
          photo.classList.remove('is-flash');
          flashTimer = null;
        }, 620);
      }

      function simulate() {
        var now = Date.now();
        if (now - lastSim < 700) return;
        lastSim = now;
        flash();
        App.toast('已重新拍摄（演示）');
      }

      function showPhoto(url) {
        if (!media) return;
        media.innerHTML = '<img class="scan-photo__img" alt="药盒照片预览" src="' + url + '">';
      }

      if (retake && fileInput) {
        retake.addEventListener('click', function () {
          var seq = changeSeq;
          fileInput.value = '';
          fileInput.click();
          /* 用户取消选择：回到页面后仍无文件，补一次模拟拍摄 */
          window.addEventListener('focus', function onFocus() {
            setTimeout(function () {
              if (changeSeq === seq && (!fileInput.files || !fileInput.files.length)) simulate();
            }, 500);
          }, { once: true });
        });

        fileInput.addEventListener('change', function () {
          var file = fileInput.files && fileInput.files[0];
          if (!file) {
            simulate();
            return;
          }
          if (!/^image\//.test(file.type)) {
            App.toast('请选择图片文件');
            return;
          }
          changeSeq++;
          var reader = new FileReader();
          reader.onload = function () {
            var url = String(reader.result || '');
            if (!url) {
              simulate();
              return;
            }
            App.state.scan.photo = url;
            App.save();
            showPhoto(url);
            flash();
            App.toast('已重新拍摄（演示）');
          };
          reader.onerror = function () { simulate(); };
          reader.readAsDataURL(file);
        });

        fileInput.addEventListener('cancel', simulate);
      }

      var opts = root.querySelectorAll('[data-med]');
      Array.prototype.forEach.call(opts, function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-med');
          if (App.state.scan.candidate === id) return;
          App.state.scan.candidate = id;
          App.save();
          Array.prototype.forEach.call(opts, function (o) {
            var on = o.getAttribute('data-med') === id;
            o.classList.toggle('is-selected', on);
            o.setAttribute('aria-pressed', on ? 'true' : 'false');
            var mark = o.querySelector('[data-mark]');
            if (mark) mark.innerHTML = markHtml(on);
          });
        });
      });

      var next = root.querySelector('[data-next]');
      if (next) next.addEventListener('click', openReviewSheet);

      var voice = root.querySelector('[data-voice]');
      if (voice) {
        voice.addEventListener('click', function () {
          App.toast('语音输入为演示功能');
        });
      }
    }
  });
})();
