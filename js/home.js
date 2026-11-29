/* StudyVerse - home page registration form (owner: AMEENA)
   Validates the form, SAVES each registration in the browser's Local Storage (key "sv-registrations")
   and DISPLAYS the saved registrations in a table under the form - hidden from visitors, shown at home.html#saved (course requirement:
   forms must be functional and store the submitted data in Local or Session Storage).
   It is still front-end only: data stays in this browser and is never sent to a server -
   say this on the Overview page under Ethical & Legal Considerations. */
(function () {
  const form = document.getElementById('registration-form');
  if (!form) return;
  const KEY = 'sv-registrations';

  const rules = {
    firstName: { test: v => v.trim().length >= 3, msg: 'First name must be at least 3 characters.' },
    lastName:  { test: v => v.trim().length >= 3, msg: 'Last name must be at least 3 characters.' },
    mobile:    { test: v => /^\d{8}$/.test(v.trim()), msg: 'Mobile number must be exactly 8 digits (numbers only).' },
    email:     { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: 'Enter a valid email, for example name@example.com.' }
  };

  /* ---------- storage ---------- */
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(d) ? d : []; }
    catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }

  /* ---------- validation ---------- */
  function check(id) {
    const input = document.getElementById(id);
    const feedback = document.getElementById(id + 'Error');
    const ok = rules[id].test(input.value);
    input.classList.toggle('is-valid', ok);
    input.classList.toggle('is-invalid', !ok);
    feedback.textContent = ok ? '' : rules[id].msg;
    return ok;
  }
  Object.keys(rules).forEach(id => {
    document.getElementById(id).addEventListener('blur', () => check(id));
    document.getElementById(id).addEventListener('input', () => {
      if (document.getElementById(id).classList.contains('is-invalid')) check(id);
    });
  });

  /* ---------- display the saved registrations ---------- */
  const body = document.getElementById('regBody');
  const table = document.getElementById('regTable');
  const empty = document.getElementById('regEmpty');
  const count = document.getElementById('regCount');
  const clearBtn = document.getElementById('clearRegs');

  function fmt(iso) {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function cell(text) { const td = document.createElement('td'); td.textContent = text; return td; }   // textContent: user text can never inject HTML

  function render() {
    const list = load();
    body.textContent = '';
    list.forEach(function (r, i) {
      const tr = document.createElement('tr');
      tr.appendChild(cell(String(i + 1)));
      tr.appendChild(cell(r.firstName + ' ' + r.lastName));
      tr.appendChild(cell(r.mobile));
      tr.appendChild(cell(r.email));
      tr.appendChild(cell(fmt(r.date)));
      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline-brand btn-sm';
      btn.textContent = 'Remove';
      btn.setAttribute('aria-label', 'Remove ' + r.firstName + ' ' + r.lastName);
      btn.addEventListener('click', function () { save(load().filter(x => x.id !== r.id)); render(); });
      td.appendChild(btn);
      tr.appendChild(td);
      body.appendChild(tr);
    });
    table.hidden = !list.length;
    empty.hidden = list.length > 0;
    clearBtn.hidden = !list.length;
    count.textContent = list.length;
  }
  clearBtn.addEventListener('click', function () {
    if (confirm('Remove all saved registrations from this browser?')) { save([]); render(); }
  });

  /* ---------- submit ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const message = document.getElementById('form-message');
    const allValid = Object.keys(rules).map(check).every(Boolean); // check every field, don't stop at first error
    if (!allValid) {
      message.className = 'text-danger';
      message.textContent = 'Please fix the highlighted fields and try again.';
      return;
    }
    const record = {
      id: Date.now(),
      firstName: document.getElementById('firstName').value.trim(),
      lastName: document.getElementById('lastName').value.trim(),
      mobile: document.getElementById('mobile').value.trim(),
      email: document.getElementById('email').value.trim(),
      date: new Date().toISOString()
    };
    const list = load();
    if (list.some(r => r.email.toLowerCase() === record.email.toLowerCase())) {
      const input = document.getElementById('email');
      input.classList.remove('is-valid');
      input.classList.add('is-invalid');
      document.getElementById('emailError').textContent = 'This email is already registered.';
      message.className = 'text-danger';
      message.textContent = 'This email is already registered.';
      return;
    }
    list.push(record);
    if (!save(list)) {
      message.className = 'text-danger';
      message.textContent = 'Sorry, your browser blocked saving (private mode?). Please try a normal window.';
      return;
    }
    render();
    message.className = 'text-success';
    message.textContent = 'Welcome to StudyVerse, ' + record.firstName + '! Your registration was saved.';
    form.reset();
    form.querySelectorAll('.form-control').forEach(i => i.classList.remove('is-valid'));
    if (window.svAuth) window.svAuth.login(record.firstName, true);   // shows the welcome message (js/auth.js)
  });

  render();

  /* The saved-registrations table is hidden from normal visitors (it holds other people's details).
     To view the stored data (instructor / testing) open home.html#saved */
  const box = document.getElementById('registrations');
  function syncSaved() {
    if (!box) return;
    const show = location.hash === '#saved';
    box.hidden = !show;
    if (show) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  syncSaved();
  window.addEventListener('hashchange', syncSaved);
})();
