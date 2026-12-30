/* NuLimitz lead forms and mobile menu.
   The FormSubmit endpoint lives here so it is easy to swap. */
(function () {
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/8148cbb91abef637f53a823d487429e0';
  var RETRY_MSG = 'Sorry, that did not send. Please try again or email hello@nulimitz.com.';

  function source() {
    var p = new URLSearchParams(location.search);
    var utm = p.get('utm_source');
    if (utm) return 'utm:' + utm + (p.get('utm_medium') ? ' / ' + p.get('utm_medium') : '');
    if (document.referrer) {
      try { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) return h; } catch (e) {}
    }
    return 'direct';
  }
  function digits(v) { return (v || '').replace(/\D/g, ''); }
  function setErr(input, msg) {
    var box = input.parentNode.querySelector('.err');
    if (box) box.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function succeeded(body) {
    return !!(body && (body.success === true || body.success === 'true'));
  }
  function honeyValue(form) {
    var honey = form.elements['_honey'];
    return honey ? String(honey.value || '') : '';
  }
  function ensureHoney(form) {
    if (form.elements['_honey']) return;
    var wrap = document.createElement('div');
    wrap.className = 'hp';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<label>Leave blank<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label>';
    form.appendChild(wrap);
  }
  function postLead(payload) {
    return fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (body) {
        if (!succeeded(body)) throw new Error('submit failed');
        return body;
      }, function () {
        throw new Error('submit failed');
      });
    });
  }
  function showDone(form, done) {
    form.hidden = true;
    if (!done) return;
    done.hidden = false;
    done.setAttribute('tabindex', '-1');
    done.focus({ preventScroll: true });
  }
  function showFail(form, btn) {
    if (btn) btn.disabled = false;
    var st = form.querySelector('.form-status');
    if (st) st.textContent = RETRY_MSG;
  }
  function tracking(form) {
    return {
      page: location.pathname,
      source: source(),
      submitted_at: new Date().toISOString(),
      _template: 'table',
      _honey: honeyValue(form)
    };
  }

  document.querySelectorAll('form.lead').forEach(function (form) {
    form.setAttribute('novalidate', '');
    ensureHoney(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements['name'];
      var phone = form.elements['phone'];
      var type = form.elements['business_type'];
      var ok = true;
      if (!name.value.trim()) { setErr(name, 'Please enter your name.'); ok = false; } else setErr(name, '');
      var d = digits(phone.value);
      if (d.length === 11 && d[0] === '1') d = d.slice(1);
      if (!phone.value.trim()) { setErr(phone, 'Please enter your phone number.'); ok = false; }
      else if (d.length !== 10) { setErr(phone, 'Please enter a 10 digit phone number.'); ok = false; }
      else setErr(phone, '');
      if (!type.value) { setErr(type, 'Please choose your business type.'); ok = false; } else setErr(type, '');
      if (!ok) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
      if (honeyValue(form)) return;

      var lead = tracking(form);
      lead.name = name.value.trim();
      lead.phone = phone.value.trim();
      lead.business_type = type.value;
      lead._subject = 'New NuLimitz lead: ' + type.value;

      var done = form.parentNode.querySelector('.lead-done');
      var btn = form.querySelector('button[type="submit"]');
      var st = form.querySelector('.form-status');
      if (st) st.textContent = '';
      if (btn) btn.disabled = true;
      postLead(lead)
        .then(function () { showDone(form, done); })
        .catch(function () { showFail(form, btn); });
    });
    form.addEventListener('input', function (ev) {
      if (ev.target.getAttribute('aria-invalid') === 'true') setErr(ev.target, '');
    });
  });

  document.querySelectorAll('form.quote').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.setAttribute('action', FORM_ENDPOINT);
    form.setAttribute('method', 'post');
    ensureHoney(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements['name'];
      var business = form.elements['business'];
      var email = form.elements['email'];
      var phone = form.elements['phone'];
      var service = form.elements['service'];
      var message = form.elements['message'];
      var ok = true;
      function need(input, msg) {
        if (!input) return;
        if (!String(input.value || '').trim()) { input.setAttribute('aria-invalid', 'true'); ok = false; }
        else input.setAttribute('aria-invalid', 'false');
      }
      need(name, 'name');
      need(business, 'business');
      need(email, 'email');
      need(service, 'service');
      if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.setAttribute('aria-invalid', 'true');
        ok = false;
      }
      if (!ok) {
        var bad = form.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        var st0 = form.querySelector('.form-status');
        if (st0) st0.textContent = 'Please fill in the required fields and try again.';
        return;
      }
      if (honeyValue(form)) return;

      var lead = tracking(form);
      lead.name = name.value.trim();
      lead.business = business.value.trim();
      lead.email = email.value.trim();
      lead.phone = phone ? phone.value.trim() : '';
      lead.service = service.value;
      lead.message = message ? message.value.trim() : '';
      lead.business_type = service.value || 'AI Automation';
      lead._subject = 'New NuLimitz lead: ' + lead.business_type;

      var done = document.getElementById('thanks') || form.parentNode.querySelector('.thanks');
      var btn = form.querySelector('button[type="submit"]');
      var st = form.querySelector('.form-status');
      if (st) st.textContent = '';
      if (btn) btn.disabled = true;
      postLead(lead)
        .then(function () { showDone(form, done); })
        .catch(function () { showFail(form, btn); });
    });
    form.addEventListener('input', function (ev) {
      if (ev.target.getAttribute('aria-invalid') === 'true') ev.target.setAttribute('aria-invalid', 'false');
    });
  });

  var h = document.querySelector('header.site') || document.querySelector('header');
  var b = h && h.querySelector('.menu');
  if (b) {
    b.addEventListener('click', function () {
      var open = h.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }
})();

/* Keep the sticky Free quote bar out of the way while the hero quote form is on screen. */
(function () {
  var bar = document.querySelector('.mobar');
  var hero = document.querySelector('.lhero');
  if (!bar || !hero) return;
  function update() {
    if (window.innerWidth > 768) { bar.classList.remove('wait'); return; }
    var r = hero.getBoundingClientRect();
    bar.classList.toggle('wait', r.bottom > window.innerHeight - 40);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
