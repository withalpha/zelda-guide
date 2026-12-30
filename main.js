/* ================================================
   王国之泪攻略网站 - 全局 JavaScript
   ================================================ */

// ── 汉堡菜单 ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.getElementById('hamburger');
  const nav       = document.getElementById('mainNav');

  // ── 创建遮罩层 ──
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  function closeMenu() {
    hamburger.classList.remove('open');
    nav.classList.remove('open');
    overlay.classList.remove('open');
  }

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const isOpen = nav.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        hamburger.classList.add('open');
        nav.classList.add('open');
        overlay.classList.add('open');
      }
    });

    // 点击遮罩关闭菜单
    overlay.addEventListener('click', closeMenu);

    // 点击导航项后关闭菜单（下拉触发项除外）
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', (e) => {
        // 如果是下拉触发项，不关闭菜单
        if (a.closest('.nav-dropdown') && a.parentElement.classList.contains('nav-dropdown')) return;
        closeMenu();
      });
    });
  }

  // ── 下拉菜单（点击触发 + fixed 定位）──────────────────
  initDropdowns();

  // ── 通用打勾（仅在未被页面自定义接管时运行）──
  const hasShrineTable = !!document.getElementById('shrineTableBody');
  const hasSqCheckBtn  = !!document.querySelector('.sq-check-btn');
  const hasSqList      = !!document.getElementById('sqList');
  const hasRootList    = !!document.getElementById('rootList');

  if (!hasShrineTable && !hasSqCheckBtn && !hasSqList && !hasRootList) {
    initCheckboxes();
  }

  initAccordions();
  initMainQuestProgress();
  initFadeIn();
});

// ── 下拉菜单初始化 ──────────────────────────
function initDropdowns() {
  const isMobile = () => window.innerWidth <= 1400;

  document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
    const trigger = dropdown.querySelector(':scope > a');
    const menu    = dropdown.querySelector('.nav-dropdown-menu');
    if (!trigger || !menu) return;

    // 桌面端：悬停展开菜单，点击父级直接跳转（不拦截）；移动端：点按展开/收起，再点跳转
    // 注：两次点击跳转在真机上实测不生效，故桌面端改走悬停+直跳，不再依赖二次点击
    let closeTimer = null;
    dropdown.addEventListener('mouseenter', () => {
      if (window.innerWidth <= 1400) return;
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      document.querySelectorAll('.nav-dropdown.open').forEach(d => {
        if (d !== dropdown) d.classList.remove('open');
      });
      positionMenu(trigger, menu);
      dropdown.classList.add('open');
    });
    dropdown.addEventListener('mouseleave', () => {
      if (window.innerWidth <= 1400) return;
      closeTimer = setTimeout(() => dropdown.classList.remove('open'), 150);
    });

    trigger.addEventListener('click', (e) => {
      // 桌面端：不拦截点击，直接跳转到父级链接
      if (!isMobile()) {
        return;
      }
      e.stopPropagation();

      const isOpen = dropdown.classList.contains('open');

      // 先关闭所有其他下拉
      document.querySelectorAll('.nav-dropdown.open').forEach(d => {
        d.classList.remove('open');
      });

      if (isOpen) {
        // 菜单已展开：显式跳转到父级链接
        e.preventDefault();
        window.location.assign(trigger.getAttribute('href'));
        return;
      }

      e.preventDefault();
      dropdown.classList.add('open');
    });
  });

  // 点击页面其他地方关闭所有下拉
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown.open').forEach(d => {
        d.classList.remove('open');
      });
    }
  });

  // 窗口滚动/缩放时重新定位
  window.addEventListener('scroll', () => {
    document.querySelectorAll('.nav-dropdown.open').forEach(d => {
      const t = d.querySelector(':scope > a');
      const m = d.querySelector('.nav-dropdown-menu');
      if (t && m && !isMobile()) positionMenu(t, m);
    });
  }, { passive: true });

  window.addEventListener('resize', () => {
    document.querySelectorAll('.nav-dropdown.open').forEach(d => {
      const t = d.querySelector(':scope > a');
      const m = d.querySelector('.nav-dropdown-menu');
      if (t && m && !isMobile()) positionMenu(t, m);
    });
  });
}

// 计算下拉菜单的 fixed 定位坐标
function positionMenu(trigger, menu) {
  const rect = trigger.getBoundingClientRect();
  const menuW = menu.offsetWidth || 170;
  // 水平居中对齐触发项，防止超出视口右边
  let left = rect.left + rect.width / 2 - menuW / 2;
  if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8;
  if (left < 8) left = 8;
  menu.style.top  = (rect.bottom + 6) + 'px';
  menu.style.left = left + 'px';
}


// ── 通用 check 初始化（从 localStorage 恢复状态）
// 仅用于 main-quest.html（.quest-check）
function initCheckboxes() {
  const pageKey = window.location.pathname;

  document.querySelectorAll('.quest-check').forEach((btn, i) => {
    const storageKey = pageKey + '_check_' + i;
    if (localStorage.getItem(storageKey) === 'done') {
      btn.classList.add('done');
      markParentDone(btn);
    }
    btn._storageKey = storageKey;
  });
}

// ── 通用打勾函数（供 main-quest.html HTML 调用）
function toggleCheck(btn) {
  btn.classList.toggle('done');
  markParentDone(btn);
  if (btn._storageKey) {
    localStorage.setItem(btn._storageKey, btn.classList.contains('done') ? 'done' : '');
  }
  updateMainQuestProgress();
}

// 让父 quest-item 显示已完成样式
function markParentDone(btn) {
  const item = btn.closest('.quest-item');
  if (item) {
    item.style.opacity = btn.classList.contains('done') ? '0.5' : '1';
  }
}

// ── 神庙 check（shrine-unlock.html 自带完整版本，此处仅作备用）
function toggleShrineCheck(btn) {
  btn.classList.toggle('done');
  const allBtns = [...document.querySelectorAll('#shrineTableBody .shrine-check')];
  const idx = allBtns.indexOf(btn);
  const key = window.location.pathname + '_shrine_' + idx;
  localStorage.setItem(key, btn.classList.contains('done') ? 'done' : '');
  updateProgress();
}

// ── 主线进度更新
function initMainQuestProgress() {
  updateMainQuestProgress();
}

function updateMainQuestProgress() {
  const fill    = document.getElementById('mqProgressFill');
  const count   = document.getElementById('mqDoneCount');
  if (!fill) return;
  const done    = document.querySelectorAll('#mqList .quest-check.done').length;
  const total   = document.querySelectorAll('#mqList .quest-check').length;
  const pct     = total > 0 ? (done / total) * 100 : 0;
  fill.style.width  = pct + '%';
  if (count) count.textContent = done;
}

// ── 神庙进度更新（shrine-unlock.html 专用，由该页面内嵌脚本直接调用）
function updateProgress() {
  const done  = document.querySelectorAll('#shrineTableBody .shrine-check.done').length;
  const fill  = document.getElementById('shrineProgressFill');
  const count = document.getElementById('shrineDoneCount');
  if (fill)  fill.style.width = (done / 152 * 100) + '%';
  if (count) count.textContent = done;
}

// ── 手风琴（acc-item）
function initAccordions() {
  // 无需额外初始化，由 toggleAcc() 控制
}

function toggleAcc(header) {
  const body = header.nextElementSibling;
  const isOpen = header.classList.contains('open');
  header.classList.toggle('open', !isOpen);
  body.classList.toggle('open', !isOpen);
}

// ── 滚动时 navbar 阴影
window.addEventListener('scroll', () => {
  const nb = document.querySelector('.navbar');
  if (!nb) return;
  if (window.scrollY > 10) {
    nb.style.boxShadow = '0 2px 20px rgba(0,0,0,0.6)';
  } else {
    nb.style.boxShadow = 'none';
  }
});

// ── 页面入场淡入
function initFadeIn() {
  const style = document.createElement('style');
  style.textContent = `
    .fade-in { opacity:0; transform:translateY(20px); transition:opacity 0.5s ease, transform 0.5s ease; }
    .fade-in.visible { opacity:1; transform:none; }
  `;
  document.head.appendChild(style);

  const targets = document.querySelectorAll(
    '.category-card, .quest-item, .shrine-item, .recipe-card, .weapon-card, .info-card, .sq-card'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });
}

// ── 平滑返回顶部
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


// ════════════════════════════════════════════════════
//  内容保护 · 版权防护
// ════════════════════════════════════════════════════

(function () {
  'use strict';

  // ── 1. 禁用右键菜单 ─────────────────────────────
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  // ── 2. 禁用常见复制快捷键 ────────────────────────
  document.addEventListener('keydown', function (e) {
    // Ctrl+C / Ctrl+U / Ctrl+S / Ctrl+A / F12 / Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C
    if (
      (e.ctrlKey && ['c','u','s','a','p'].includes(e.key.toLowerCase())) ||
      (e.ctrlKey && e.shiftKey && ['i','j','c'].includes(e.key.toLowerCase())) ||
      e.key === 'F12'
    ) {
      e.preventDefault();
    }
  });

  // ── 3. 禁用文字选择（正文区域）────────────────────
  document.addEventListener('selectstart', function (e) {
    // 允许 input/textarea 内选择（搜索框等）
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    e.preventDefault();
  });

  // ── 4. 禁用拖拽（防图片拖出）─────────────────────
  document.addEventListener('dragstart', function (e) {
    e.preventDefault();
  });

  // ── 5. 版权警告弹窗 ──────────────────────────────
  function showCopyWarning() {
    var existing = document.getElementById('_copyright_toast');
    if (existing) return;
    var toast = document.createElement('div');
    toast.id = '_copyright_toast';
    toast.style.cssText = [
      'position:fixed', 'top:50%', 'left:50%',
      'transform:translate(-50%,-50%)',
      'background:rgba(10,15,10,0.97)',
      'border:1px solid #c9a227',
      'border-radius:10px',
      'padding:28px 36px',
      'z-index:99999',
      'text-align:center',
      'font-family:Noto Sans SC,sans-serif',
      'box-shadow:0 8px 40px rgba(0,0,0,0.85)',
      'max-width:360px',
    ].join(';');
    toast.innerHTML =
      '<div style="font-size:2rem;margin-bottom:12px">🔒</div>' +
      '<div style="color:#c9a227;font-size:1rem;font-weight:700;margin-bottom:8px">版权保护</div>' +
      '<div style="color:#ccc;font-size:0.82rem;line-height:1.8">' +
        '本站原创内容受著作权法保护。<br>' +
        '未经许可，禁止转载、复制或以任何形式使用。' +
      '</div>' +
      '<button onclick="document.getElementById(\'_copyright_toast\').remove()" ' +
        'style="margin-top:18px;padding:7px 24px;background:rgba(201,162,39,0.15);' +
        'border:1px solid #c9a227;border-radius:6px;color:#c9a227;cursor:pointer;' +
        'font-size:0.82rem">我知道了</button>';
    document.body.appendChild(toast);
    setTimeout(function () {
      var t = document.getElementById('_copyright_toast');
      if (t) t.remove();
    }, 5000);
  }

  // ── 6. DevTools 打开检测（向控制台输出版权声明）────
  var _c = console;
  var msg = '%c 🔒 版权声明 \n%c 本站所有内容受著作权保护。\n 任何未授权的复制、抓取或爬取行为均属违法，\n 本站保留追究法律责任的权利。\n 联系授权：withalpha@proton.me';
  setTimeout(function () {
    _c.log(msg,
      'background:#0a0f0a;color:#c9a227;font-size:16px;font-weight:bold;padding:8px 16px;',
      'background:#0a0f0a;color:#ccc;font-size:12px;padding:4px 16px;line-height:1.8;'
    );
  }, 800);

})();


