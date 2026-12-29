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

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', () => {
    initTilt();
    initRipple();
    initReveal();
    initMagnetic();
  });
})();
