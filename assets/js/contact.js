/* ==========================================================================
   TRITECH COMPUTERS & ENGINEERS — FORMS
   Client-side validation, accessible error messaging, submission feedback.
   No backend is wired up: submission is simulated and the payload is logged
   so an endpoint can be dropped in at `ENDPOINT` without touching the rest.
   --------------------------------------------------------------------------
   01. Validators
   02. Field Handling
   03. Contact Form
   04. Newsletter Form
   05. Prefill From Query String
   06. Boot
   ========================================================================== */

'use strict';

(() => {
  const { $, $$ } = window.Tritech;

  // Point this at a real handler (Formspree, an API route, etc.) when ready.
  const ENDPOINT = null;

  /* ========================================================================
     01. VALIDATORS
     ======================================================================== */
  const RULES = {
    required: (value) => value.trim().length > 0,
    email: (value) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim()),
    // Accepts Bangladeshi and international formats: +8801711821258, 02-48311705
    phone: (value) => /^[+\d][\d\s\-()]{7,19}$/.test(value.trim()),
    minlen: (value, n) => value.trim().length >= Number(n),
  };

  const MESSAGES = {
    required: 'This field is required.',
    email: 'Enter a valid email address.',
    phone: 'Enter a valid phone number.',
    minlen: 'Please provide a little more detail.',
    consent: 'Please accept the privacy policy to continue.',
  };

  /* ========================================================================
     02. FIELD HANDLING
     ======================================================================== */
  function setError(input, message) {
    const field = input.closest('.field') || input.closest('.checkbox');
    if (!field) return;

    field.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');

    const slot = field.querySelector('.field__error');
    if (slot) {
      slot.textContent = message;
      // Give the input a programmatic link to its message.
      if (!slot.id) slot.id = `${input.name || 'field'}-error`;
      input.setAttribute('aria-describedby', slot.id);
    }
  }

  function clearError(input) {
    const field = input.closest('.field') || input.closest('.checkbox');
    if (!field) return;

    field.classList.remove('has-error');
    input.removeAttribute('aria-invalid');

    const slot = field.querySelector('.field__error');
    if (slot) slot.textContent = '';
  }

  /** Validates one control against its data-validate attribute. */
  function validateField(input) {
    // Consent checkboxes are a special case.
    if (input.type === 'checkbox') {
      if (input.required && !input.checked) {
        setError(input, MESSAGES.consent);
        return false;
      }
      clearError(input);
      return true;
    }

    const rules = (input.dataset.validate || '').split('|').filter(Boolean);
    const value = input.value;

    for (const rule of rules) {
      const [name, arg] = rule.split(':');
      const check = RULES[name];
      if (!check) continue;

      // Optional fields only validate their format once filled in.
      if (name !== 'required' && value.trim() === '') continue;

      if (!check(value, arg)) {
        setError(input, MESSAGES[name] || 'Please check this field.');
        return false;
      }
    }

    clearError(input);
    return true;
  }

  function validateForm(form) {
    const inputs = $$('[data-validate], [required]', form);
    let firstInvalid = null;

    inputs.forEach((input) => {
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    return !firstInvalid;
  }

  /** Live re-validation: clear on input, verify on blur. */
  function wireLiveValidation(form) {
    $$('[data-validate], [required]', form).forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        const field = input.closest('.field') || input.closest('.checkbox');
        if (field?.classList.contains('has-error')) validateField(input);
      });
      if (input.type === 'checkbox') {
        input.addEventListener('change', () => validateField(input));
      }
    });
  }

  /* ========================================================================
     STATUS MESSAGING
     ======================================================================== */
  const ICON_OK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m9 11 3 3L22 4"/></svg>';
  const ICON_ERR =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/></svg>';

  function showStatus(form, type, message) {
    const box = form.querySelector('.form-status');
    if (!box) return;

    box.className = `form-status is-visible form-status--${type}`;
    box.innerHTML = `${type === 'ok' ? ICON_OK : ICON_ERR}<span>${message}</span>`;
    box.setAttribute('role', type === 'ok' ? 'status' : 'alert');
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function hideStatus(form) {
    const box = form.querySelector('.form-status');
    box?.classList.remove('is-visible');
  }

  /* ========================================================================
     SUBMISSION
     ======================================================================== */
  async function submit(payload) {
    if (!ENDPOINT) {
      // No backend configured — log the payload and simulate a round trip.
      console.info('[Tritech] Form payload ready to send:', payload);
      return new Promise((resolve) => setTimeout(resolve, 1100));
    }

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return response.json();
  }

  /* ========================================================================
     03. CONTACT FORM
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    wireLiveValidation(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideStatus(form);

      // Honeypot: bots fill hidden fields, humans never see them.
      if (form.querySelector('[name="company_website"]')?.value) return;

      if (!validateForm(form)) {
        showStatus(form, 'err', 'Please correct the highlighted fields and try again.');
        return;
      }

      const button = form.querySelector('[type="submit"]');
      const originalLabel = button.innerHTML;
      button.classList.add('is-loading');
      button.disabled = true;
      button.innerHTML = 'Sending…';

      try {
        await submit(Object.fromEntries(new FormData(form)));

        showStatus(
          form,
          'ok',
          'Thank you — your message has been received. Our team will respond within one business hour during office hours.'
        );
        form.reset();
        $$('.field.has-error', form).forEach((f) =>
          f.classList.remove('has-error')
        );
      } catch (error) {
        console.error('[Tritech] Submission failed:', error);
        showStatus(
          form,
          'err',
          'We could not send your message. Please call +88-02-48311705 or email info@tritechce.com.'
        );
      } finally {
        button.classList.remove('is-loading');
        button.disabled = false;
        button.innerHTML = originalLabel;
      }
    });
  }

  /* ========================================================================
     04. NEWSLETTER FORM
     ======================================================================== */
  function initNewsletter() {
    $$('.newsletter__form').forEach((form) => {
      const input = form.querySelector('input[type="email"]');
      const note = form.parentElement.querySelector('.newsletter__note');
      if (!input) return;

      const originalNote = note?.textContent || '';

      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!RULES.email(input.value)) {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          if (note) {
            note.textContent = 'Please enter a valid email address.';
            note.style.color = '#dc2626';
          }
          return;
        }

        input.removeAttribute('aria-invalid');
        const button = form.querySelector('button');
        const label = button.innerHTML;
        button.disabled = true;
        button.innerHTML = 'Subscribing…';

        try {
          await submit({ type: 'newsletter', email: input.value });
          if (note) {
            note.textContent = 'You are subscribed. Thank you for joining us.';
            note.style.color = 'var(--success)';
          }
          form.reset();
        } catch (error) {
          console.error('[Tritech] Newsletter failed:', error);
          if (note) {
            note.textContent = 'Subscription failed. Please try again shortly.';
            note.style.color = '#dc2626';
          }
        } finally {
          button.disabled = false;
          button.innerHTML = label;
          setTimeout(() => {
            if (note) {
              note.textContent = originalNote;
              note.style.color = '';
            }
          }, 6000);
        }
      });
    });
  }

  /* ========================================================================
     05. PREFILL FROM QUERY STRING
     Product cards link through as contact.html?product=…&subject=…
     ======================================================================== */
  function initPrefill() {
    const params = new URLSearchParams(window.location.search);
    const product = params.get('product');
    const subject = params.get('subject');
    if (!product && !subject) return;

    const subjectField = document.getElementById('subject');
    const messageField = document.getElementById('message');

    if (subjectField && subject) {
      const match = Array.from(subjectField.options).find(
        (o) => o.value === subject
      );
      if (match) subjectField.value = subject;
    }

    if (product) {
      if (subjectField && !subject) {
        const quote = Array.from(subjectField.options).find(
          (o) => o.value === 'Product Quotation'
        );
        if (quote) subjectField.value = 'Product Quotation';
      }
      if (messageField && !messageField.value) {
        messageField.value = `I would like a quotation for: ${product}\n\nQuantity required: \nRequired by: `;
      }
      // Bring the form into view so the intent is obvious on arrival.
      document
        .getElementById('contactForm')
        ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  /* ========================================================================
     06. BOOT
     ======================================================================== */
  function boot() {
    initContactForm();
    initNewsletter();
    initPrefill();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();