// ════════════════════════════════════════════════════
//  社交分享 · 悬浮侧边栏
// ════════════════════════════════════════════════════

(function () {
  'use strict';

  /* ── 工具：获取当前页面的分享文本和 URL ── */
  function getShareInfo() {
    var url   = encodeURIComponent(window.location.href);
    var title = encodeURIComponent(
      document.title || '塞尔达传说：王国之泪 · 全攻略'
    );
    var desc  = encodeURIComponent(
      (document.querySelector('meta[name="description"]') || {}).content ||
      '塞尔达传说王国之泪完整攻略站，神庙、料理、套装全覆盖！'
    );
    return { url: url, title: title, desc: desc, rawUrl: window.location.href };
  }

  /* ── 微博分享链接 ── */
  function weiboUrl(info) {
    return 'https://service.weibo.com/share/share.php?url=' + info.url +
           '&title=' + info.title + '%20' + info.desc +
           '&pic=&searchPic=false';
  }

  /* ── QQ 分享链接 ── */
  function qqUrl(info) {
    return 'https://connect.qq.com/widget/shareqq/index.html?url=' + info.url +
           '&title=' + info.title +
           '&summary=' + info.desc;
  }

  /* ── Twitter/X 分享链接 ── */
  function twitterUrl(info) {
    return 'https://twitter.com/intent/tweet?url=' + info.url +
           '&text=' + info.title;
  }

  /* ── 打开分享窗口（居中小窗）── */
  function openShare(url) {
    var w = 600, h = 500;
    var left = Math.max(0, (screen.width  - w) / 2);
    var top  = Math.max(0, (screen.height - h) / 2);
    window.open(url, '_blank',
      'width=' + w + ',height=' + h +
      ',left=' + left + ',top=' + top +
      ',toolbar=0,menubar=0,scrollbars=1,resizable=1'
    );
  }

  /* ── 构建侧边栏 HTML ── */
  function buildSidebar() {
    var sidebar = document.createElement('div');
    sidebar.className = 'share-sidebar';
    sidebar.setAttribute('aria-label', '分享本页面');

    // 微博
    var weibo = document.createElement('button');
    weibo.className  = 'share-btn share-btn--weibo';
    weibo.setAttribute('data-tip', '分享到微博');
    weibo.setAttribute('aria-label', '分享到微博');
    weibo.innerHTML  = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M9.827 18.863c-2.53.255-4.72-.978-4.895-2.752-.174-1.774 1.73-3.415 ' +
      '4.26-3.67 2.532-.255 4.72.978 4.894 2.752.175 1.774-1.728 3.415-4.26 3.67zm9.01-' +
      '10.4c-.28-.087-.473-.145-.326-.523.318-.8.35-1.49.006-1.983-.647-.924-2.418-.875-' +
      '4.45-.007 0 0-.636.278-.474-.226.313-1.026.266-1.885-.226-2.38-.972-.983-3.553.037-' +
      '5.773 2.28C5.953 7.686 5 9.547 5 11.217c0 3.286 4.217 5.285 8.344 5.285 5.405 0 ' +
      '9.002-3.14 9.002-5.632 0-1.506-1.27-2.362-3.51-2.407zm-9.027 7.9c-1.93.195-3.6-.' +
      '748-3.735-2.107-.134-1.358 1.322-2.61 3.253-2.805 1.932-.196 3.601.747 3.736 2.106.' +
      '134 1.359-1.322 2.61-3.254 2.806zm2.28-1.84c-.455.63-1.135.96-1.514.74-.382-.22-.' +
      '334-1.015.122-1.645.454-.63 1.133-.96 1.513-.74.382.22.334 1.015-.12 1.645zm6.37-' +
      '5.55c-.08.218-.31.33-.513.25-.2-.08-.293-.32-.21-.538.406-1.08.056-2.31-.893-2.994-' +
      '.933-.672-2.21-.6-3.067.175-.174.16-.44.155-.596-.01-.156-.165-.152-.44.022-.6 1.175-' +
      '1.082 2.885-1.178 4.168-.234 1.3.956 1.705 2.58 1.09 3.95zm1.773-1.044c-.133.35-.' +
      '517.52-.856.38-2.09-.845-4.548-.315-6.046 1.302-.173.186-.46.198-.64.027-.178-.172-' +
      '.19-.463-.016-.65 1.832-1.972 4.808-2.615 7.305-1.572.34.138.513.527.253.513z"/>' +
      '</svg>';
    weibo.addEventListener('click', function () {
      openShare(weiboUrl(getShareInfo()));
    });

    // 微信（二维码弹窗）
    var wechat = document.createElement('button');
    wechat.className = 'share-btn share-btn--wechat';
    wechat.setAttribute('data-tip', '微信扫码分享');
    wechat.setAttribute('aria-label', '微信扫码分享');
    wechat.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 ' +
      '5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.' +
      '295.295a.3.3 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 ' +
      '0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-' +
      '1.415 4.882-1.932 7.621-.55C17.585 3.99 13.434 2.188 8.69 2.188zm-1.47 4.39c.' +
      '603 0 1.094.49 1.094 1.094a1.094 1.094 0 0 1-2.188 0c0-.604.49-1.094 1.094-1.094zm' +
      '4.695 0c.604 0 1.094.49 1.094 1.094a1.094 1.094 0 0 1-2.188 0c0-.604.49-1.094 ' +
      '1.094-1.094zM24 14.787c0-3.46-3.327-6.27-7.436-6.27-4.108 0-7.434 2.81-7.434 ' +
      '6.27 0 3.46 3.326 6.27 7.434 6.27.823 0 1.618-.122 2.344-.338a.703.703 0 0 1 ' +
      '.59.082l1.54.907a.24.24 0 0 0 .135.043.24.24 0 0 0 .24-.24c0-.057-.024-.113-.' +
      '038-.172l-.316-1.198a.482.482 0 0 1 .173-.539A5.884 5.884 0 0 0 24 14.787zm-' +
      '9.875-1.043a.897.897 0 1 1 0-1.795.897.897 0 0 1 0 1.795zm4.875 0a.897.897 0 ' +
      '1 1 0-1.795.897.897 0 0 1 0 1.795z"/>' +
      '</svg>';
    wechat.addEventListener('click', function () {
      openWechatQr();
    });

    // QQ
    var qq = document.createElement('button');
    qq.className = 'share-btn share-btn--qq';
    qq.setAttribute('data-tip', '分享到QQ');
    qq.setAttribute('aria-label', '分享到QQ');
    qq.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M21.395 15.035a39.548 39.548 0 0 0-.803-2.264l-.008-.02c.136-.646.206-' +
      '1.271.21-1.88.017-2.738-1.3-4.6-2.474-5.698a8.314 8.314 0 0 0-1.038-.808C16.612 ' +
      '2.68 14.64 1.5 12 1.5S7.388 2.68 6.718 4.365a8.3 8.3 0 0 0-1.038.808C4.506 6.27 ' +
      '3.19 8.133 3.207 10.87c.004.61.073 1.234.21 1.88l-.009.021a39.557 39.557 0 0 0-.' +
      '803 2.264C1.754 17.108 1.5 19.095 2.41 19.95c.414.393.99.463 1.5.317A4.372 4.372 0 ' +
      '0 0 5.87 22.5c1.18 0 2.394-.57 3.127-1.785.305-.507.528-.87.705-1.148.766.107 1.536.' +
      '163 2.298.163.762 0 1.532-.056 2.297-.163.178.277.4.641.706 1.148C15.736 21.93 16.95 ' +
      '22.5 18.13 22.5a4.372 4.372 0 0 0 1.96-2.233c.51.146 1.086.076 1.5-.317.91-.855.' +
      '655-2.842-.195-4.915z"/>' +
      '</svg>';
    qq.addEventListener('click', function () {
      openShare(qqUrl(getShareInfo()));
    });

    // Twitter/X
    var twitter = document.createElement('button');
    twitter.className = 'share-btn share-btn--twitter';
    twitter.setAttribute('data-tip', '分享到 Twitter/X');
    twitter.setAttribute('aria-label', '分享到 Twitter/X');
    twitter.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 ' +
      '6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.213 5.567zm-1.161 17.52h1.833L7.084 ' +
      '4.126H5.117z"/>' +
      '</svg>';
    twitter.addEventListener('click', function () {
      openShare(twitterUrl(getShareInfo()));
    });

    // 复制链接
    var copy = document.createElement('button');
    copy.className = 'share-btn share-btn--copy';
    copy.setAttribute('data-tip', '复制链接');
    copy.setAttribute('aria-label', '复制页面链接');
    copy.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-' +
      '6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 ' +
      '4.5 0 0 0 1.242 7.244" stroke="currentColor" stroke-width="1.8" stroke-linecap=' +
      '"round" stroke-linejoin="round" fill="none"/>' +
      '</svg>';
    copy.addEventListener('click', function () {
      copyLink(copy);
    });

    // Facebook
    var facebook = document.createElement('button');
    facebook.className = 'share-btn share-btn--facebook';
    facebook.setAttribute('data-tip', '分享到 Facebook');
    facebook.setAttribute('aria-label', '分享到 Facebook');
    facebook.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 ' +
      '10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 ' +
      '1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328' +
      'l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>' +
      '</svg>';
    facebook.addEventListener('click', function () {
      var info = getShareInfo();
      openShare('https://www.facebook.com/sharer/sharer.php?u=' + info.url);
    });

    sidebar.appendChild(weibo);
    sidebar.appendChild(wechat);
    sidebar.appendChild(qq);
    sidebar.appendChild(facebook);
    sidebar.appendChild(twitter);
    sidebar.appendChild(copy);

    document.body.appendChild(sidebar);
  }

  /* ── 复制链接 ── */
  function copyLink(btn) {
    var url = window.location.href;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () {
        showCopyToast();
        btn.setAttribute('data-tip', '已复制！');
        btn.classList.add('copied');
        setTimeout(function () {
          btn.setAttribute('data-tip', '复制链接');
          btn.classList.remove('copied');
        }, 2000);
      });
    } else {
      // 降级方案
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showCopyToast();
        btn.setAttribute('data-tip', '已复制！');
        btn.classList.add('copied');
        setTimeout(function () {
          btn.setAttribute('data-tip', '复制链接');
          btn.classList.remove('copied');
        }, 2000);
      } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  /* ── 复制成功 toast ── */
  function showCopyToast() {
    var toast = document.getElementById('_share_copy_toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = '_share_copy_toast';
      toast.className = 'share-copy-toast';
      toast.textContent = '✓  链接已复制到剪贴板';
      document.body.appendChild(toast);
    }
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }

  /* ── 微信二维码弹窗 ── */
  function openWechatQr() {
    var overlay = document.getElementById('_wechat_qr_overlay');
    if (!overlay) {
      overlay = buildWechatQrOverlay();
      document.body.appendChild(overlay);
    }
    // 刷新 URL 显示
    var urlEl = overlay.querySelector('.qr-url');
    if (urlEl) urlEl.textContent = window.location.href;

    // 用 qrserver API 动态生成二维码（纯 URL，无需第三方账号）
    var qrImg = overlay.querySelector('.qr-img-wrap img');
    if (qrImg) {
      qrImg.src = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' +
                  encodeURIComponent(window.location.href);
    }

    requestAnimationFrame(function () {
      overlay.classList.add('open');
    });
  }

  function buildWechatQrOverlay() {
    var overlay = document.createElement('div');
    overlay.id = '_wechat_qr_overlay';
    overlay.className = 'wechat-qr-overlay';
    overlay.innerHTML =
      '<div class="wechat-qr-box">' +
        '<div class="qr-title">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" style="fill:#07c160;flex-shrink:0">' +
            '<path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.295.295a.3.3 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 4.882-1.932 7.621-.55C17.585 3.99 13.434 2.188 8.69 2.188z"/>' +
          '</svg>' +
          '微信扫码分享' +
        '</div>' +
        '<p class="qr-sub">打开微信，扫描下方二维码<br>即可分享给好友或朋友圈</p>' +
        '<div class="qr-img-wrap"><img src="" alt="二维码" loading="lazy"></div>' +
        '<div class="qr-url"></div>' +
        '<button class="qr-close" id="_wechat_qr_close">关闭</button>' +
      '</div>';

    // 点击遮罩或关闭按钮关闭
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.id === '_wechat_qr_close') {
        overlay.classList.remove('open');
      }
    });

    return overlay;
  }

  /* ── 初始化入口 ── */
  function init() {
    buildSidebar();
  }

  // 等 DOM 就绪再挂载
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();


