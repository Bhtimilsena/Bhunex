(function () {
  'use strict';

  // WhatsApp number in international format (no +, spaces or dashes)
  const WHATSAPP_NUMBER = '61420717327';

  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const form = document.getElementById('contact-form');
  const yearEl = document.getElementById('year');

  // Footer year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Header background on scroll
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  if (navToggle && navLinks) {
    const setMenu = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navLinks.classList.toggle('open', open);
    };
    navToggle.addEventListener('click', () => {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.querySelectorAll('a').forEach((link) =>
      link.addEventListener('click', () => setMenu(false))
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // Contact form -> WhatsApp
  if (form) {
    const fields = {
      name: form.elements['name'],
      email: form.elements['email'],
      service: form.elements['service'],
      message: form.elements['message'],
    };

    const setError = (key, text) => {
      const input = fields[key];
      const wrapper = input.closest('.field');
      const errEl = form.querySelector(`[data-error-for="${key}"]`);
      if (wrapper) wrapper.classList.toggle('invalid', Boolean(text));
      if (errEl) errEl.textContent = text || '';
    };

    const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const validate = () => {
      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const message = fields.message.value.trim();
      let valid = true;

      setError('name', '');
      setError('email', '');
      setError('message', '');

      if (!name) { setError('name', 'Please enter your name.'); valid = false; }
      if (email && !isValidEmail(email)) { setError('email', 'Please enter a valid email address.'); valid = false; }
      if (!message) { setError('message', 'Please write a short message.'); valid = false; }
      return valid;
    };

    // Clear errors as the user types
    form.addEventListener('input', (e) => {
      if (e.target.name) setError(e.target.name, '');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) return;

      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const service = fields.service.value;
      const message = fields.message.value.trim();

      const lines = [
        'Hello Bhunex, I visited your website.',
        '',
        `*Name:* ${name}`,
        email ? `*Email:* ${email}` : null,
        `*Interested in:* ${service}`,
        '',
        '*Message:*',
        message,
      ].filter((line) => line !== null);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      // Open WhatsApp (app on mobile, WhatsApp Web on desktop) with the message pre-filled
      const win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;

      form.reset();
    });
  }

  // ---- Google reviews ----
  // Paste your Google Business review link below (leave '' to hide the button).
  const GOOGLE_REVIEW_URL = '';
  // Add reviews here as { name, rating, text }. Use only real reviews.
  const REVIEWS = [];

  const grid = document.getElementById('reviews-grid');
  const reviewLink = document.getElementById('review-link');
  if (grid && REVIEWS.length) {
    grid.innerHTML = '';
    REVIEWS.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'review-card';
      const stars = document.createElement('div');
      stars.className = 'stars';
      stars.setAttribute('aria-label', `${r.rating} out of 5 stars`);
      stars.textContent = '\u2605'.repeat(Math.round(r.rating)) + '\u2606'.repeat(5 - Math.round(r.rating));
      const text = document.createElement('p');
      text.textContent = r.text;
      const name = document.createElement('strong');
      name.textContent = r.name;
      card.append(stars, text, name);
      grid.appendChild(card);
    });
  }
  if (reviewLink && GOOGLE_REVIEW_URL) {
    reviewLink.href = GOOGLE_REVIEW_URL;
    reviewLink.hidden = false;
  }

  // ---- Services: expandable cards ----
  document.querySelectorAll('[data-service-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      const icon = btn.querySelector('.toggle-icon');
      if (icon) icon.textContent = open ? '−' : '+';
      if (panel) panel.hidden = !open;
    });
  });

  // ---- Services CTAs: pre-select the enquiry form's "I am interested in" field ----
  document.querySelectorAll('a[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      if (form && form.elements['service']) form.elements['service'].value = link.dataset.service;
    });
  });

  // Links from other pages (e.g. "./?service=Book%20a%20Consultation#contact") pre-select the same field
  if (form && form.elements['service']) {
    const requested = new URLSearchParams(window.location.search).get('service');
    const select = form.elements['service'];
    if (requested && [...select.options].some((o) => o.value === requested)) select.value = requested;
  }

  // ---- Careers: application form with resume / cover letter, sent to /api/careers (Cloudflare Pages Function) ----
  const careersForm = document.getElementById('careers-form');
  if (careersForm) {
    const CAREERS_EMAIL = 'Bhupeen123@gmail.com';
    const MAX_FILE_BYTES = 5 * 1024 * 1024;
    const ALLOWED_EXT = /\.(pdf|docx?)$/i;
    const cf = careersForm.elements;
    const submitBtn = careersForm.querySelector('button[type="submit"]');
    const statusEl = careersForm.querySelector('.form-status');
    const showError = (key, text) => {
      const errEl = careersForm.querySelector(`[data-error-for="${key}"]`);
      const wrapper = cf[key] && cf[key].closest('.field');
      if (wrapper) wrapper.classList.toggle('invalid', Boolean(text));
      if (errEl) errEl.textContent = text || '';
    };
    const setStatus = (type, html) => {
      if (!statusEl) return;
      statusEl.hidden = !html;
      statusEl.className = `form-status${type ? ` is-${type}` : ''}`;
      statusEl.innerHTML = html || '';
    };
    const checkFile = (key, required) => {
      const file = cf[key].files && cf[key].files[0];
      if (!file) return required ? 'Please attach your resume.' : '';
      if (!ALLOWED_EXT.test(file.name)) return 'Please upload a PDF or Word document.';
      if (file.size > MAX_FILE_BYTES) return 'This file is larger than 5 MB.';
      return '';
    };
    careersForm.addEventListener('input', (e) => { if (e.target.name) showError(e.target.name, ''); });
    careersForm.addEventListener('change', (e) => {
      if (e.target.type === 'file') showError(e.target.name, checkFile(e.target.name, false));
    });

    // Area / level shortcuts elsewhere on the page pre-select the form
    document.querySelectorAll('[data-career-area], [data-career-level]').forEach((link) => {
      link.addEventListener('click', () => {
        if (link.dataset.careerArea) cf['area'].value = link.dataset.careerArea;
        if (link.dataset.careerLevel) cf['level'].value = link.dataset.careerLevel;
      });
    });

    careersForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = cf['name'].value.trim();
      const email = cf['email'].value.trim();
      const linkedin = cf['linkedin'].value.trim();
      const message = cf['message'].value.trim();
      let ok = true;
      ['name', 'email', 'linkedin', 'message', 'resume', 'coverLetter'].forEach((k) => showError(k, ''));
      setStatus('', '');
      if (!name) { showError('name', 'Please enter your name.'); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'Please enter a valid email address.'); ok = false; }
      if (linkedin && !/^https?:\/\/\S+$/i.test(linkedin)) { showError('linkedin', 'Please enter a full link starting with https://'); ok = false; }
      if (!message) { showError('message', 'Please tell us a little about yourself.'); ok = false; }
      const resumeErr = checkFile('resume', true);
      const coverErr = checkFile('coverLetter', false);
      if (resumeErr) { showError('resume', resumeErr); ok = false; }
      if (coverErr) { showError('coverLetter', coverErr); ok = false; }
      if (!ok) {
        const firstInvalid = careersForm.querySelector('.field.invalid input, .field.invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const label = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      try {
        const res = await fetch(careersForm.action, { method: 'POST', body: new FormData(careersForm), headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'send-failed');
        careersForm.reset();
        setStatus('success', `<strong>Thank you, ${name.replace(/[<>&"]/g, '')}!</strong> Your application has been sent. We&rsquo;ll be in touch when a suitable opportunity comes up.`);
      } catch (err) {
        const msg = err && err.message && err.message !== 'send-failed' && !/fetch|network|json/i.test(err.message) ? err.message : 'Sorry, your application could not be sent right now.';
        setStatus('error', `${msg.replace(/[<>&"]/g, '')} Please try again, or email your resume to <a href="mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent('Careers enquiry')}">${CAREERS_EMAIL}</a>.`);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = label;
      }
    });
  }

  // ---- Bhunex AI greeting: pops up 1 second after every visit, hidden as soon as the visitor scrolls ----
  const greet = document.getElementById('ai-greet');
  const greetClose = document.getElementById('ai-greet-close');
  if (greet) {
    const showTimer = setTimeout(() => { greet.hidden = false; }, 1000);
    // Scrolling down hides the greeting straight away (the WhatsApp button stays)
    const hideOnScroll = () => {
      if (window.scrollY > 20) {
        clearTimeout(showTimer);
        greet.hidden = true;
        window.removeEventListener('scroll', hideOnScroll);
      }
    };
    window.addEventListener('scroll', hideOnScroll, { passive: true });

    if (greetClose) {
      greetClose.addEventListener('click', () => {
        clearTimeout(showTimer);
        greet.hidden = true;
      });
    }
  }

  // ---- Logo: clicking "Bhunex" (header or footer) scrolls back to the top of the page ----
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    });
  });

})();
