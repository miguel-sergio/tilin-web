/* Tilín landing page: dashboard tabs and waitlist form logic */

// Paste here the Google Apps Script web app URL (ends in /exec)
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxOq50NzcjzLJ5zQFfGUwGfxMze5vG7nkiv4KWYU6aJ5bwL5Fqo2cTsK2ju-TpSJ-rb/exec';

const CONTACT_EMAIL = 'miguelsergiotech@gmail.com';
const REQUEST_TIMEOUT_MS = 15000;

(function () {
  const form = document.getElementById('waitlist-form');
  if (!form) return;

  const submitBtn = document.getElementById('submit-btn');
  const errorBox = document.getElementById('form-error');
  const successBox = document.getElementById('form-success');
  const loadedAt = Date.now();

  const REQUIRED = {
    local: 'Escribe el nombre del local.',
    zona: 'Escribe la ciudad o zona.',
    contacto: 'Déjanos un teléfono o un email.',
    consent: 'Marca la casilla para que podamos contactarte.'
  };

  function setFieldError(name, message) {
    const input = form.elements[name];
    const field = input.closest('.field');
    let msg = field.querySelector('.field-msg');
    if (message) {
      field.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'field-msg';
        msg.id = name + '-msg';
        field.appendChild(msg);
        input.setAttribute('aria-describedby', msg.id);
      }
      msg.textContent = message;
    } else {
      field.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
      if (msg) msg.remove();
    }
  }

  function isValidContact(value) {
    const v = value.trim();
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    const phone = v.replace(/[\s().-]/g, '').match(/^\+?\d{9,15}$/);
    return email || !!phone;
  }

  function validate() {
    let firstInvalid = null;
    Object.keys(REQUIRED).forEach(function (name) {
      const input = form.elements[name];
      let message = '';
      if (input.type === 'checkbox') {
        if (!input.checked) message = REQUIRED[name];
      } else if (!input.value.trim()) {
        message = REQUIRED[name];
      } else if (name === 'contacto' && !isValidContact(input.value)) {
        message = 'Revisa el teléfono o el email.';
      }
      setFieldError(name, message);
      if (message && !firstInvalid) firstInvalid = input;
    });
    return firstInvalid;
  }

  // Clear the error of a field as soon as the user fixes it
  Object.keys(REQUIRED).forEach(function (name) {
    const input = form.elements[name];
    input.addEventListener(input.type === 'checkbox' ? 'change' : 'input', function () {
      if (input.closest('.field').classList.contains('invalid')) validate();
    });
  });

  function showError() {
    errorBox.innerHTML = 'No se ha podido enviar. Prueba de nuevo o escríbenos a ' +
      '<a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.';
    errorBox.hidden = false;
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? 'Enviando...' : 'Apuntarme';
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    errorBox.hidden = true;

    const firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // Honeypot filled: pretend it worked and do nothing
    if (form.elements.website.value) {
      form.hidden = true;
      successBox.hidden = false;
      return;
    }

    if (!SCRIPT_URL.startsWith('https://')) {
      console.error('SCRIPT_URL is not set in js/main.js');
      showError();
      return;
    }

    const data = new URLSearchParams(new FormData(form));
    data.set('elapsed_ms', String(Date.now() - loadedAt));

    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);

    setLoading(true);
    try {
      // urlencoded body = "simple" CORS request (no preflight), which Apps Script accepts
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        body: data,
        signal: controller.signal
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error || 'Unknown error');

      form.hidden = true;
      successBox.hidden = false;
      successBox.focus();
    } catch (err) {
      console.error('Form submit failed:', err);
      showError();
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  });
})();

/* Dashboard carousel: circular, centre slide sharp, side slides blurred behind */
(function () {
  const root = document.getElementById('panel-carousel');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('.carousel-slide'));
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  const label = document.querySelector('.carousel-label');
  const n = slides.length;
  let current = 0;

  function mod(i) { return (i + n) % n; }

  function render() {
    slides.forEach(function (slide, i) {
      slide.classList.remove('is-active', 'is-prev', 'is-next');
      if (i === current) slide.classList.add('is-active');
      else if (i === mod(current - 1)) slide.classList.add('is-prev');
      else if (i === mod(current + 1)) slide.classList.add('is-next');
      slide.setAttribute('tabindex', i === current ? '0' : '-1');
      slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    dots.forEach(function (dot, i) { dot.setAttribute('aria-current', i === current ? 'true' : 'false'); });
    if (label) label.textContent = slides[current].dataset.label;
  }

  function goTo(i) { current = mod(i); render(); }

  // Side slides move to the centre instead of opening the image
  slides.forEach(function (slide, i) {
    slide.addEventListener('click', function (e) {
      if (dragged || i !== current) {
        e.preventDefault();
        if (!dragged) goTo(i);
      }
    });
  });

  dots.forEach(function (dot, i) { dot.addEventListener('click', function () { goTo(i); }); });
  root.querySelector('.carousel-prev').addEventListener('click', function () { goTo(current - 1); });
  root.querySelector('.carousel-next').addEventListener('click', function () { goTo(current + 1); });

  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
  });

  // Swipe (touch and mouse drag)
  let startX = null;
  let dragged = false;
  root.addEventListener('pointerdown', function (e) { startX = e.clientX; dragged = false; });
  window.addEventListener('pointermove', function (e) {
    if (startX !== null && Math.abs(e.clientX - startX) > 10) dragged = true;
  });
  window.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
    setTimeout(function () { dragged = false; }, 0);
  });
  window.addEventListener('pointercancel', function () { startX = null; dragged = false; });

  render();
})();
