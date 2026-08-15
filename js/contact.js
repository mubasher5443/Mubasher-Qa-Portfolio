/* ============================================================
   contact.js — client-side validation for the contact form
   NOTE: This form has no backend wired up. Submitting shows a
   local confirmation only. Wire up a real email service (e.g.
   Formspree, EmailJS, or your own API endpoint) before relying
   on it to deliver messages — see README.md.
   ============================================================ */

(function () {
  'use strict';

  function validateField(field) {
    const errorEl = document.querySelector(`[data-error-for="${field.name}"]`);
    let message = '';

    if (field.hasAttribute('required') && !field.value.trim()) {
      message = 'This field is required.';
    } else if (field.type === 'email' && field.value.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(field.value.trim())) {
        message = 'Enter a valid email address.';
      }
    } else if (field.name === 'message' && field.value.trim() && field.value.trim().length < 10) {
      message = 'Message should be at least 10 characters.';
    }

    if (errorEl) errorEl.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  function initContactForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;

    const statusEl = form.querySelector('.form-status');
    const fields = Array.from(form.querySelectorAll('input[required], textarea[required], input[type="email"]'));

    fields.forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let allValid = true;
      fields.forEach((field) => {
        if (!validateField(field)) allValid = false;
      });

      if (!allValid) {
        statusEl.textContent = 'Please fix the highlighted fields before sending.';
        statusEl.className = 'form-status show error';
        return;
      }

      // No backend is configured. Show an honest local confirmation
      // instead of pretending the message was emailed anywhere.
      statusEl.textContent =
        'Form validated successfully. This demo form is not connected to an email backend yet — ' +
        'please reach out directly using the contact details on this page, or wire up a service ' +
        'like Formspree/EmailJS (see README.md).';
      statusEl.className = 'form-status show success';
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', initContactForm);
})();
