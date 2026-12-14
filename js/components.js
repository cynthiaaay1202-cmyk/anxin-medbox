/* ============================================================
   安心药匣 · 公共组件与图标库
   可用图标见下方 Icons 对象；新增图标请保持 24×24、1.6px 线性风格
   ============================================================ */

(function (global) {
  'use strict';

  var Icons = {
    logo:
      '<path d="M6.2 8V6.6A1.6 1.6 0 0 1 7.8 5h8.4a1.6 1.6 0 0 1 1.6 1.6V8"/>' +
      '<rect x="3" y="8" width="18" height="11.6" rx="3"/>' +
      '<path d="M9.4 19.6v-2.8a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1v2.8"/>' +
      '<path d="M14.4 12.6l1.9 1.9 3.1-3.2"/>',

    home:
      '<path d="M4 10.6 12 4l8 6.6V19a1.6 1.6 0 0 1-1.6 1.6h-3.9v-5.4H9.5v5.4H5.6A1.6 1.6 0 0 1 4 19z"/>',

    cabinet:
      '<rect x="3" y="7.2" width="18" height="12.8" rx="3.2"/>' +
      '<path d="M8.4 7.2V5.6A1.6 1.6 0 0 1 10 4h4a1.6 1.6 0 0 1 1.6 1.6v1.6"/>' +
      '<path d="M12 11v5M9.5 13.5h5"/>',

    clipboard:
      '<rect x="4.6" y="4.6" width="14.8" height="16" rx="2.6"/>' +
      '<path d="M9 4.6V3.4h6v1.2"/>' +
      '<path d="M9 12.3l2 2 4-4.2"/>',

    user:
      '<circle cx="12" cy="8.2" r="3.6"/>' +
      '<path d="M5.2 20.2c0-3.6 3-5.6 6.8-5.6s6.8 2 6.8 5.6"/>',

    users:
      '<circle cx="9" cy="8.6" r="3.1"/>' +
      '<path d="M3.2 19.4c0-3 2.5-4.7 5.8-4.7s5.8 1.7 5.8 4.7"/>' +
      '<path d="M15.6 5.8a3.1 3.1 0 0 1 0 6"/>' +
      '<path d="M17 14.9c2.3.4 3.8 2 3.8 4.5"/>',

    sunRise:
      '<path d="M7.8 13.4a4.2 4.2 0 0 1 8.4 0"/>' +
      '<path d="M12 3.6v2.2M5.4 6.3l1.5 1.5M18.6 6.3l-1.5 1.5M3.4 13.4h2.2M18.4 13.4h2.2"/>' +
      '<path d="M3.4 17.2c1.7 0 1.7-1.2 3.4-1.2s1.7 1.2 3.4 1.2 1.7-1.2 3.4-1.2 1.7 1.2 3.4 1.2 1.7-1.2 3.4-1.2"/>' +
      '<path d="M3.4 20.4c1.7 0 1.7-1.2 3.4-1.2s1.7 1.2 3.4 1.2 1.7-1.2 3.4-1.2 1.7 1.2 3.4 1.2 1.7-1.2 3.4-1.2"/>',

    moon:
      '<path d="M20 14.6A8.2 8.2 0 1 1 10 4.2a6.6 6.6 0 0 0 10 10.4z"/>' +
      '<path d="M17.6 6.4l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/>' +
      '<path d="M6.4 5.6l.4 1 .9.4-.9.4-.4 1-.4-1-.9-.4.9-.4z"/>',

    clock:
      '<circle cx="12" cy="12" r="8.4"/>' +
      '<path d="M12 7.8v4.6l3 1.8"/>',

    check:
      '<path d="M5 12.6l4.6 4.6L19 7.2"/>',

    checkCircle:
      '<circle cx="12" cy="12" r="8.6"/>' +
      '<path d="M8.2 12.2l2.6 2.6 5-5.2"/>',

    pill:
      '<path d="M14.4 3.7a4.6 4.6 0 0 1 6.5 6.5l-8 8a4.6 4.6 0 0 1-6.5-6.5z"/>' +
      '<path d="M9.4 8.7l6 6"/>',

    tablet:
      '<circle cx="12" cy="12" r="7.6"/>' +
      '<path d="M7.4 12h9.2"/>',

    capsule:
      '<rect x="2.6" y="8.6" width="18.8" height="6.8" rx="3.4" transform="rotate(-35 12 12)"/>' +
      '<path d="M9.4 7.3l1.2 9.6"/>',

    blister:
      '<rect x="4" y="2.8" width="16" height="18.4" rx="3"/>' +
      '<circle cx="9" cy="7.4" r="2"/><circle cx="15" cy="7.4" r="2"/>' +
      '<circle cx="9" cy="12.6" r="2"/><circle cx="15" cy="12.6" r="2"/>' +
      '<circle cx="9" cy="17.8" r="2"/><circle cx="15" cy="17.8" r="2"/>',

    camera:
      '<rect x="3" y="7" width="18" height="13" rx="3.2"/>' +
      '<path d="M8.4 7l1.4-2.4h4.4L15.6 7"/>' +
      '<circle cx="12" cy="13.4" r="3.8"/>',

    bell:
      '<path d="M6.2 16.4V11a5.8 5.8 0 0 1 11.6 0v5.4l1.6 2.4H4.6z"/>' +
      '<path d="M10 21h4"/>',

    utensils:
      '<path d="M7 3.4v17.2"/>' +
      '<path d="M4.4 3.4v4.8a2.6 2.6 0 0 0 5.2 0V3.4"/>' +
      '<path d="M15.8 20.6V3.4c2.6 1.5 3.8 4.1 3.8 7.1s-1.2 4.7-3.8 5.3"/>',

    plus: '<path d="M12 5v14M5 12h14"/>',

    pencil:
      '<path d="M4 20l1.1-4.6L16.4 4.1a2.1 2.1 0 0 1 3 3L8.1 18.4z"/>' +
      '<path d="M14.4 6.1l3 3"/>',

    xCircle:
      '<circle cx="12" cy="12" r="8.6"/>' +
      '<path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',

    x: '<path d="M6 6l12 12M18 6L6 18"/>',

    logout:
      '<path d="M13.6 4.2H7.4A2.4 2.4 0 0 0 5 6.6v10.8a2.4 2.4 0 0 0 2.4 2.4h6.2"/>' +
      '<path d="M10.4 12h9.2"/>' +
      '<path d="m16.6 8.8 3.4 3.2-3.4 3.2"/>',

    switchAccount:
      '<path d="M4 8.4h12.6"/>' +
      '<path d="m13.8 5.4 3 3-3 3"/>' +
      '<path d="M20 15.6H7.4"/>' +
      '<path d="m10.2 12.6-3 3 3 3"/>',

    calendar:
      '<rect x="3.4" y="5.2" width="17.2" height="15.2" rx="3"/>' +
      '<path d="M8 3.2v4M16 3.2v4M3.4 10h17.2"/>',

    calendarCheck:
      '<rect x="3.4" y="5.2" width="17.2" height="15.2" rx="3"/>' +
      '<path d="M8 3.2v4M16 3.2v4M3.4 10h17.2"/>' +
      '<path d="M8.4 14.8l2.2 2.2 4.2-4.4"/>',

    bottle:
      '<path d="M9.2 3h5.6v2.6H9.2z"/>' +
      '<path d="M7.6 5.6h8.8v13.6a1.8 1.8 0 0 1-1.8 1.8H9.4a1.8 1.8 0 0 1-1.8-1.8z"/>' +
      '<path d="M9.8 10.4h4.4M9.8 13.6h4.4"/>',

    shieldCheck:
      '<path d="M12 3l7.2 2.9v5.6c0 4.3-2.9 7.6-7.2 9.5-4.3-1.9-7.2-5.2-7.2-9.5V5.9z"/>' +
      '<path d="M8.9 11.9l2.1 2.1 4.2-4.3"/>',

    shield:
      '<path d="M12 3l7.2 2.9v5.6c0 4.3-2.9 7.6-7.2 9.5-4.3-1.9-7.2-5.2-7.2-9.5V5.9z"/>',

    eye:
      '<path d="M2.6 12S6.2 6.4 12 6.4 21.4 12 21.4 12 17.8 17.6 12 17.6 2.6 12 2.6 12z"/>' +
      '<circle cx="12" cy="12" r="3.1"/>',

    heart:
      '<path d="M12 20s-7.2-4.3-7.2-9.1A4.1 4.1 0 0 1 12 8.3a4.1 4.1 0 0 1 7.2 2.6C19.2 15.7 12 20 12 20z"/>',

    deviceBox:
      '<rect x="3" y="8" width="18" height="12.4" rx="3"/>' +
      '<path d="M8.4 8V6.4A1.6 1.6 0 0 1 10 4.8h4a1.6 1.6 0 0 1 1.6 1.6V8"/>' +
      '<path d="M12 12v4.4M9.8 14.2h4.4"/>',

    bpMonitor:
      '<rect x="6.4" y="3.4" width="11.2" height="9.2" rx="2.2"/>' +
      '<path d="M9.6 7.4h4.8"/>' +
      '<path d="M9 12.6v2.8a3.6 3.6 0 0 0 7.2 0v-1"/>' +
      '<path d="M6.4 17.6v2.6M17.6 17.6v2.6"/>',

    idCard:
      '<rect x="3" y="5" width="18" height="14" rx="3"/>' +
      '<circle cx="8.4" cy="10.6" r="2"/>' +
      '<path d="M5.4 16c.5-1.7 1.6-2.5 3-2.5s2.5.8 3 2.5"/>' +
      '<path d="M14 9.8h4M14 13.4h4"/>',

    bluetooth:
      '<path d="M7 8l10 8-5 4.2V3.8L17 8 7 16"/>',

    refresh:
      '<path d="M20 12a8 8 0 1 1-2.4-5.7"/>' +
      '<path d="M20.2 4.4v4.4h-4.4"/>',

    export:
      '<path d="M14 4h5.2A1.8 1.8 0 0 1 21 5.8V11"/>' +
      '<path d="M20.6 3.6l-8.2 8.2"/>' +
      '<path d="M18.4 13.6v5a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2V7.4a2 2 0 0 1 2-2h5"/>',

    phone:
      '<path d="M6.4 3.4h3.2l1.5 4-2.1 1.5a12.4 12.4 0 0 0 6.1 6.1l1.5-2.1 4 1.5v3.2a2.2 2.2 0 0 1-2.4 2.2A17.6 17.6 0 0 1 4.2 5.8 2.2 2.2 0 0 1 6.4 3.4z"/>',

    mic:
      '<rect x="9.2" y="3" width="5.6" height="11" rx="2.8"/>' +
      '<path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0"/>' +
      '<path d="M12 17.6v3.2"/>',

    alert:
      '<circle cx="12" cy="12" r="8.6"/>' +
      '<path d="M12 7.8v5.2"/>' +
      '<circle cx="12" cy="16.4" r="0.9" fill="currentColor" stroke="none"/>',

    battery:
      '<rect x="2.6" y="8" width="17" height="8" rx="2.2"/>' +
      '<path d="M21.6 11v2"/>' +
      '<rect x="5" y="10.2" width="8.4" height="3.6" rx="1" fill="currentColor" stroke="none"/>',

    doc:
      '<path d="M6.2 3.4h7.6L18 7.6v13H6.2z"/>' +
      '<path d="M13.6 3.4v4.4H18"/>' +
      '<path d="M8.8 12h6.4M8.8 15.6h6.4"/>',

    list:
      '<path d="M8.6 6.4h11.2M8.6 12h11.2M8.6 17.6h11.2"/>' +
      '<circle cx="4.4" cy="6.4" r="1.1" fill="currentColor" stroke="none"/>' +
      '<circle cx="4.4" cy="12" r="1.1" fill="currentColor" stroke="none"/>' +
      '<circle cx="4.4" cy="17.6" r="1.1" fill="currentColor" stroke="none"/>',

    sparkles:
      '<path d="M11.6 3.6l1.5 4.3 4.3 1.5-4.3 1.5-1.5 4.3-1.5-4.3-4.3-1.5 4.3-1.5z"/>' +
      '<path d="M17.8 14.6l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',

    speaker:
      '<path d="M4 9.2v5.6h3.2l4.8 3.8V5.4L7.2 9.2z"/>' +
      '<path d="M16 8.6a5 5 0 0 1 0 6.8"/>' +
      '<path d="M18.6 6a8.4 8.4 0 0 1 0 12"/>',

    download:
      '<path d="M12 3.4v11.8M7 10.4l5 5 5-5"/>' +
      '<path d="M4 20.6h16"/>',

    lock:
      '<rect x="4.6" y="10.4" width="14.8" height="10.2" rx="2.8"/>' +
      '<path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/>',

    search:
      '<circle cx="11" cy="11" r="6.6"/>' +
      '<path d="M16 16l4.2 4.2"/>',

    chevronLeft: '<path d="M14.8 18.4L8.4 12l6.4-6.4"/>',
    chevronRight: '<path d="M9.2 5.6L15.6 12l-6.4 6.4"/>',
    chevronDown: '<path d="M5.6 9.2L12 15.6l6.4-6.4"/>',
    chevronUp: '<path d="M5.6 14.8L12 8.4l6.4 6.4"/>',
    arrowRight: '<path d="M4 12h15.4M13.4 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4.6M10.6 6l-6 6 6 6"/>'
  };

  function icon(name, cls, size) {
    var body = Icons[name] || '';
    var s = size || 24;
    return (
      '<svg class="ic ' + (cls || '') + '" width="' + s + '" height="' + s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + '</svg>'
    );
  }

  function logo(size, cls) {
    var s = size || 40;
    return (
      '<svg class="logo-ic ' + (cls || '') + '" width="' + s + '" height="' + s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + Icons.logo + '</svg>'
    );
  }

  /**
   * 顶栏
   * @param {{title:string, sub?:string, back?:boolean, right?:string, plain?:boolean}} opts
   */
  function topbar(opts) {
    opts = opts || {};
    var back = opts.back !== false;
    return (
      '<header class="topbar ' + (opts.plain ? 'topbar--plain' : '') + '">' +
        (back
          ? '<button class="topbar__back" type="button" data-back aria-label="返回">' + icon('chevronLeft', '', 26) + '</button>'
          : '') +
        '<div class="topbar__main">' +
          '<h1 class="topbar__title">' + (opts.title || '') + '</h1>' +
          (opts.sub ? '<p class="topbar__sub">' + opts.sub + '</p>' : '') +
        '</div>' +
        (opts.right ? '<div class="topbar__right">' + opts.right + '</div>' : '') +
      '</header>'
    );
  }

  var TABS = [
    { key: 'home', label: '今日', icon: 'home', href: '#/home' },
    { key: 'cabinet', label: '药匣', icon: 'cabinet', href: '#/cabinet' },
    { key: 'report', label: '复诊', icon: 'clipboard', href: '#/report' },
    { key: 'profile', label: '我的', icon: 'user', href: '#/profile' }
  ];

  function tabbar(active) {
    return (
      '<nav class="tabbar" aria-label="主导航">' +
        TABS.map(function (t) {
          var on = t.key === active;
          return (
            '<a class="tabbar__item' + (on ? ' is-active' : '') + '" href="' + t.href + '"' +
              (on ? ' aria-current="page"' : '') + '>' +
              icon(t.icon, '', 27) +
              '<span>' + t.label + '</span>' +
            '</a>'
          );
        }).join('') +
      '</nav>'
    );
  }

  function sectionTitle(title, extra) {
    return (
      '<div class="section-title"><span>' + title + '</span>' +
      (extra ? '<span class="tiny">' + extra + '</span>' : '') + '</div>'
    );
  }

  /** 泡罩包装示意（一顿确认 / 药品卡使用） */
  function blister(tone) {
    var tint = tone === 'teal' ? '#cfe3e6' : '#dfe8f7';
    var pill = '#f7fafd';
    var cap = tone === 'teal' ? '#8fb9c0' : '#9db6dd';
    var cells = '';
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 2; c++) {
        var cx = 42 + c * 40;
        var cy = 34 + r * 34;
        cells +=
          '<ellipse cx="' + cx + '" cy="' + cy + '" rx="15" ry="12" fill="' + pill + '" stroke="' + tint + '" stroke-width="1.2"/>' +
          '<ellipse cx="' + cx + '" cy="' + (cy - 3) + '" rx="10" ry="6" fill="#fff" opacity=".85"/>' +
          (r === 2 && c === 1
            ? '<ellipse cx="' + cx + '" cy="' + (cy + 1) + '" rx="12" ry="8" fill="' + cap + '" opacity=".55"/>'
            : '');
      }
    }
    return (
      '<svg class="blister-art" viewBox="0 0 124 174" fill="none" aria-hidden="true">' +
        '<rect x="4" y="4" width="116" height="166" rx="16" fill="#f2f7fd" stroke="#e2ebf7" stroke-width="1.4"/>' +
        '<rect x="12" y="12" width="100" height="150" rx="12" fill="#e9f1fb"/>' +
        cells +
        '<path d="M12 150h100" stroke="#dbe6f4" stroke-width="1"/>' +
      '</svg>'
    );
  }

  global.Components = {
    icon: icon,
    logo: logo,
    topbar: topbar,
    tabbar: tabbar,
    sectionTitle: sectionTitle,
    blister: blister,
    TABS: TABS,
    Icons: Icons
  };
})(window);
