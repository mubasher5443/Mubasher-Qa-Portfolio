/* ============================================================
   splash-cursor.js
   ------------------------------------------------------------
   Lightweight vanilla-JS "splash" cursor trail, adapted for a
   plain HTML/CSS/JS site (no React/Next required).

   NOTE: No SplashCursor source was actually pasted into the
   brief (the placeholder text was left as-is), so this is an
   original, dependency-free 2D canvas implementation inspired
   by the same idea: a soft glowing fluid-like trail that
   follows the pointer. It is intentionally lightweight rather
   than a full WebGL Navier-Stokes solver, so it stays fast on
   modest hardware. Swap in a heavier WebGL simulation later if
   you want a closer match to a specific reference implementation.

   Behavior:
   - Sits behind all content (z-index handled in CSS)
   - pointer-events: none, never blocks clicks or scrolling
   - Uses requestAnimationFrame and cancels it on cleanup
   - Disabled automatically on small/touch/low-power devices
   - Respects prefers-reduced-motion
   ============================================================ */

(function () {
  'use strict';

  function shouldEnableEffect() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const smallScreen = window.innerWidth < 768;
    const lowMemory = 'deviceMemory' in navigator && navigator.deviceMemory < 4;
    return !reducedMotion && !coarsePointer && !smallScreen && !lowMemory;
  }

  function initSplashCursor(canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let particles = [];
    const MAX_PARTICLES = 90;
    let pointer = { x: -9999, y: -9999, active: false };
    let lastPointer = { x: -9999, y: -9999 };
    let rafId = null;
    let running = true;

    const accentLime = [200, 241, 105];
    const accentSoftDark = [235, 238, 225];  // near-white, used on dark backgrounds
    const accentSoftLight = [30, 32, 22];    // near-black, used on light backgrounds so the trail stays visible

    function isLightTheme() {
      return document.documentElement.getAttribute('data-theme') === 'light';
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnParticle(x, y, vx, vy) {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      const useSoft = Math.random() < 0.18;
      const softColor = isLightTheme() ? accentSoftLight : accentSoftDark;
      const color = useSoft ? softColor : accentLime;
      particles.push({
        x, y,
        vx: vx * 0.25 + (Math.random() - 0.5) * 0.6,
        vy: vy * 0.25 + (Math.random() - 0.5) * 0.6,
        life: 1,
        decay: 0.012 + Math.random() * 0.014,
        radius: 6 + Math.random() * 16,
        color,
      });
    }

    function onPointerMove(e) {
      const x = e.clientX;
      const y = e.clientY;
      pointer.active = true;

      const dx = x - lastPointer.x;
      const dy = y - lastPointer.y;
      const dist = Math.hypot(dx, dy);

      // spawn particles proportional to movement speed, capped
      const count = Math.min(3, Math.max(1, Math.floor(dist / 18)));
      for (let i = 0; i < count; i++) {
        spawnParticle(x, y, dx, dy);
      }

      lastPointer = { x, y };
      pointer.x = x;
      pointer.y = y;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = Math.max(p.life, 0) * 0.35;
        const [r, g, b] = p.color;
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * (1.4 - p.life * 0.4));
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (1.4 - p.life * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(step);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else if (!running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    });

    rafId = requestAnimationFrame(step);

    // expose cleanup for SPA-style teardown if ever needed
    return function cleanup() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      particles = [];
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('splash-canvas');
    if (!canvas) return;

    if (!shouldEnableEffect()) {
      canvas.remove();
      return;
    }

    initSplashCursor(canvas);
  });
})();
