/* ============================================================
   animations.js — scroll reveal + hero terminal "test run" sequence
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal ---------- */
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ---------- Hero terminal: mock test-run typing sequence ---------- */
  function initHeroTerminal() {
    const body = document.querySelector('[data-terminal-body]');
    if (!body) return;

    const script = window.HERO_TERMINAL_SCRIPT || [];
    if (!script.length) return;

    if (prefersReducedMotion) {
      body.innerHTML = script.map(renderLine).join('');
      return;
    }

    body.innerHTML = '';
    let lineIndex = 0;

    function renderLine(line) {
      if (line.type === 'prompt') {
        return `<div class="terminal-line"><span class="prompt">$</span> ${line.text}</div>`;
      }
      if (line.type === 'pass') {
        return `<div class="terminal-line"><span class="pass">✓</span> ${line.text}</div>`;
      }
      if (line.type === 'muted') {
        return `<div class="terminal-line muted">${line.text}</div>`;
      }
      return `<div class="terminal-line">${line.text}</div>`;
    }

    function typeNextLine() {
      if (lineIndex >= script.length) {
        // blinking cursor at the end
        const cursor = document.createElement('span');
        cursor.className = 'terminal-cursor';
        body.appendChild(cursor);
        return;
      }
      const line = script[lineIndex];
      const wrapper = document.createElement('div');
      wrapper.className = 'terminal-line' + (line.type === 'muted' ? ' muted' : '');
      body.appendChild(wrapper);

      if (line.type === 'prompt') {
        typeText(wrapper, '$ ' + line.text, true, () => {
          lineIndex++;
          setTimeout(typeNextLine, 260);
        });
      } else {
        // pass/info lines appear instantly (like fast test output) with a short stagger
        setTimeout(() => {
          wrapper.innerHTML = (line.type === 'pass' ? '<span class="pass">✓</span> ' : '') + line.text;
          lineIndex++;
          setTimeout(typeNextLine, 90);
        }, 40);
      }
    }

    function typeText(el, text, isPrompt, done) {
      let i = 0;
      const speed = 26;
      function step() {
        if (i <= text.length) {
          const shown = text.slice(0, i);
          el.innerHTML = isPrompt
            ? '<span class="prompt">$</span>' + shown.slice(1)
            : shown;
          i++;
          requestAnimationFrame(() => setTimeout(step, speed));
        } else {
          done && done();
        }
      }
      step();
    }

    // small delay so it starts after page paint
    setTimeout(typeNextLine, 350);
  }

  /* ---------- Page loader ---------- */
  function initPageLoader() {
    const loader = document.querySelector('.page-loader');
    if (!loader) return;
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 200);
    });
    // fallback in case load already fired
    setTimeout(() => loader.classList.add('hidden'), 1500);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initHeroTerminal();
    initPageLoader();
  });
})();
