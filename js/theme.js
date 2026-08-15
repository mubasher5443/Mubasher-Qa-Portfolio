/* ============================================================
   theme.js — dark/light mode toggle with localStorage persistence
   ------------------------------------------------------------
   The actual theme is applied as early as possible by a tiny
   inline script in each page's <head> (before CSS/paint) to avoid
   a flash of the wrong theme. This file only wires up the toggle
   button's click behavior and keeps localStorage in sync.
   ============================================================ */

(function () {
  'use strict';

  var STORAGE_KEY = 'portfolio-theme';
  var TRANSITION_MS = 400;

  function getStoredTheme() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* localStorage unavailable (private mode, disabled, etc.) — fail silently */
    }
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, withTransition) {
    var root = document.documentElement;
    if (withTransition) root.classList.add('theme-transition');

    root.setAttribute('data-theme', theme);

    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    }

    if (withTransition) {
      window.setTimeout(function () {
        root.classList.remove('theme-transition');
      }, TRANSITION_MS);
    }
  }

  function initToggle() {
    // Sync the toggle's ARIA state with whatever the anti-flash inline
    // script already applied to <html> before this file loaded.
    applyTheme(currentTheme(), false);

    var btn = document.getElementById('theme-toggle');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
      storeTheme(next);
    });

    // Keep tabs open across pages in sync if the user toggles in another tab
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        applyTheme(e.newValue, true);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initToggle);
})();