// ════════════════════════════════════════════════════
//  UI 动画升级系统
// ════════════════════════════════════════════════════

(function () {
  'use strict';

  /* ─── 1. 页面加载遮罩 ─── */
  function initPageLoader() {
    var overlay = document.createElement('div');
    overlay.className = 'page-load-overlay';
    overlay.innerHTML = '<div class="page-load-logo">⚔️ 王国之泪</div>';
    document.body.appendChild(overlay);
    window.addEventListener('load', function () {
      setTimeout(function () { overlay.classList.add('loaded'); }, 400);
      setTimeout(function () { overlay.remove(); }, 1400);
    });
  }

  /* ─── 2. 光标跟随光晕 ─── */
  function initCursorGlow() {
    if (window.matchMedia('(max-width:768px)').matches) return;
    var glow = document.createElement('div');
    glow.id = 'cursor-glow';
    document.body.appendChild(glow);
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var cx = mx, cy = my;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
    });
    function lerp(a, b, t) { return a + (b - a) * t; }
    function tick() {
      cx = lerp(cx, mx, 0.08);
      cy = lerp(cy, my, 0.08);
      glow.style.left = cx + 'px';
      glow.style.top  = cy + 'px';
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ─── 3. 浮动粒子背景 ─── */
  function initParticles() {
    var canvas = document.createElement('canvas');
    canvas.id = 'particles-canvas';
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext('2d');

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    var particles = [];
    var COUNT = window.innerWidth < 768 ? 30 : 60;

    for (var i = 0; i < COUNT; i++) {
      particles.push({
        x:    Math.random() * canvas.width,
        y:    Math.random() * canvas.height,
        r:    Math.random() * 1.4 + 0.3,
        vx:   (Math.random() - 0.5) * 0.25,
        vy:   -(Math.random() * 0.4 + 0.1),
        alpha: Math.random() * 0.5 + 0.1,
        hue:  Math.random() > 0.6 ? 45 : 140   // gold or green
      });
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -4)           p.y = canvas.height + 4;
        if (p.x < -4)           p.x = canvas.width  + 4;
        if (p.x > canvas.width + 4) p.x = -4;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'hsla(' + p.hue + ',80%,60%,' + p.alpha + ')';
        ctx.fill();
      });
      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  /* ─── 4. 滚动视差入场 (IntersectionObserver) ─── */
  function initScrollReveal() {
    // 给主要区块自动加 scroll-reveal 类
    var selectors = [
      '.categories-grid .category-card',
      '.sq-card',
      '.weapon-card',
      '.recipe-card',
      '.info-card',
      '.boss-card',
      '.section-header',
      '.page-hero',
      '.progress-section',
      '.highlight-box',
      '.tip-box',
      '.about-card',
      '.about-site-item'
    ];

    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el, idx) {
        if (el.classList.contains('scroll-reveal')) return;
        el.classList.add('scroll-reveal');

        // 奇偶交替方向
        if (sel.includes('category-card') || sel.includes('boss-card')) {
          el.classList.add(idx % 2 === 0 ? 'from-left' : 'from-right');
          el.classList.add('delay-' + Math.min((idx % 4) + 1, 5));
        } else if (sel.includes('section-header') || sel.includes('page-hero')) {
          el.classList.add('from-bottom');
        } else {
          el.classList.add('from-bottom');
          el.classList.add('delay-' + Math.min((idx % 3) + 1, 3));
        }
      });
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.scroll-reveal').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ─── 5. Navbar 滚动状态 ─── */
  function initNavbarScroll() {
    var navbar = document.querySelector('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  /* ─── 6. 数字滚动计数器 ─── */
  /* 2026-11-20 Day 7：.progress-stat-val 不再参与滚动动画。进度区里的
     总数（树根 120、神庙 152、地面 120/天空 32 等）是静态 HTML 写死的
     最终数，动画会把它们从 0 递增 1.2 秒，爬虫/截图在动画中途抓到的
     是中间数（36/85/75）。已激活计数仍由各页脚本直接写最终值，
     不依赖这里的动画。首页 hero 数字（.totk-stat-num /
     .hero-stat-number）保留动画。 */
  function initCounters() {
    var nums = document.querySelectorAll(
      '.totk-stat-num, .hero-stat-number'
    );
    var counterObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var raw = el.textContent.trim();
        // 只对纯数字做动画
        if (!/^\d+$/.test(raw)) { counterObs.unobserve(el); return; }
        var target = parseInt(raw, 10);
        var duration = 1200;
        var start = performance.now();
        function step(now) {
          var t = Math.min((now - start) / duration, 1);
          // ease out quart
          var ease = 1 - Math.pow(1 - t, 4);
          el.textContent = Math.round(ease * target);
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = target;
        }
        requestAnimationFrame(step);
        counterObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { counterObs.observe(el); });
  }

  /* ─── 7. 按钮 Ripple 鼠标位置 ─── */
  function initRipple() {
    var btns = document.querySelectorAll(
      '.filter-tab, .boss-tab, .cat-btn, .fb-btn, .fb-btn'
    );
    btns.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var rx = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1) + '%';
        var ry = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1) + '%';
        btn.style.setProperty('--rx', rx);
        btn.style.setProperty('--ry', ry);
      });
    });
  }

  /* ─── 8. Boss 卡片弱点标签 & 步骤交错入场 ─── */
  function initBossAnimations() {
    var cardObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var card = entry.target;

        // 弱点标签交错显现
        card.querySelectorAll('.weakness-tag').forEach(function (tag, i) {
          setTimeout(function () {
            tag.classList.add('tag-visible');
          }, 200 + i * 120);
        });

        // 攻略步骤交错滑入
        card.querySelectorAll('.boss-step').forEach(function (step, i) {
          setTimeout(function () {
            step.classList.add('step-visible');
          }, 300 + i * 60);
        });

        // 奖励徽章弹跳入场
        card.querySelectorAll('.reward-item').forEach(function (item, i) {
          setTimeout(function () {
            item.classList.add('item-visible');
          }, 400 + i * 80);
        });

        cardObs.unobserve(card);
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.boss-card').forEach(function (card) {
      cardObs.observe(card);
    });
  }

  /* ─── 9. Boss 图片切换淡入增强 ─── */
  var origSwitchBossImg = window.switchBossImg;
  window.switchBossImg = function (thumb) {
    var gallery = thumb.closest('.boss-gallery');
    var mainImg = gallery.querySelector('.boss-img-main img');

    mainImg.classList.add('switching');
    setTimeout(function () {
      if (origSwitchBossImg) {
        origSwitchBossImg(thumb);
      } else {
        var src = thumb.querySelector('img').src;
        var alt = thumb.querySelector('img').alt;
        mainImg.src = src;
        mainImg.alt = alt;
        gallery.querySelectorAll('.boss-thumb').forEach(function (t) {
          t.classList.remove('active');
        });
        thumb.classList.add('active');
      }
      mainImg.classList.remove('switching');
    }, 200);
  };

  /* ─── 10. 平滑页面跳转 ─── */
  /* 已移除（2026-10-30）：旧的转场遮罩会在前进/后退（bfcache 恢复）时卡在不透明状态，
     盖住整个页面且无法点击。改回浏览器默认导航，不再拦截链接、不再创建遮罩。 */
  function initPageTransition() {
  }

  /* ─── 11. 卡片 3D 微倾斜 (mousemove) ─── */
  function initCardTilt() {
    // 已移除：与 scroll-reveal transform 冲突，改为仅用 CSS box-shadow 提升层次感
  }

  /* ─── 初始化入口 ─── */
  function init() {
    // initPageLoader();  // 已移除：加载遮罩动画
    initCursorGlow();
    initParticles();
    initNavbarScroll();
    initScrollReveal();
    initCounters();
    initRipple();
    initBossAnimations();
    initPageTransition();
    initCardTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

/* ---------- 相关攻略：按点击偏好动态推荐 ---------- */
/* 点击过的帖子只记在浏览器本地（localStorage，不上传）。底部“相关攻略”优先推荐与最近点击帖子相关的文章；无点击记录时保留页面原有静态链接。 */
(function () {
  var REL = {"amiibo-guide":["depths-guide","old-maps","horse-guide"],"beginner-guide":["korok-guide","harry-master-sword","shrine-checklist"],"blessing-light-guide":["shrine-checklist","beginner-guide","fairy-guide"],"blood-moon-guide":["cooking-mechanics","lynel-guide","castle-guide"],"boss-ganondorf":["boss","boss-phantom-ganon","harry-master-sword"],"boss-lynel-blue":["boss-lynel","boss-lynel-white","boss"],"boss-lynel-silver":["boss-lynel","boss-lynel-white","boss"],"boss-lynel-white":["boss-lynel","boss-lynel-blue","boss-lynel-silver"],"boss-lynel":["boss-lynel-blue","boss-lynel-white","boss-lynel-silver"],"boss-phantom-ganon":["boss","boss-ganondorf","harry-weapons"],"boss":["boss-ganondorf","boss-lynel","boss-phantom-ganon"],"bow-guide":["lynel-guide","fuse-guide","weapons"],"castle-guide":["harry-master-sword","depths-guide","sage-guide"],"cave-guide":["mauyu-lost","depths-guide","shrine-checklist"],"clothes":["harry-armor","fairy-guide","harry-tips"],"compendium-guide":["sage-will","korok-guide","depths-guide"],"cooking-mechanics":["cooking","harry-cooking","blood-moon-guide"],"cooking":["harry-cooking","beginner-guide","depths-guide"],"depths-guide":["roots","harry-battery-fairy","shrine-checklist"],"dragon-guide":["harry-master-sword","depths-guide","harry-weapons"],"fairy-guide":["clothes","harry-armor","harry-battery-fairy"],"faq":["harry-tips","beginner-guide","shrine-checklist"],"fuse-guide":["lynel-guide","harry-weapons","sage-guide"],"gloom-guide":["depths-guide","sky-guide","cooking-mechanics"],"harry-armor":["fairy-guide","clothes","harry-weapons"],"harry-battery-fairy":["depths-guide","fairy-guide","harry-hover-bike"],"harry-cooking":["beginner-guide","depths-guide","cooking"],"harry-hover-bike":["depths-guide","harry-battery-fairy","beginner-guide"],"harry-master-sword":["dragon-guide","shrine-checklist","beginner-guide"],"harry-shrine-usazum":["shrine-checklist","shrine-unlock","shrines"],"harry-weapons":["harry-master-sword","harry-armor","dragon-guide"],"horse-guide":["beginner-guide","fairy-guide","depths-guide"],"korok-guide":["beginner-guide","shrine-checklist","depths-guide"],"lynel-guide":["fuse-guide","boss-lynel-silver","depths-guide"],"main-quest":["side-quest","quest-order","harry-master-sword"],"mauyu-lost":["depths-guide","old-maps","shrine-checklist"],"old-maps":["mauyu-lost","depths-guide","shrine-checklist"],"quest-order":["main-quest","side-quest","harry-tips"],"roots":["shrines","depths-guide","shrine-checklist"],"rupee-guide":["depths-guide","cooking-mechanics","beginner-guide"],"sage-guide":["sage-will","fuse-guide","zonai-builds"],"sage-will":["main-quest","harry-master-sword","shrines"],"shield-guide":["bow-guide","fuse-guide","lynel-guide"],"shrine-checklist":["shrine-unlock","shrines","roots"],"shrine-unlock":["shrines","shrine-checklist","harry-shrine-usazum"],"shrines":["shrine-unlock","shrine-checklist","harry-shrine-usazum"],"side-quest":["main-quest","quest-order","harry-tips"],"sky-guide":["tower-guide","sage-guide","old-maps"],"tower-guide":["quest-order","shrine-checklist","depths-guide"],"weapons":["harry-weapons","harry-master-sword","dragon-guide"],"zonai-builds":["lynel-guide","harry-hover-bike","sage-guide"]};
  var TITLES = {"depths-guide":"地底世界生存与探索完全指南","old-maps":"残旧的地图全收集","horse-guide":"马匹捕捉与稀有马完全指南","korok-guide":"呀哈哈种子全指南","harry-master-sword":"白龙寻踪与大师之剑","shrine-checklist":"152座神庙全收集自查指南","beginner-guide":"新手开荒指南：落地先做的10件事","fairy-guide":"大妖精四姐妹与防具强化完全指南","cooking-mechanics":"料理机制全解：效果、时长与暴击","lynel-guide":"人马（莱尼尔）完全指南","castle-guide":"海拉鲁城堡探索完全指南","boss":"Boss攻略","boss-phantom-ganon":"幻影加农","boss-lynel":"人马","boss-lynel-white":"白鬃人马","boss-lynel-blue":"蓝鬃人马","boss-lynel-silver":"白银人马","boss-ganondorf":"加农多夫","harry-weapons":"七宝匕首终极攻略","fuse-guide":"余料建造完全指南","weapons":"武器图鉴","sage-guide":"五位贤者能力全解","mauyu-lost":"魔犹伊的遗失物","harry-armor":"最强套装三梯队全解析","harry-tips":"哈里的终极秘籍","sage-will":"贤者的遗志","cooking":"料理合成","harry-cooking":"四大神级料理配方","blood-moon-guide":"血月机制全解","roots":"破魔树根","harry-battery-fairy":"地底电池扩充与大妖精","clothes":"套装获取","sky-guide":"天空岛完全指南：上岛四法、贤者遗志与残旧地图","harry-hover-bike":"马克兔飞行器调校","dragon-guide":"四条龙素材刷取指南","shrine-unlock":"神庙开启","shrines":"神庙挑战","side-quest":"情节挑战攻略","quest-order":"任务顺序清单","main-quest":"主线任务攻略","zonai-builds":"左纳乌装置实用造物指南","bow-guide":"弓箭完全指南：选弓、箭矢搭配与五连兽神弓","harry-shrine-usazum":"乌萨诸马神庙零基础包教包会","tower-guide":"15座鸟望塔开图完全指南"};
  var KEY = 'totk-clicks';
  function slugFromHref(href) {
    if (!href) return null;
    try {
      var u = new URL(href, location.href);
      var hostOk = (u.hostname === location.hostname) || (u.hostname.indexOf('uppersteps.com') !== -1);
      if (!hostOk) return null;
      var base = u.pathname.replace(/\/$/, '').split('/').pop();
      if (!base) return null;
      if (/\.html$/.test(base)) return base.replace(/\.html$/, '');
      if (/\./.test(base)) return null; /* 带后缀的不是站内文章页 */
      return base;
    } catch (e) { return null; }
  }
  function curSlug() {
    var base = location.pathname.split('/').pop().replace(/\.html$/, '');
    return base || 'index';
  }
  function readHistory() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function recordClick(slug) {
    if (!slug || !REL[slug]) return;
    try {
      var h = readHistory().filter(function (s) { return s !== slug; });
      h.unshift(slug);
      localStorage.setItem(KEY, JSON.stringify(h.slice(0, 20)));
    } catch (e) {}
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var a = (t && t.closest) ? t.closest('a[href]') : null;
    if (!a) return;
    var slug = slugFromHref(a.getAttribute('href'));
    if (!slug || slug === curSlug()) return;
    recordClick(slug);
  });
  function renderRelated() {
    var box = document.querySelector('.bnav-rel ul');
    if (!box) return;
    var hist = readHistory();
    if (!hist.length) return;
    var cur = curSlug();
    var seen = {};
    hist.forEach(function (s) { seen[s] = true; });
    seen[cur] = true;
    var picked = [];
    hist.forEach(function (s) {
      (REL[s] || []).forEach(function (t) {
        if (!seen[t] && TITLES[t]) { seen[t] = true; picked.push(t); }
      });
    });
    if (!picked.length) return;
    var defaults = [];
    box.querySelectorAll('li a').forEach(function (a) {
      var s = slugFromHref(a.getAttribute('href'));
      if (s) defaults.push({ slug: s, text: a.textContent });
    });
    var items = picked.slice(0, 3).map(function (s) {
      return { slug: s, text: '\u203a ' + TITLES[s] };
    });
    defaults.forEach(function (d) {
      if (items.length < 3 && items.every(function (it) { return it.slug !== d.slug; })) items.push(d);
    });
    box.innerHTML = items.map(function (it) {
      return '<li><a href="' + it.slug + '">' + it.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</a></li>';
    }).join('');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderRelated);
  else renderRelated();
})();

