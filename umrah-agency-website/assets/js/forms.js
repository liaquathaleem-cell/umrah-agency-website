/*
 * Forms: checking, sending, and every state a form can be in.
 *
 *   idle     ready to fill in
 *   invalid  one or more answers need attention
 *   loading  sending, the button is locked so nothing is sent twice
 *   error    not sent, answers are kept and the visitor can try again
 *   ready    no form service is set in config.js, so the visitor sends by WhatsApp or email
 *   success  the form service accepted the message
 *
 * The current state is written on the form as data-state="...", so CSS can use it.
 * To change a state from other code: UA.forms.setState(form, 'loading')
 */
(() => {
  'use strict';
  const { $, $$, icon, config } = UA;
  const TRIP_KEY = 'ua-trip';
  const TRIP_FIELDS = ['airport', 'date', 'category', 'nights', 'travellers'];

  /* ---------- Trip answers follow the visitor between pages until the tab closes. Names and contacts are never stored. ---------- */
  const trip = {
    read() {
      try {
        return JSON.parse(sessionStorage.getItem(TRIP_KEY)) || {};
      } catch {
        return {};
      }
    },
    save(name, value) {
      try {
        sessionStorage.setItem(TRIP_KEY, JSON.stringify({ ...trip.read(), [name]: value }));
      } catch {
        /* storage is blocked: the forms still work */
      }
    },
  };

  /* ---------- Checking one answer ---------- */
  const today = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  };

  function problemWith(field) {
    const value = field.value.trim();
    if (field.type === 'checkbox') return field.required && !field.checked ? 'Tick this box to continue.' : '';
    if (field.type === 'date' && (field.validity.badInput || (value && value < today()))) {
      return 'Choose a date from today onward.';
    }
    if (!value) return field.required ? field.dataset.need : '';
    if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(value)) return 'Enter an email like name@example.com.';
    if (field.type === 'tel' && !/^\+?\d{10,14}$/.test(value.replace(/[\s()-]/g, ''))) {
      return 'Enter a full number, like 0300 1234567.';
    }
    return '';
  }

  function check(field) {
    const problem = problemWith(field);
    const message = document.getElementById(`${field.id}-msg`);
    if (message) message.innerHTML = problem ? `${icon('alert')}<span>${problem}</span>` : '';
    if (problem) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !problem;
  }

  /* ---------- What the visitor wrote ---------- */
  const fieldsOf = (form) => $$('input, select, textarea', form).filter((f) => f.name !== '_gotcha');

  function answersOf(form) {
    const rows = fieldsOf(form)
      .filter((f) => f.type !== 'checkbox' && f.value.trim())
      .map((f) => [$(`label[for="${f.id}"]`, form).firstChild.textContent.trim(), f.value.trim()]);
    if (form.dataset.about) rows.unshift(['Package', form.dataset.about]);
    return rows;
  }
  const messageOf = (form) =>
    [form.dataset.title, ...answersOf(form).map(([label, value]) => `${label}: ${value}`)].join('\n');

  /* ---------- States ---------- */
  const notice = (type, text) =>
    `<div class="notice ${type}">${icon(type === 'ok' ? 'check' : 'alert', 'm')}<span>${text}</span></div>`;

  const sendButtons = (form) => {
    const text = messageOf(form);
    return `<a class="btn navy full" target="_blank" rel="noopener" href="${UA.whatsappLink(text)}">${icon('chat')}Send on WhatsApp</a>
      <a class="btn line full" href="${UA.emailLink(form.dataset.title, text)}">${icon('mail')}Send by email</a>`;
  };

  function setState(form, state, text = '') {
    const note = $('[data-note]', form);
    const button = $('button[type="submit"]', form);
    const finished = state === 'ready' || state === 'success';

    form.dataset.state = state;
    form.dataset.label ||= button.innerHTML;
    button.disabled = state === 'loading';
    button.toggleAttribute('aria-busy', state === 'loading');
    if (state === 'loading') button.setAttribute('aria-busy', 'true');
    button.innerHTML = state === 'loading' ? '<span class="spin"></span>Sending' : form.dataset.label;

    note.innerHTML = '';
    if (state === 'invalid') note.innerHTML = notice('err', text || 'Some answers need your attention.');
    if (state === 'error') {
      note.innerHTML =
        notice(
          'err',
          text || 'We could not send your message. Your answers are still here. Try again, or send them another way.',
        ) + `<div class="stack mt5">${sendButtons(form)}</div>`;
    }

    form.nextElementSibling?.matches('.done') && form.nextElementSibling.remove();
    form.hidden = finished;
    if (finished) form.after(resultPanel(form, state));
  }

  function resultPanel(form, state) {
    const review = form.dataset.form === 'review';
    const sent = state === 'success';
    const panel = document.createElement('div');
    panel.className = 'form done';
    panel.tabIndex = -1;
    panel.innerHTML = `${notice(
      'ok',
      sent
        ? `<strong>Your ${review ? 'review' : 'message'} is sent.</strong> Thank you. ${review ? '' : 'Our team will contact you.'}`
        : `<strong>Your ${review ? 'review' : 'message'} is ready.</strong> Nothing is sent yet. Choose how to send it.`,
    )}<dl></dl>${sent ? '' : sendButtons(form)}
      <button class="btn line full" type="button">${sent ? 'Send another' : 'Edit my answers'}</button>`;

    /* textContent, never innerHTML, so nothing a visitor types can run as code */
    answersOf(form).forEach(([label, value]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      $('dl', panel).append(dt, dd);
    });
    $('button', panel).addEventListener('click', () => {
      if (sent) form.reset();
      setState(form, 'idle');
      fieldsOf(form)[0].focus();
    });
    return panel;
  }

  /* ---------- Sending ---------- */
  async function send(form) {
    const data = new FormData(form);
    data.append('_subject', form.dataset.title);
    data.append('page', location.href);
    if (form.dataset.about) data.append('package', form.dataset.about);

    const response = await fetch(config.formEndpoint, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(config.formTimeout),
    });
    if (!response.ok) throw new Error(`The form service answered with ${response.status}`);
  }

  async function submit(form) {
    const wrong = fieldsOf(form).filter((field) => !check(field));
    if (wrong.length) {
      setState(
        form,
        'invalid',
        `${wrong.length === 1 ? 'One answer needs' : `${wrong.length} answers need`} your attention.`,
      );
      wrong[0].focus();
      return;
    }
    if (!navigator.onLine) {
      setState(form, 'invalid', 'You are offline. Your answers are still here. Connect to the internet and try again.');
      return;
    }
    if (config.formEndpoint) {
      setState(form, 'loading');
      try {
        await send(form);
        setState(form, 'success');
      } catch (error) {
        console.error('Form not sent:', error);
        setState(form, 'error');
        $('button[type="submit"]', form).focus();
        return;
      }
    } else {
      setState(form, 'ready');
    }
    const panel = form.nextElementSibling;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Start ---------- */
  $$('form[data-form]').forEach((form) => {
    const isSearch = form.dataset.form === 'finder';
    const saved = trip.read();
    form.noValidate = true; // our own messages replace the browser's

    fieldsOf(form).forEach((field) => {
      /* a package page keeps its own hotel category and duration */
      const isFixed = form.dataset.about && ['category', 'nights'].includes(field.name);
      const isTrip = TRIP_FIELDS.includes(field.name) && !isFixed;
      if (field.type === 'date') field.min = today();
      if (isTrip && saved[field.name]) {
        const before = field.value;
        field.value = saved[field.name];
        if (field.tagName === 'SELECT' && field.selectedIndex < 0) field.value = before;
      }
      field.addEventListener('blur', () => (field.value || field.hasAttribute('aria-invalid')) && check(field));
      field.addEventListener('input', () => field.hasAttribute('aria-invalid') && check(field));
      field.addEventListener('change', () => isTrip && trip.save(field.name, field.value));
    });

    form.addEventListener('submit', (e) => {
      if (isSearch) {
        /* the browser opens the packages page with the answers in the address */
        const wrong = fieldsOf(form).filter((field) => !check(field));
        if (wrong.length) {
          e.preventDefault();
          wrong[0].focus();
        } else fieldsOf(form).forEach((field) => trip.save(field.name, field.value));
        return;
      }
      e.preventDefault();
      if (form.dataset.state !== 'loading') submit(form);
    });
    if (!isSearch) form.dataset.state = 'idle';
  });

  UA.forms = { setState, check };
})();
