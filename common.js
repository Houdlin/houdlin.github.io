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
  let isTransitioning = false;
  let appliedTheme = null;

  function getBaseTheme() {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  }

  function isEyeCare() {
    return localStorage.getItem(EYE_KEY) === 'true';
  }

  function getEffectiveTheme() {
    if (isEyeCare()) return 'eye-care';
    return getBaseTheme();
  }

  function applyThemeRaw(theme) {
    const html = document.documentElement;
    if (theme === 'dark' || !theme) {
      html.removeAttribute('data-theme');
    } else {
      html.setAttribute('data-theme', theme);
    }
    appliedTheme = theme || 'dark';
    updateThemeIcon(theme);
    const eyeBtn = document.querySelector('.eye-care-toggle');
    if (eyeBtn) {
      eyeBtn.classList.toggle('active', theme === 'eye-care');
      eyeBtn.setAttribute('aria-pressed', theme === 'eye-care');
    }
  }

  function updateThemeIcon(theme) {
    const btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    const isLight = theme === 'light';
    btn.innerHTML = isLight ? '☀️' : '🌙';
    btn.setAttribute('aria-label', isLight ? '切换深色模式' : '切换浅色模式');
  }

  function animateThemeTransition(toTheme) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'theme-overlay';
      const isRise = toTheme === 'dark' || toTheme === 'eye-care';
      overlay.classList.add(isRise ? 'rise' : 'fall');
      if (toTheme === 'eye-care') overlay.classList.add('eye');

      // 两层波浪：后层较浅在前，前层主色带延迟
      const WAVE_SVG =
        '<svg viewBox="0 0 1440 900" preserveAspectRatio="none">' +
        '<path d="M0,120 C160,40 320,200 480,120 C640,40 800,200 960,120 C1120,40 1280,200 1440,120 L1440,900 L0,900 Z"/>' +
        '</svg>';
      ['wave-back', 'wave-front'].forEach((cls) => {
        const wave = document.createElement('div');
        wave.className = 'wave ' + cls;
        wave.innerHTML = WAVE_SVG;
        overlay.appendChild(wave);
      });
      document.body.appendChild(overlay);

      const DURATION = 1150;   // 单层波动画时长 ms（与 CSS 一致）
      const DELAY = 120;       // 前层波延迟 ms
      const SWITCH_AT = 740;   // 前层波盖满屏幕后切换主题
      const REMOVE_AT = DURATION + DELAY + 60;

      setTimeout(() => applyThemeRaw(toTheme), SWITCH_AT);
      setTimeout(() => { overlay.remove(); resolve(); }, REMOVE_AT);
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
    if (isEyeCare()) {
      localStorage.setItem(EYE_KEY, 'false');
      const base = getBaseTheme();
      setTheme(base, true);
      return;
    }
    const current = getBaseTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    setTheme(next, true);
  }

  function toggleEyeCare() {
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
    const savedTheme = getBaseTheme();
    const eyeCare = isEyeCare();
    applyThemeRaw(eyeCare ? 'eye-care' : savedTheme);
    injectEyeCareButton();
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.removeEventListener('click', toggleTheme);
      btn.addEventListener('click', toggleTheme);
    });
    document.querySelectorAll('.eye-care-toggle').forEach(btn => {
      btn.removeEventListener('click', toggleEyeCare);
      btn.addEventListener('click', toggleEyeCare);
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