/* ============================================================
   全站导航统一为首页导航（2026-12-12 用户定，高于旧导航）：
   内页旧导航由本脚本替换为与首页一模一样的导航（标记/样式/下拉/抽屉/简繁按钮），
   以后新文章只要引用 style.css + main.js 就自动一致，不用逐页写导航。
   ============================================================ */
(function () {
  'use strict';
  var old = document.querySelector('nav.navbar');
  if (!old || document.querySelector('.hp-nav')) return;
  var wrap = document.createElement('div');
  wrap.innerHTML = "<header class=\"hp-nav\">\n    <div class=\"navbar-inner\">\n      <!-- Brand -->\n      <a href=\"/\" class=\"nav-brand\">\n        <svg width=\"30\" height=\"30\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\">\n          <polygon points=\"18,3 33,18 18,33 3,18\" stroke=\"#D4B56A\" stroke-width=\"1.2\" opacity=\"0.58\" />\n          <polygon points=\"18,8 26,22 10,22\" stroke=\"#ECD498\" stroke-width=\"1.4\" fill=\"rgba(212,181,106,0.08)\" />\n          <polygon points=\"18,15 21.5,21 14.5,21\" fill=\"#32C38C\" opacity=\"0.88\" />\n          <circle cx=\"18\" cy=\"18\" r=\"1.5\" fill=\"#0B0D0F\" />\n        </svg>\n        <div class=\"nav-brand-text\">\n          王国之泪 <span>攻略</span>\n        </div>\n      </a>\n\n      <!-- Center: 6 Clean Top-Level Items -->\n      <nav aria-label=\"主导航\">\n        <ul class=\"nav-menu\">\n          <li class=\"nav-item\">\n            <a href=\"/\" class=\"nav-link\">首页</a>\n          </li>\n\n          <li class=\"nav-item\">\n            <a href=\"main-quest\" class=\"nav-link\">\n              任务攻略\n              <svg class=\"nav-chevron\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></svg>\n            </a>\n            <div class=\"nav-dropdown zonai-frame\">\n              <span class=\"zonai-corner tl\"></span><span class=\"zonai-corner tr\"></span>\n              <span class=\"zonai-corner bl\"></span><span class=\"zonai-corner br\"></span>\n              <a href=\"main-quest\" class=\"dropdown-link\">主线任务 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"side-quest\" class=\"dropdown-link\">情节挑战 <span class=\"dropdown-dot\"></span></a>\n            </div>\n          </li>\n\n          <li class=\"nav-item\">\n            <a href=\"shrines\" class=\"nav-link\">\n              神庙与地底\n              <svg class=\"nav-chevron\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></svg>\n            </a>\n            <div class=\"nav-dropdown zonai-frame\">\n              <span class=\"zonai-corner tl\"></span><span class=\"zonai-corner tr\"></span>\n              <span class=\"zonai-corner bl\"></span><span class=\"zonai-corner br\"></span>\n              <a href=\"shrines\" class=\"dropdown-link\">神庙挑战 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"shrine-unlock\" class=\"dropdown-link\">神庙开启 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"roots\" class=\"dropdown-link\">破魔树根 <span class=\"dropdown-dot\"></span></a>\n            </div>\n          </li>\n\n          <li class=\"nav-item\">\n            <a href=\"weapons\" class=\"nav-link\">\n              图鉴百科\n              <svg class=\"nav-chevron\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></svg>\n            </a>\n            <div class=\"nav-dropdown mega zonai-frame\">\n              <span class=\"zonai-corner tl\"></span><span class=\"zonai-corner tr\"></span>\n              <span class=\"zonai-corner bl\"></span><span class=\"zonai-corner br\"></span>\n              <a href=\"weapons\" class=\"dropdown-link\">武器图鉴 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"cooking\" class=\"dropdown-link\">料理合成 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"clothes\" class=\"dropdown-link\">套装获取 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"boss\" class=\"dropdown-link\">Boss图鉴 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"mauyu-lost\" class=\"dropdown-link\">魔犹伊的遗失物 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"sage-will\" class=\"dropdown-link\">贤者的遗志 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"old-maps\" class=\"dropdown-link\">残旧的地图 <span class=\"dropdown-dot\"></span></a>\n            </div>\n          </li>\n\n          <li class=\"nav-item\">\n            <a href=\"harry-tips\" class=\"nav-link\">哈里的终极秘籍</a>\n          </li>\n\n          <li class=\"nav-item\">\n            <a href=\"about\" class=\"nav-link\">\n              关于我们\n              <svg class=\"nav-chevron\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></svg>\n            </a>\n            <div class=\"nav-dropdown zonai-frame\">\n              <span class=\"zonai-corner tl\"></span><span class=\"zonai-corner tr\"></span>\n              <span class=\"zonai-corner bl\"></span><span class=\"zonai-corner br\"></span>\n              <a href=\"about\" class=\"dropdown-link\">关于我们 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"contact\" class=\"dropdown-link\">联系我们 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"faq\" class=\"dropdown-link\">常见问题 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"sitemap-page\" class=\"dropdown-link\">网站地图 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"privacy\" class=\"dropdown-link\">隐私政策 <span class=\"dropdown-dot\"></span></a>\n              <a href=\"terms\" class=\"dropdown-link\">服务条款 <span class=\"dropdown-dot\"></span></a>\n            </div>\n          </li>\n        </ul>\n      </nav>\n\n      <!-- Right Controls -->\n      <div class=\"nav-actions\">\n        <button class=\"nav-search-btn\" id=\"navSearchTrigger\" aria-label=\"站内搜索\" title=\"站内搜索\">\n          <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\">\n            <circle cx=\"11\" cy=\"11\" r=\"7\"></circle>\n            <path d=\"M20 20l-4.2-4.2\" stroke-linecap=\"round\"></path>\n          </svg>\n        </button>\n\n        <div class=\"lang-switch\" data-no-i18n>\n          <button class=\"lang-toggle\" type=\"button\">简体中文 ▾</button>\n          <div class=\"lang-menu\">\n            <button class=\"lang-btn active\" data-lang=\"zh-CN\" type=\"button\">简体中文</button>\n            <button class=\"lang-btn\" data-lang=\"zh-TW\" type=\"button\">繁體中文</button>\n          </div>\n        </div>\n\n        <button class=\"hamburger\" id=\"hpHamburger\" aria-label=\"打开菜单\">\n          <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\">\n            <path d=\"M4 7h16M4 12h16M4 17h16\" stroke-linecap=\"round\" />\n          </svg>\n        </button>\n      </div>\n    </div>\n  </header>\n<div class=\"hp-drawer\" id=\"hpDrawer\">\n    <div class=\"mobile-group\">\n      <div class=\"mobile-group-title\">任务与神庙</div>\n      <div class=\"mobile-links\">\n        <a href=\"main-quest\">主线任务</a>\n        <a href=\"side-quest\">情节挑战</a>\n        <a href=\"shrines\">神庙挑战</a>\n        <a href=\"shrine-unlock\">神庙开启</a>\n        <a href=\"roots\">破魔树根</a>\n      </div>\n    </div>\n    <div class=\"mobile-group\">\n      <div class=\"mobile-group-title\">图鉴百科</div>\n      <div class=\"mobile-links\">\n        <a href=\"weapons\">武器图鉴</a>\n        <a href=\"cooking\">料理合成</a>\n        <a href=\"clothes\">套装获取</a>\n        <a href=\"boss\">Boss图鉴</a>\n        <a href=\"mauyu-lost\">魔犹伊的遗失物</a>\n        <a href=\"sage-will\">贤者的遗志</a>\n        <a href=\"old-maps\">残旧的地图</a>\n      </div>\n    </div>\n    <div class=\"mobile-group\">\n      <div class=\"mobile-group-title\">秘籍与关于</div>\n      <div class=\"mobile-links\">\n        <a href=\"harry-tips\">哈里的终极秘籍</a>\n        <a href=\"about\">关于我们</a>\n        <a href=\"contact\">联系我们</a>\n        <a href=\"faq\">常见问题</a>\n        <a href=\"sitemap-page\">网站地图</a>\n      </div>\n    </div>\n  </div>";
  var header = wrap.querySelector('.hp-nav');
  var drawer = wrap.querySelector('.hp-drawer');
  old.parentNode.replaceChild(header, old);
  header.parentNode.insertBefore(drawer, header.nextSibling);
  /* 与首页相同的谷歌字体（品牌衬线字），异步加载、失败回落系统字体 */
  if (!document.querySelector('link[href*="fonts.googleapis.com"]')) {
    var fl = document.createElement('link');
    fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@600;700;900&display=swap';
    document.head.appendChild(fl);
  }
  /* 当前栏目高亮 */
  var slug = location.pathname.replace(/^\//, '').replace(/\.html$/, '');
  var section = 'harry-tips';
  if (slug === '' || slug === 'index') section = '';
  else if (['main-quest', 'side-quest'].indexOf(slug) >= 0) section = 'main-quest';
  else if (['shrines', 'shrine-unlock', 'roots'].indexOf(slug) >= 0) section = 'shrines';
  else if (['weapons', 'cooking', 'clothes', 'boss', 'mauyu-lost', 'sage-will', 'old-maps'].indexOf(slug) >= 0 || slug.indexOf('boss-') === 0) section = 'weapons';
  else if (['about', 'contact', 'faq', 'sitemap-page', 'privacy', 'terms'].indexOf(slug) >= 0) section = 'about';
  header.querySelectorAll('.nav-link').forEach(function (a) {
    var h = (a.getAttribute('href') || '').replace(/^\//, '');
    if (h === section) a.classList.add('active');
  });
  header.querySelectorAll('.dropdown-link').forEach(function (a) {
    if ((a.getAttribute('href') || '') === slug) a.classList.add('active');
  });
  /* 搜索按钮：内页没有大图搜索框，跳回首页搜索 */
  var sb = header.querySelector('#navSearchTrigger');
  if (sb) sb.addEventListener('click', function () { location.href = '/#site-search'; });
  /* 汉堡抽屉 */
  var hb = header.querySelector('#hpHamburger');
  if (hb && drawer) {
    hb.addEventListener('click', function () { drawer.classList.toggle('open'); });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { drawer.classList.remove('open'); });
    });
  }
  /* 滚动状态（与首页一致） */
  window.addEventListener('scroll', function () {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });
})();

