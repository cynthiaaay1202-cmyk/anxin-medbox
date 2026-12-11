/* ============================================================
   07 复诊一页
   ============================================================ */

(function () {
  'use strict';

  var C = window.Components;

  /** 已记录 / 未记录：以 state.report 为基数，叠加今天新确认的顿数 */
  function reportStats() {
    var s = App.state;
    var base = s.report || { taken: 0, missed: 0 };
    var takenToday = (s.doses || []).filter(function (d) {
      return d.status === 'taken';
    }).length;
    var extra = Math.max(0, takenToday - 1);
    return {
      taken: (base.taken || 0) + extra,
      missed: Math.max(0, (base.missed || 0) - extra)
    };
  }

  function medNames() {
    var names = App.activeMeds().map(function (m) { return m.name; });
    return names.length ? names.join('、') : '暂无在用药';
  }

  function supplyText() {
    return App.activeMeds().length
      ? '最先用完的药还剩 ' + App.daysLeft() + ' 天'
      : '暂无在用药';
  }

  function summaryData() {
    var st = reportStats();
    return [
      { label: '当前用药', value: medNames() },
      { label: '用药记录', value: '已记录 ' + st.taken + ' 顿 · 未记录 ' + st.missed + ' 顿' },
      { label: '余量与续方', value: supplyText() },
      { label: '血压记录', value: '暂无设备记录' }
    ];
  }

  function summaryText() {
    var lines = summaryData().map(function (r) {
      return r.label + '：' + r.value;
    });
    return '安心药匣 · 复诊小结（近 30 天 · 演示数据）\n' + lines.join('\n');
  }

  function row(iconName, title, subHtml) {
    return (
      '<div class="report-row">' +
        '<span class="report-row__bubble">' + C.icon(iconName, '', 30) + '</span>' +
        '<div class="report-row__main">' +
          '<h3 class="report-row__title">' + title + '</h3>' +
          '<div class="report-row__sub">' + subHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function openSummarySheet() {
    var rows = summaryData().map(function (r) {
      return (
        '<div class="report-sheet__row">' +
          '<span class="report-sheet__label">' + r.label + '</span>' +
          '<span class="report-sheet__value">' + r.value + '</span>' +
        '</div>'
      );
    }).join('');

    App.sheet({
      title: '复诊小结',
      sub: '近 30 天 · 演示数据',
      body:
        '<div class="report-sheet__list">' + rows + '</div>' +
        '<p class="report-sheet__note">小结按最近 30 天的记录自动汇总，仅用于演示，不代表真实医疗记录。</p>',
      actions: [{ label: '知道了', kind: 'ghost' }]
    });
  }

  function openExportSheet() {
    App.sheet({
      title: '导出给医生',
      sub: '近 30 天 · 演示数据',
      body:
        '<div class="report-sheet__list">' +
          summaryData().map(function (r) {
            return (
              '<div class="report-sheet__row">' +
                '<span class="report-sheet__label">' + r.label + '</span>' +
                '<span class="report-sheet__value">' + r.value + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
        '<p class="report-sheet__note">演示版本不会生成真实文件，仅展示导出流程。</p>',
      actions: [
        {
          label: '复制文本',
          kind: 'primary',
          onClick: function () {
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(summaryText()).catch(function () {});
              }
            } catch (e) {
              /* 不支持时静默 */
            }
            App.toast('已准备导出（演示）');
          }
        },
        {
          label: '下载图片',
          kind: 'ghost',
          onClick: function () { App.toast('已准备导出（演示）'); }
        },
        {
          label: '分享给医生',
          kind: 'ghost',
          onClick: function () { App.toast('已准备导出（演示）'); }
        }
      ]
    });
  }

  function writeCard(btn) {
    if (App.state.devices.card !== 'connected') {
      App.confirm({
        title: '复诊身份卡还没有连接',
        text: '连接后可以把用药小结写入身份卡，复诊时带给医生看。',
        okText: '去连接',
        cancelText: '稍后',
        onOk: function () { App.go('/devices'); }
      });
      return;
    }
    if (btn.disabled) return;

    var original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '正在写入…';

    setTimeout(function () {
      btn.disabled = false;
      btn.innerHTML = original;
      App.toast('已写入身份牌（演示）');
    }, 1200);
  }

  App.registerPage('report', {
    title: '复诊一页',
    tab: 'report',

    render: function () {
      var st = reportStats();

      var recordSub =
        '<span class="report-row__stat">' + C.icon('clipboard', '', 15) +
          '已记录 <b class="num">' + st.taken + '</b> <span class="report-row__unit">顿</span>' +
        '</span>' +
        '<span class="report-row__stat">' + C.icon('xCircle', '', 15) +
          '未记录 <b class="num">' + st.missed + '</b> <span class="report-row__unit">顿</span>' +
        '</span>';

      var supplySub = App.activeMeds().length
        ? '最先用完的药还剩 <b class="num">' + App.daysLeft() + '</b> 天'
        : '暂无在用药';

      return (
        '<div class="page__body report-body">' +
          '<header class="report-head">' +
            '<h1 class="report-head__title">复诊一页</h1>' +
            '<p class="report-head__sub">近 30 天 · 演示数据</p>' +
          '</header>' +

          '<section class="card report-card" aria-label="复诊小结">' +
            '<button type="button" class="report-card__head" data-report="summary">' +
              '<span class="report-card__title">复诊小结</span>' +
              '<span class="report-card__arrow">' + C.icon('arrowRight', '', 24) + '</span>' +
            '</button>' +
            '<div class="report-rows">' +
              row('capsule', '当前用药', medNames()) +
              row('clipboard', '用药记录', recordSub) +
              row('cabinet', '余量与续方', supplySub) +
              row('bpMonitor', '血压记录', '<span class="report-row__muted">暂无设备记录</span>') +
            '</div>' +
          '</section>' +
        '</div>' +

        '<div class="page__footer report-footer">' +
          '<button type="button" class="btn btn--primary btn--block" data-report="write">' +
            '<span class="btn__ic">' + C.icon('idCard', '', 22) + '</span>写入身份牌' +
          '</button>' +
          '<button type="button" class="btn btn--ghost btn--block" data-report="export">' +
            '<span class="btn__ic">' + C.icon('export', '', 22) + '</span>导出给医生' +
          '</button>' +
        '</div>'
      );
    },

    mount: function (root) {
      root.querySelector('[data-report="summary"]').addEventListener('click', openSummarySheet);

      var writeBtn = root.querySelector('[data-report="write"]');
      writeBtn.addEventListener('click', function () { writeCard(writeBtn); });

      root.querySelector('[data-report="export"]').addEventListener('click', openExportSheet);
    }
  });
})();
