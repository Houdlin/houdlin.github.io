/* ============================================================
   houdlin 站点公共交互效果
   包含：3D 倾斜、涟漪点击、滚动揭示、磁吸按钮
   ============================================================ */
(function () {
  'use strict';

  /* ===== 3D 倾斜卡片 =====
     通过 CSS 变量注入旋转，避免覆盖现有 hover transform */
  function initTilt() {
    const cards = document.querySelectorAll('.tilt');
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rx = ((y - cy) / cy) * -8;
        const ry = ((x - cx) / cx) * 8;
        card.style.setProperty('--tilt-x', `${rx}deg`);
        card.style.setProperty('--tilt-y', `${ry}deg`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  /* ===== 涟漪效果 ===== */
  function createRipple(e, el) {
    const circle = document.createElement('span');
    circle.className = 'ripple-circle';
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    circle.style.width = circle.style.height = size + 'px';
    circle.style.left = x + 'px';
    circle.style.top = y + 'px';
    el.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  }

  function initRipple() {
    document.addEventListener('click', e => {
      const el = e.target.closest('.ripple, .btn, .back-btn, .icon-btn, .feature-link');
      if (!el) return;
      createRipple(e, el);
    });
  }

  /* ===== 滚动揭示 ===== */
  function initReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => observer.observe(el));
  }

  /* ===== 磁吸按钮 ===== */
  function initMagnetic() {
    const items = document.querySelectorAll('.magnetic');
    items.forEach(el => {
      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ===== 主题与护眼模式 ===== */
  const THEME_KEY = 'houdlin_theme';
  const EYE_KEY = 'houdlin_eye-care';
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  let isTransitioning = false;
  let appliedTheme = null;
  let themeOverlay = null;

  /* 存储偏好：'light' | 'dark' | 'auto'（默认 dark） */
  function getBaseTheme() {
    const v = localStorage.getItem(THEME_KEY);
    return (v === 'light' || v === 'auto') ? v : 'dark';
  }

  /* 将 'auto' 解析为实际的 light/dark（跟随系统） */
  function getResolvedTheme() {
    const base = getBaseTheme();
    if (base === 'auto') return systemDark.matches ? 'dark' : 'light';
    return base;
  }

  function isEyeCare() {
    return localStorage.getItem(EYE_KEY) === 'true';
  }

  function getEffectiveTheme() {
    if (isEyeCare()) return 'eye-care';
    return getResolvedTheme();
  }

  function applyThemeRaw(theme) {
    const html = document.documentElement;
    if (theme === 'dark' || !theme) {
      html.removeAttribute('data-theme');
    } else {
      html.setAttribute('data-theme', theme);
    }
    appliedTheme = theme || 'dark';
    updateThemeIcon();
    const eyeBtn = document.querySelector('.eye-care-toggle');
    if (eyeBtn) {
      eyeBtn.classList.toggle('active', theme === 'eye-care');
      eyeBtn.setAttribute('aria-pressed', theme === 'eye-care');
    }
  }

  function updateThemeIcon() {
    const btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    const pref = getBaseTheme(); // 'light' | 'dark' | 'auto'
    if (pref === 'light') {
      btn.innerHTML = '☀️';
      btn.setAttribute('aria-label', '切换自动模式');
    } else if (pref === 'auto') {
      btn.innerHTML = '🌗';
      btn.setAttribute('aria-label', '切换深色模式');
    } else {
      btn.innerHTML = '🌙';
      btn.setAttribute('aria-label', '切换浅色模式');
    }
  }

  function ensureThemeOverlay() {
    if (themeOverlay && themeOverlay.isConnected) return themeOverlay;
    themeOverlay = document.createElement('div');
    themeOverlay.className = 'theme-overlay';

    function waveSVG(gradId) {
      return '<svg viewBox="0 0 1440 2400" preserveAspectRatio="none">' +
        '<defs>' +
          '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="currentColor" stop-opacity="1"/>' +
            '<stop offset="50%" stop-color="currentColor" stop-opacity="1"/>' +
            '<stop offset="100%" stop-color="currentColor" stop-opacity="0"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path fill="url(#' + gradId + ')" d="M0,120 C160,40 320,200 480,120 C640,40 800,200 960,120 C1120,40 1280,200 1440,120 L1440,2400 L0,2400 Z"/>' +
      '</svg>';
    }

    ['wave-back', 'wave-front'].forEach((cls) => {
      const wave = document.createElement('div');
      wave.className = 'wave ' + cls;
      wave.innerHTML = waveSVG(cls === 'wave-back' ? 'waveGradBack' : 'waveGradFront');
      themeOverlay.appendChild(wave);
    });
    document.body.appendChild(themeOverlay);
    return themeOverlay;
  }

  function animateThemeTransition(toTheme) {
    return new Promise((resolve) => {
      // 遮罩常驻复用，避免每次切换都重建 SVG 图层造成卡顿
      const overlay = ensureThemeOverlay();
      const isRise = toTheme === 'dark' || toTheme === 'eye-care';

      // 重置动画：先摘掉旧类并强制回流，再挂新类让动画重新触发
      overlay.classList.remove('rise', 'fall', 'eye');
      void overlay.offsetWidth;
      overlay.classList.add(isRise ? 'rise' : 'fall');
      if (toTheme === 'eye-care') overlay.classList.add('eye');

      const DURATION = 800;    // 单层波动画时长 ms（与 CSS 一致）
      const DELAY = 80;        // 前层波延迟 ms
      const SWITCH_AT = 340;   // 波浪实心部分盖满屏幕时切换主题（早于波浪撤出）
      const END_AT = DURATION + DELAY + 60;

      // 过渡期间暂停粒子画布，减少掉帧
      window.__houdlinThemeAnimating = true;

      setTimeout(() => {
        if (appliedTheme !== toTheme) applyThemeRaw(toTheme);
        // 切换完成即恢复粒子（此刻波浪仍盖满屏幕，粒子换色不可见）
        window.__houdlinThemeAnimating = false;
      }, SWITCH_AT);

      setTimeout(() => {
        resolve();
      }, END_AT);
    });
  }

  function setTheme(next, animate) {
    if (next === appliedTheme) return;
    if (!animate || isTransitioning) {
      applyThemeRaw(next);
      return;
    }
    isTransitioning = true;
    animateThemeTransition(next).then(() => {
      isTransitioning = false;
    });
  }

  function toggleTheme() {
    if (isTransitioning) return; // 冷却间隔内忽略点击，保证每次切换都有动画
    if (isEyeCare()) {
      localStorage.setItem(EYE_KEY, 'false');
      updateThemeIcon();
      setTheme(getResolvedTheme(), true);
      return;
    }
    const current = getBaseTheme();
    const next = current === 'dark' ? 'light' : (current === 'light' ? 'auto' : 'dark');
    localStorage.setItem(THEME_KEY, next);
    updateThemeIcon();
    setTheme(getResolvedTheme(), true);
  }

  function toggleEyeCare() {
    if (isTransitioning) return; // 冷却间隔内忽略点击
    const active = isEyeCare();
    localStorage.setItem(EYE_KEY, String(!active));
    if (active) {
      setTheme(getBaseTheme(), true);
    } else {
      setTheme('eye-care', true);
    }
  }

  function injectEyeCareButton() {
    if (document.querySelector('.eye-care-toggle')) return;
    const btn = document.createElement('button');
    btn.className = 'eye-care-toggle';
    btn.type = 'button';
    btn.title = '护眼模式';
    btn.setAttribute('aria-label', '护眼模式');
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '👁️';
    document.body.appendChild(btn);
    btn.addEventListener('click', toggleEyeCare);
  }

  function initTheme() {
    applyThemeRaw(getEffectiveTheme());
    injectEyeCareButton();
    ensureThemeOverlay();
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.removeEventListener('click', toggleTheme);
      btn.addEventListener('click', toggleTheme);
    });
    document.querySelectorAll('.eye-care-toggle').forEach(btn => {
      btn.removeEventListener('click', toggleEyeCare);
      btn.addEventListener('click', toggleEyeCare);
    });
    /* 跟随系统：处于「自动」时，系统深浅色变化则实时切换 */
    systemDark.addEventListener('change', () => {
      if (isEyeCare()) return;
      if (getBaseTheme() === 'auto') applyThemeRaw(getResolvedTheme());
    });
  }

  window.HoudlinTheme = { setTheme, getEffectiveTheme, toggleTheme, toggleEyeCare };

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', () => {
    initTilt();
    initRipple();
    initReveal();
    initMagnetic();
    initTheme();
  });
})();