/* ============================================================
   语言切换 i18n：简体中文 / 繁體中文，全站生效
   - 简体：原文；繁体：OpenCC s2twp（台湾惯用）词表转换；
     英文已取消：旧 ?lang=en 链接与已存英文偏好自动回落简体中文。
   - 选择记入 localStorage，跨页保持；?lang= 参数可直接分享，且进页即落盘；
     站内链接自动带上当前语言（?lang=），点进其他页也不掉语言。
   ============================================================ */
(function () {
'use strict';
var KEY = 'totk-lang';
var UI_EN = {
  '首页': 'Home', '主线任务': 'Main Quests', '情节挑战': 'Side Adventures',
  '神庙挑战': 'Shrines', '神庙开启': 'Unlocking Shrines', '破魔树根': 'Lightroots',
  '武器图鉴': 'Weapons', '料理合成': 'Cooking', '套装获取': 'Armor Sets',
  'Boss图鉴': 'Bosses', '物品收集': 'Collectibles', '魔犹伊的遗失物': 'Bubbul Gems',
  '贤者的遗志': "Sage's Wills", '残旧的地图': 'Old Maps',
  '⚔️ 王国之泪 全攻略': '⚔️ Tears of the Kingdom Complete Guide',
  '王国之泪 攻略': 'Tears of the Kingdom Guide',
  '本网站创作的游戏攻略指南为本人创作，游戏的人物著作权归任天堂株式会社所有。': 'All guides on this site are the author\'s original work. All game characters are copyrighted by Nintendo Co., Ltd.',
  '《塞尔达传说 王国之泪》版权归任天堂株式会社所有。': 'The Legend of Zelda: Tears of the Kingdom is copyrighted by Nintendo Co., Ltd.',
  '常见问题': 'FAQ',
  '分享本页面': 'Share this page', '分享到微博': 'Share to Weibo',
  '微信扫码分享': 'Share via WeChat QR code', '分享到QQ': 'Share to QQ',
  '分享到 Twitter/X': 'Share to X (Twitter)', '分享到 Facebook': 'Share to Facebook',
  '复制链接': 'Copy link', '复制页面链接': 'Copy page link', '已复制！': 'Copied!',
  '菜单': 'Menu', '搜索任务': 'Search quests', '📋 攻略步骤': '📋 Guide Steps', '📋 任务步骤': '📋 Quest Steps',
  '🔗 相关攻略': '🔗 Related Guides', '📚 全部攻略索引': '📚 All Guides Index',
  '📚 更多攻略': '📚 More Guides', '📖 深度攻略': '📖 In-Depth Guides',
  '阅读全文 →': 'Read More →', '返回秘籍专栏': "Back to Harry's Guides",
  '🏆 哈里的终极秘籍': "🏆 Harry's Ultimate Guides", '哈里的终极秘籍': "Harry's Ultimate Guides",
  '🧙 作者：哈里': '🧙 Author: Harry', '🆕 每日新攻略': '🆕 Daily New Guides',
  '关于我们': 'About Us', '网站地图': 'Sitemap', '隐私政策': 'Privacy Policy',
  '已收集': 'Collected', '危险度': 'Danger Level', '剧情线': 'Storyline',
  '地底': 'The Depths', '天空群島': 'Sky Islands', '中央海拉魯': 'Central Hyrule',
  '赫布拉': 'Hebra', '拉纳尤': 'Lanayru', '格鲁德': 'Gerudo',
  '页面不存在': 'Page Not Found',
  /* 独立标点节点：句读被 <strong> 等标签切开时单独成节点，英文下转半角，避免英文句后残留中文句号 */
  '。': '.', '，': ',', '、': ',', '；': ';', '：': ':', '！': '!', '？': '?',
  '（': '(', '）': ')', '「': '"', '」': '"', '『': '"', '』': '"', '…': '...',
  '你寻找的页面已消失在海拉鲁的迷雾中……': 'The page you are looking for has vanished into the mists of Hyrule…',
  '← 返回首页': '← Back to Home', '🎯 推荐内容': '🎯 Recommended',
  '📜 主线任务攻略': '📜 Main Quest Guide', '🏛️ 神庙挑战': '🏛️ Shrine Challenges',
  '⚔️ 武器图鉴': '⚔️ Weapon Compendium', '🍲 料理合成': '🍲 Cooking Recipes',
  '👹 Boss图鉴': '👹 Boss Compendium'
};
var pageSlug = (function () {
  var p = location.pathname.replace(/^\//, '').replace(/\.html$/, '');
  return p === '' ? 'index' : p;
})();
function getLang() {
  var m = /[?&]lang=(en|zh-CN|zh-TW)/.exec(location.search);
  var l = m ? m[1] : null;
  if (l === 'en') {
    /* 英文已取消：旧英文链接与偏好一律回落简体中文 */
    l = 'zh-CN';
    try {
      localStorage.setItem(KEY, l);
      var url = new URL(location.href);
      url.searchParams.set('lang', l);
      history.replaceState(null, '', url.toString());
    } catch (e) {}
  } else if (l) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  if (!l) { try { l = localStorage.getItem(KEY); } catch (e) {} }
  if (l === 'en') { l = 'zh-CN'; try { localStorage.setItem(KEY, l); } catch (e) {} }
  return (l === 'zh-TW' || l === 'zh-CN') ? l : 'zh-CN';
}
var lang = getLang();
var textNodes = [], altEls = [], titleEls = [], metaEls = [], origTitle = document.title;
var attrEls = []; /* data-tip / aria-label 元素（分享面板等 JS 生成 UI 的悬浮提示） */
var phEls = []; /* placeholder 输入提示 */
var dnEls = []; /* data-name（任务页搜索匹配用，英文下随译文走，恢复时还原） */
var curMap = null, curSub = null, curNorm = null; /* 当前英文包（供后生成内容补译复用） */
var obsNodes = []; /* 由 MutationObserver 翻译的后生成文本节点（地图弹窗、JS 表格等），切换语言时一并恢复 */

/* ---------- 繁体转换：OpenCC s2twp 算法移植（词表按需加载） ---------- */
var TW = null, twLoading = false, twQueue = [];
function twLoad(cb) {
  if (TW) { cb(); return; }
  if (window.__TW_DICTS) { TW = window.__TW_DICTS; cb(); return; }
  twQueue.push(cb);
  if (twLoading) return;
  twLoading = true;
  var s = document.createElement('script');
  s.src = '/i18n/tw-dicts.js?v=2';
  s.onload = function () { TW = window.__TW_DICTS || null; var q = twQueue; twQueue = []; q.forEach(function (f) { f(); }); };
  s.onerror = function () { twLoading = false; var q = twQueue; twQueue = []; q.forEach(function (f) { f(); }); };
  document.head.appendChild(s);
}
function twFindMatch(str, dict, hint) {
  var slen = str.length, testLen = Math.min(slen, dict.max);
  if (hint) testLen = Math.min(testLen, hint);
  while (testLen >= dict.min) {
    for (var i = 0; i <= slen - testLen; i++) {
      var sub = str.slice(i, i + testLen);
      if (Object.prototype.hasOwnProperty.call(dict.map, sub)) {
        return { v: dict.map[sub], l: i > 0 ? str.slice(0, i) : null, r: (i + testLen < slen) ? str.slice(i + testLen) : null, len: testLen };
      }
    }
    testLen--;
  }
  return null;
}
function twParse(root, dictList) {
  var working = [root], unmatched = [];
  dictList.forEach(function (dict) {
    while (working.length) {
      var cur = working.pop();
      var m = twFindMatch(cur.value, dict, cur.hint);
      if (m) {
        cur.value = m.v; cur.hint = null;
        if (m.l) { var ln = { value: m.l, left: null, right: null, hint: m.len }; working.push(ln); cur.left = ln; }
        if (m.r) { var rn = { value: m.r, left: null, right: null, hint: m.len }; working.push(rn); cur.right = rn; }
      } else { unmatched.push(cur); cur.hint = null; }
    }
    var tmp = working; working = unmatched; unmatched = tmp;
  });
}
function twInorder(root) {
  var out = [], stack = [], cur = root;
  while (true) {
    while (cur) { stack.push(cur); cur = cur.left; }
    if (stack.length) { cur = stack.pop(); out.push(cur.value); cur = cur.right; }
    else break;
  }
  return out;
}
var TW_SEP = /(\s+|-|,|\.|\?|!|\*|　|，|。|、|；|：|？|！|…|“|”|‘|’|『|』|「|」|﹁|﹂|—|－|（|）|《|》|〈|〉|～|．|／|＼|︒|︑|︔|︓|︿|﹀|︹|︺|︙|︐|［|﹇|］|﹈|︕|︖|︰|︳|︴|︽|︾|︵|︶|｛|︷|｝|︸|﹃|﹄|【|︻|】|︼)/;
function twConvert(str) {
  if (!TW) return str;
  var chain = [[TW.st_phr, TW.st_chr], [TW.tw_phr], [TW.tw_var]];
  var parts = str.split(TW_SEP), res = [];
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    if (i % 2 === 0 && p) {
      var root = { value: p, left: null, right: null, hint: null };
      chain.forEach(function (step) {
        twParse(root, step);
        var t = twInorder(root).join('');
        root = { value: t, left: null, right: null, hint: null };
      });
      res.push(twInorder(root).join(''));
    } else res.push(p);
  }
  return res.join('');
}

/* ---------- 原文快照与恢复 ---------- */
function collect() {
  if (window._totkCollected) return;
  window._totkCollected = true;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      var p = n.parentNode;
      if (!p) return NodeFilter.FILTER_REJECT;
      var tag = p.nodeName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
      if (p.closest && p.closest('[data-no-i18n],.adsbygoogle')) return NodeFilter.FILTER_REJECT;
      if (!/\S/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var n;
  while ((n = walker.nextNode())) {
    if (n._totkOrig === undefined) n._totkOrig = n.nodeValue;
    textNodes.push(n);
  }
  Array.prototype.forEach.call(document.querySelectorAll('img[alt]'), function (el) {
    if (el._totkOrig === undefined) el._totkOrig = el.getAttribute('alt');
    altEls.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[title]'), function (el) {
    if (el._totkOrigT === undefined) el._totkOrigT = el.getAttribute('title');
    titleEls.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('meta[name="description"],meta[property="og:description"]'), function (el) {
    if (el._totkOrig === undefined) el._totkOrig = el.getAttribute('content');
    metaEls.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-tip],[aria-label]'), function (el) {
    if (el.closest && el.closest('.lang-switch')) return;
    if (el.hasAttribute('data-tip') && el._totkOrigTip === undefined) el._totkOrigTip = el.getAttribute('data-tip');
    if (el.hasAttribute('aria-label') && el._totkOrigAria === undefined) el._totkOrigAria = el.getAttribute('aria-label');
    attrEls.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[placeholder]'), function (el) {
    if (el._totkOrigPh === undefined) el._totkOrigPh = el.getAttribute('placeholder');
    phEls.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-name]'), function (el) {
    if (el._totkOrigDn === undefined) el._totkOrigDn = el.getAttribute('data-name');
    dnEls.push(el);
  });
}
function restoreAll() {
  obsNodes.forEach(function (o) {
    if (o.n) { o.n.nodeValue = o.orig; o.n._totkDone = false; }
    else if (o.el) o.el.setAttribute(o.attr, o.orig);
  });
  obsNodes = [];
  textNodes.forEach(function (n) { n.nodeValue = n._totkOrig; });
  altEls.forEach(function (el) { el.setAttribute('alt', el._totkOrig); });
  titleEls.forEach(function (el) { el.setAttribute('title', el._totkOrigT); });
  metaEls.forEach(function (el) { el.setAttribute('content', el._totkOrig); });
  attrEls.forEach(function (el) {
    if (el._totkOrigTip !== undefined) el.setAttribute('data-tip', el._totkOrigTip);
    if (el._totkOrigAria !== undefined) el.setAttribute('aria-label', el._totkOrigAria);
  });
  phEls.forEach(function (el) { if (el._totkOrigPh !== undefined) el.setAttribute('placeholder', el._totkOrigPh); });
  dnEls.forEach(function (el) { if (el._totkOrigDn !== undefined) el.setAttribute('data-name', el._totkOrigDn); });
  document.title = origTitle;
}
function splitWS(s) {
  var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  return { pre: m[1], core: m[2], post: m[3] };
}
function normWS(s) { return s.replace(/\s+/g, ' ').replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").trim(); }
function flatWS(s) { return s.replace(/\s+/g, ''); } /* 去全部空白：HTML 源码里的换行缩进会让整块 textContent 在 <br> 处多出空格，包键里没有这些空格 */
function applyMapToText(map, subKeys) {
  /* 整块优先：段落/列表/单元格全文匹配时，把译文放进首个文本节点，
     其余文本节点清空（保留链接等内联元素占位，避免半中半英）。 */
  var normMap = {};
  Object.keys(map).forEach(function (k) {
    normMap[normWS(k)] = map[k];
    var f = flatWS(k);
    if (!Object.prototype.hasOwnProperty.call(normMap, f)) normMap[f] = map[k];
  });
  /* 整块匹配扩展：所有元素都可作为整块候选（卡片 div、步骤 div 等），
     按文档顺序（外层先于内层）尝试：外层全文先命中则内层跳过。
     若按深到浅，内层 <strong> 标签（如“无限循环：”）会先把自己翻掉，
     导致外层步骤句全文再也匹配不上整句键，只剩半中半英。
     含 img/table/ul/ol 的容器跳过（其全文是多项拼接，不会是单条译文）；
     <br> 不再排除，因 textContent 本来就把 <br> 当空拼接，与翻译包键一致。 */
  var blockEls = [];
  Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
    if (el.querySelector('img,table,ul,ol,input,button,select,textarea')) return;
    blockEls.push(el);
  });
  blockEls.forEach(function (el) {
    var full = normWS(el.textContent);
    var bval = normMap[full];
    if (bval === undefined) bval = normMap[flatWS(el.textContent)];
    if (!full || bval === undefined) return;
    var nodes = [];
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var tn;
    while ((tn = w.nextNode())) nodes.push(tn);
    if (!nodes.length) return;
    var allDone = true;
    for (var di = 0; di < nodes.length; di++) { if (!nodes[di]._totkDone) { allDone = false; break; } }
    if (allDone) return;
    nodes[0].nodeValue = bval;
    for (var i = 1; i < nodes.length; i++) nodes[i].nodeValue = '';
    nodes.forEach(function (n) { n._totkDone = true; });
  });
  textNodes.forEach(function (n) {
    if (n._totkDone) return;
    var parts = splitWS(n._totkOrig);
    if (!parts.core) return;
    if (Object.prototype.hasOwnProperty.call(map, parts.core)) {
      n.nodeValue = parts.pre + map[parts.core] + parts.post;
      return;
    }
    if (Object.prototype.hasOwnProperty.call(normMap, normWS(parts.core))) {
      n.nodeValue = parts.pre + normMap[normWS(parts.core)] + parts.post;
      return;
    }
    if (Object.prototype.hasOwnProperty.call(normMap, flatWS(parts.core))) {
      n.nodeValue = parts.pre + normMap[flatWS(parts.core)] + parts.post;
      return;
    }
    if (subKeys && !n._totkDone) {
      var core = parts.core;
      for (var i = 0; i < subKeys.length; i++) {
        var k = subKeys[i];
        if (core.indexOf(k) !== -1) core = core.split(k).join(map[k]);
      }
      n.nodeValue = parts.pre + core + parts.post;
    }
  });
  altEls.forEach(function (el) {
    var v = el._totkOrig;
    if (Object.prototype.hasOwnProperty.call(map, v)) el.setAttribute('alt', map[v]);
  });
  titleEls.forEach(function (el) {
    var v = el._totkOrigT;
    if (Object.prototype.hasOwnProperty.call(map, v)) el.setAttribute('title', map[v]);
  });
  metaEls.forEach(function (el) {
    var v = el._totkOrig;
    if (Object.prototype.hasOwnProperty.call(map, v)) el.setAttribute('content', map[v]);
  });
  attrEls.forEach(function (el) {
    if (el._totkOrigTip !== undefined) {
      if (Object.prototype.hasOwnProperty.call(map, el._totkOrigTip)) el.setAttribute('data-tip', map[el._totkOrigTip]);
      else if (Object.prototype.hasOwnProperty.call(normMap, normWS(el._totkOrigTip))) el.setAttribute('data-tip', normMap[normWS(el._totkOrigTip)]);
      else if (Object.prototype.hasOwnProperty.call(normMap, flatWS(el._totkOrigTip))) el.setAttribute('data-tip', normMap[flatWS(el._totkOrigTip)]);
    }
    if (el._totkOrigAria !== undefined) {
      if (Object.prototype.hasOwnProperty.call(map, el._totkOrigAria)) el.setAttribute('aria-label', map[el._totkOrigAria]);
      else if (Object.prototype.hasOwnProperty.call(normMap, normWS(el._totkOrigAria))) el.setAttribute('aria-label', normMap[normWS(el._totkOrigAria)]);
      else if (Object.prototype.hasOwnProperty.call(normMap, flatWS(el._totkOrigAria))) el.setAttribute('aria-label', normMap[flatWS(el._totkOrigAria)]);
    }
  });
  phEls.forEach(function (el) {
    var v = el._totkOrigPh;
    if (v === undefined) return;
    if (Object.prototype.hasOwnProperty.call(map, v)) el.setAttribute('placeholder', map[v]);
    else if (Object.prototype.hasOwnProperty.call(normMap, normWS(v))) el.setAttribute('placeholder', normMap[normWS(v)]);
    else if (Object.prototype.hasOwnProperty.call(normMap, flatWS(v))) el.setAttribute('placeholder', normMap[flatWS(v)]);
  });
  dnEls.forEach(function (el) {
    var v = el._totkOrigDn;
    if (v === undefined) return;
    if (Object.prototype.hasOwnProperty.call(map, v)) el.setAttribute('data-name', map[v]);
    else if (Object.prototype.hasOwnProperty.call(normMap, normWS(v))) el.setAttribute('data-name', normMap[normWS(v)]);
    else if (Object.prototype.hasOwnProperty.call(normMap, flatWS(v))) el.setAttribute('data-name', normMap[flatWS(v)]);
  });
}

/* ---------- 切换器 UI ---------- */
var switchEl = null, busy = false;
function setActive() {
  document.querySelectorAll('.hp-nav .lang-btn').forEach(function (b) {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  var tg = document.querySelector('.hp-nav .lang-toggle');
  if (tg) tg.textContent = (lang === 'zh-TW' ? '繁體中文' : '简体中文') + ' ▾';
  if (!switchEl) return;
  switchEl.value = lang;
}
function injectSwitcher() {
  var hpBtns = document.querySelectorAll('.hp-nav .lang-btn');
  if (hpBtns.length) {
    hpBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(btn.dataset.lang);
        var sw = btn.closest('.lang-switch'); if (sw) sw.classList.remove('open');
      });
    });
    var tg = document.querySelector('.hp-nav .lang-toggle');
    if (tg) tg.addEventListener('click', function (e) {
      e.stopPropagation();
      tg.closest('.lang-switch').classList.toggle('open');
    });
    document.addEventListener('click', function () {
      var sw = document.querySelector('.hp-nav .lang-switch.open');
      if (sw) sw.classList.remove('open');
    });
    setActive();
    return;
  }
  var host = document.querySelector('.navbar-inner') || document.querySelector('.navbar');
  if (!host || document.querySelector('.lang-switch')) return;
  
  var div = document.createElement('div');
  div.className = 'lang-switch';
  var sel = document.createElement('select');
  sel.setAttribute('aria-label', 'Language');
  [['zh-CN', '简体中文'], ['zh-TW', '繁體中文']].forEach(function (item) {
    var o = document.createElement('option');
    o.value = item[0];
    o.textContent = item[1];
    sel.appendChild(o);
  });
  sel.addEventListener('change', function () { setLang(sel.value); });
  div.appendChild(sel);
  host.appendChild(div);
  switchEl = sel;
  setActive();
}
function setLang(l) {
  if (busy || l === lang) { if (l === lang) return; }
  lang = l;
  try { localStorage.setItem(KEY, l); } catch (e) {}
  try {
    var url = new URL(location.href);
    url.searchParams.set('lang', l);
    history.replaceState(null, '', url.toString());
  } catch (e) {}
  setActive();
  applyLang();
  rewriteLangLinks();
}
/* ---------- 站内链接带语言：当前语言跨页保持 ---------- */
function rewriteLangLinks(root) {
  var nodes = [];
  if (root && root.nodeName === 'A' && root.getAttribute) nodes.push(root);
  var list = null;
  try { list = (root || document).querySelectorAll('a[href]'); } catch (e) { list = null; }
  if (list) { for (var i = 0; i < list.length; i++) nodes.push(list[i]); }
  for (var k = 0; k < nodes.length; k++) {
    var a = nodes[k];
    if (a.closest && a.closest('.adsbygoogle,[data-no-i18n],.lang-switch')) continue;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) continue;
    var u;
    try { u = new URL(href, location.href); } catch (e) { continue; }
    var host = u.hostname;
    if (host !== 'uppersteps.com' && host.slice(-15) !== '.uppersteps.com') continue;
    if (!(u.pathname === '/' || /\.html$/.test(u.pathname) || /^\/[A-Za-z0-9-]+$/.test(u.pathname))) continue;
    if (lang === 'zh-CN') {
      if (!u.searchParams.has('lang')) continue;
      u.searchParams.delete('lang');
    } else {
      if (u.searchParams.get('lang') === lang) continue;
      u.searchParams.set('lang', lang);
    }
    var nh = u.pathname + u.search + u.hash;
    a.setAttribute('href', /^https?:\/\//i.test(href) ? u.toString() : nh);
  }
}
function installLinkObs() {
  if (window._totkLinkObs || !window.MutationObserver) return;
  window._totkLinkObs = true;
  var obs = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var added = muts[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        if (added[j].nodeType === 1) rewriteLangLinks(added[j]);
      }
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });
}
function installObs() {
      if (!window._totkObs) {
        window._totkObs = true;
        var obs = new MutationObserver(function (muts) {
          if (lang !== 'en' && lang !== 'zh-TW') return;
          function trNode(n) {
            if (lang === 'zh-TW') {
              if (!TW || n._totkDone || !/\S/.test(n.nodeValue)) return;
              var p0 = n.parentNode;
              if (!p0) return;
              var tg0 = p0.nodeName;
              if (tg0 === 'SCRIPT' || tg0 === 'STYLE' || tg0 === 'NOSCRIPT') return;
              if (p0.closest && p0.closest('[data-no-i18n],.adsbygoogle,.lang-switch')) return;
              var orig0 = n.nodeValue;
              n.nodeValue = twConvert(orig0);
              n._totkDone = true; obsNodes.push({ n: n, orig: orig0 });
              return;
            }
            if (!curMap || n._totkDone || !/\S/.test(n.nodeValue)) return;
            var p = n.parentNode;
            if (!p) return;
            var tag = p.nodeName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;
            if (p.closest && p.closest('[data-no-i18n],.adsbygoogle,.lang-switch')) return;
            var parts = splitWS(n.nodeValue);
            if (!parts.core) return;
            var orig = n.nodeValue, out = null;
            if (Object.prototype.hasOwnProperty.call(curMap, parts.core)) out = parts.pre + curMap[parts.core] + parts.post;
            else {
              var normCore = normWS(parts.core), nm = {};
              Object.keys(curMap).forEach(function (k) { nm[normWS(k)] = curMap[k]; var cf2 = flatWS(k); if (!Object.prototype.hasOwnProperty.call(nm, cf2)) nm[cf2] = curMap[k]; });
              if (Object.prototype.hasOwnProperty.call(nm, normCore)) out = parts.pre + nm[normCore] + parts.post;
              else {
                var core = parts.core;
                for (var i = 0; i < curSub.length; i++) {
                  var k = curSub[i];
                  if (core.indexOf(k) !== -1) core = core.split(k).join(curMap[k]);
                }
                out = parts.pre + core + parts.post;
              }
            }
            if (out !== orig) { n.nodeValue = out; n._totkDone = true; obsNodes.push({ n: n, orig: orig }); }
          }
          function trAttr(el) {
            if (el.closest && el.closest('.lang-switch')) return;
            if (lang === 'zh-TW') {
              if (!TW) return;
              if (el.hasAttribute('data-tip')) {
                if (el._totkOrigTip === undefined) el._totkOrigTip = el.getAttribute('data-tip');
                var nt = twConvert(el._totkOrigTip);
                if (nt !== el.getAttribute('data-tip')) { el.setAttribute('data-tip', nt); obsNodes.push({ el: el, attr: 'data-tip', orig: el._totkOrigTip }); }
              }
              if (el.hasAttribute('aria-label')) {
                if (el._totkOrigAria === undefined) el._totkOrigAria = el.getAttribute('aria-label');
                var na = twConvert(el._totkOrigAria);
                if (na !== el.getAttribute('aria-label')) { el.setAttribute('aria-label', na); obsNodes.push({ el: el, attr: 'aria-label', orig: el._totkOrigAria }); }
              }
              return;
            }
            if (!curMap) return;
            if (el.hasAttribute('data-tip')) {
              if (el._totkOrigTip === undefined) el._totkOrigTip = el.getAttribute('data-tip');
              var vt = curMap[el._totkOrigTip] || (curNorm && (curNorm[normWS(el._totkOrigTip)] || curNorm[flatWS(el._totkOrigTip)]));
              if (vt && vt !== el.getAttribute('data-tip')) { el.setAttribute('data-tip', vt); obsNodes.push({ el: el, attr: 'data-tip', orig: el._totkOrigTip }); }
            }
            if (el.hasAttribute('aria-label')) {
              if (el._totkOrigAria === undefined) el._totkOrigAria = el.getAttribute('aria-label');
              var va = curMap[el._totkOrigAria] || (curNorm && (curNorm[normWS(el._totkOrigAria)] || curNorm[flatWS(el._totkOrigAria)]));
              if (va && va !== el.getAttribute('aria-label')) { el.setAttribute('aria-label', va); obsNodes.push({ el: el, attr: 'aria-label', orig: el._totkOrigAria }); }
            }
          }
          muts.forEach(function (mu) {
            Array.prototype.forEach.call(mu.addedNodes, function (an) {
              if (an.nodeType === 3) { trNode(an); return; }
              if (an.nodeType !== 1) return;
              var w = document.createTreeWalker(an, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
              var tn;
              while ((tn = w.nextNode())) trNode(tn);
              trAttr(an);
              Array.prototype.forEach.call(an.querySelectorAll('[data-tip],[aria-label]'), function (x) { trAttr(x); });
            });
          });
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }
}
function applyLang() {
  restoreAll();
  document.documentElement.lang = lang === 'en' ? 'en' : lang;
  if (lang === 'zh-CN') return;
  if (lang === 'zh-TW') {
    busy = true; setBusy(true);
    twLoad(function () {
      if (TW) {
        textNodes.forEach(function (n) { n.nodeValue = twConvert(n._totkOrig); });
        altEls.forEach(function (el) { el.setAttribute('alt', twConvert(el._totkOrig)); });
        titleEls.forEach(function (el) { el.setAttribute('title', twConvert(el._totkOrigT)); });
        metaEls.forEach(function (el) { el.setAttribute('content', twConvert(el._totkOrig)); });
        attrEls.forEach(function (el) {
          if (el._totkOrigTip !== undefined) el.setAttribute('data-tip', twConvert(el._totkOrigTip));
          if (el._totkOrigAria !== undefined) el.setAttribute('aria-label', twConvert(el._totkOrigAria));
        });
        phEls.forEach(function (el) { if (el._totkOrigPh !== undefined) el.setAttribute('placeholder', twConvert(el._totkOrigPh)); });
        dnEls.forEach(function (el) { if (el._totkOrigDn !== undefined) el.setAttribute('data-name', twConvert(el._totkOrigDn)); });
        document.title = twConvert(origTitle);
        installObs();
      }
      busy = false; setBusy(false);
    });
    return;
  }
  if (lang === 'en') {
    busy = true; setBusy(true);
    Promise.all([
      fetch('/i18n/en/' + pageSlug + '.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      fetch('/i18n/en/titles.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      var pack = res[0], titles = res[1];
      var map = {};
      Object.keys(UI_EN).forEach(function (k) { map[k] = UI_EN[k]; });
      if (titles) {
        Object.keys(titles).forEach(function (k) {
          map[k] = titles[k];
          map['› ' + k] = '› ' + titles[k];
        });
      }
      var subKeys = [];
      if (pack && pack.pairs) {
        pack.pairs.forEach(function (pr) {
          map[pr[0]] = pr[1];
          if (pr[0].length >= 6) subKeys.push(pr[0]);
        });
        subKeys.sort(function (a, b) { return b.length - a.length; });
      }
      curMap = map; curSub = subKeys; curNorm = {};
      Object.keys(map).forEach(function (k) {
        curNorm[normWS(k)] = map[k];
        var cf = flatWS(k);
        if (!Object.prototype.hasOwnProperty.call(curNorm, cf)) curNorm[cf] = map[k];
      });
      applyMapToText(map, subKeys);
      if (pack && pack.title) document.title = pack.title;
      /* 后生成内容翻译：地图弹窗、JS 渲染表格等在 collect() 之后才出现，
         靠 MutationObserver 补译；切换出英文时由 restoreAll 恢复。 */
      installObs();
      busy = false; setBusy(false);
    });
  }
}
function setBusy(b) {
  if (!switchEl) return;
  switchEl.disabled = b;
}
document.addEventListener('DOMContentLoaded', function () {
  collect();
  injectSwitcher();
  rewriteLangLinks();
  installLinkObs();
  if (lang !== 'zh-CN') applyLang();
});
})();
