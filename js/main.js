/* ============================================================
   main.js — shared site behavior: back-to-top button, footer year
   ============================================================ */

(function () {
  'use strict';

  function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    const toggle = () => {
      btn.classList.toggle('visible', window.scrollY > 480);
    };

    window.addEventListener('scroll', toggle, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    toggle();
  }

  function initFooterYear() {
    const el = document.querySelector('[data-year]');
    if (el) el.textContent = new Date().getFullYear();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBackToTop();
    initFooterYear();
  });
})();
