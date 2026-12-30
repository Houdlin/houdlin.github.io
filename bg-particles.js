/**
 * houdlin 全局粒子背景
 * 自动在页面最底部创建固定 Canvas，绘制粒子与连线，并随主题切换颜色。
 */
(function () {
  const canvas = document.createElement("canvas");
  canvas.id = "globalParticles";
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext("2d");
  let width, height, particles = [];
  const isLight = () => document.documentElement.getAttribute("data-theme") === "light";

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.min(80, Math.floor((width * height) / 16000));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .5,
        vy: (Math.random() - .5) * .5,
        r: Math.random() * 1.5 + .5,
        alpha: Math.random() * .35 + .15
      });
    }
  }

  function draw() {
    // 主题切换过渡期间暂停重绘，减少掉帧抖动
    if (window.__houdlinThemeAnimating) {
      requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, width, height);
    const light = isLight();

    // 渐变背景层
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (light) {
      grad.addColorStop(0, "rgba(42, 106, 255, .04)");
      grad.addColorStop(.5, "rgba(91, 140, 255, .02)");
      grad.addColorStop(1, "rgba(139, 92, 246, .04)");
    } else {
      grad.addColorStop(0, "rgba(91, 140, 255, .06)");
      grad.addColorStop(.5, "rgba(91, 140, 255, .02)");
      grad.addColorStop(1, "rgba(139, 92, 246, .06)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = light ? "rgba(42, 106, 255, .35)" : "rgba(91, 140, 255, .45)";

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = light ? "rgba(42, 106, 255, .06)" : "rgba(91, 140, 255, .10)";
    ctx.lineWidth = .6;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.hypot(dx, dy);
        if (d < 120) {
          ctx.globalAlpha = (1 - d / 120) * .18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  const style = document.createElement("style");
  style.textContent = `
    #globalParticles {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
  `;
  document.head.appendChild(style);

  window.addEventListener("resize", () => { resize(); createParticles(); });
  resize();
  createParticles();
  draw();
})();
