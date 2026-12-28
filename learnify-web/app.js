const API = 'http://localhost/Learnify';

const icons = {
  grid:'▦', users:'◉', calendar:'□', chart:'↗', bell:'♢', chat:'◌', book:'▤', attendance:'✓', profile:'○', logout:'↪'
};

const state = {
  session: JSON.parse(localStorage.getItem('learnify_session') || 'null'),
  role: 'Student',
  page: 'Overview'
};

const app = document.getElementById('app');

async function api(path, options = {}) {
  const response = await fetch(`${API}/${path}`, options);
  let data;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    throw new Error('The server returned an invalid response.');
  }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
}

function dateLabel() {
  return new Intl.DateTimeFormat('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' }).format(new Date());
}

function localDateInputValue() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function renderLogin() {
  app.innerHTML = `
    <main class="login-page">
      <section class="login-panel">
        <div class="login-card">
          <div class="brand"><span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6.5 12 3l9 3.5-9 3.5-9-3.5Z"/><path d="M6 8v6c2.8 2 8.2 2 12 0V8"/></svg></span>Learnify</div>
          <h1>Welcome back</h1>
          <p class="lead">Sign in to manage your learning workspace.</p>
          <form id="loginForm">
            <div class="field"><label for="email">Email address</label><input id="email" type="email" placeholder="name@learnify.edu" autocomplete="username" required></div>
            <div class="field"><label for="password">Password</label><div class="password-wrap"><input id="password" type="password" placeholder="Enter your password" autocomplete="current-password" required><button class="password-toggle" type="button" id="togglePassword" aria-label="Show password">◉</button></div></div>
            <div class="field"><label>Sign in as</label><div class="role-picker"><button type="button" class="role-option ${state.role==='Admin'?'active':''}" data-role="Admin">Admin</button><button type="button" class="role-option ${state.role==='Staff'?'active':''}" data-role="Staff">Staff</button><button type="button" class="role-option ${state.role==='Student'?'active':''}" data-role="Student">Student</button></div></div>
            <button class="primary-btn" type="submit">Sign in</button>
          </form>
        </div>
      </section>
      <section class="login-visual">
        <div></div>
        <div class="visual-copy"><h2>Everything you need, in one place.</h2><p>Manage users, classes, attendance, announcements and learning resources from one clean workspace.</p></div>
        <div class="mockup"><div class="mock-sidebar"></div><div class="mock-content"><div class="mock-top"></div><div class="mock-grid"><div class="mock-card"></div><div class="mock-card"></div><div class="mock-card"></div></div><div class="mock-chart"></div></div></div>
      </section>
    </main>`;

  document.querySelectorAll('.role-option').forEach(button => button.addEventListener('click', () => {
    state.role = button.dataset.role;
    document.querySelectorAll('.role-option').forEach(item => item.classList.toggle('active', item === button));
  }));

  document.getElementById('togglePassword').addEventListener('click', event => {
    const input = document.getElementById('password');
    input.type = input.type === 'password' ? 'text' : 'password';
    event.currentTarget.textContent = input.type === 'password' ? '◉' : '○';
  });

  document.getElementById('loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Signing in…';
    try {
      const data = await api('login.php', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:document.getElementById('email').value.trim(), password:document.getElementById('password').value, role:state.role})
      });
      if (!data.status) throw new Error(data.message || 'Invalid credentials');
      state.session = {user_id:data.user_id, role:data.role};
      localStorage.setItem('learnify_session', JSON.stringify(state.session));
      state.page = 'Overview';
      renderApp();
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
      button.textContent = 'Sign in';
    }
  });
}

function navItemsForRole(role) {
  if (role === 'Admin') return [['Overview','grid'],['Users','users'],['Announcements','bell'],['Events','calendar']];
  if (role === 'Staff') return [['Overview','grid'],['Attendance','attendance'],['Students','users'],['Messages','chat'],['Profile','profile']];
  return [['Overview','grid'],['Subjects','book'],['Materials','book'],['Announcements','bell'],['Notifications','bell'],['Profile','profile']];
}

function renderApp() {
  const session = state.session;
  if (!session) return renderLogin();
  const role = String(session.role || 'Student');
  const nav = navItemsForRole(role);
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand"><span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6.5 12 3l9 3.5-9 3.5-9-3.5Z"/><path d="M6 8v6c2.8 2 8.2 2 12 0V8"/></svg></span>Learnify</div>
        <nav class="nav-list">${nav.map(([label,icon]) => `<button class="nav-item ${state.page===label?'active':''}" data-page="${label}"><span class="nav-icon">${icons[icon]}</span>${label}</button>`).join('')}</nav>
        <div class="sidebar-footer"><div class="user-chip"><div class="avatar">${escapeHtml(role.charAt(0))}</div><div><strong>${escapeHtml(role)} account</strong><span>ID ${escapeHtml(session.user_id)}</span></div></div><button id="logout" class="logout">Sign out</button></div>
      </aside>
      <main class="main">
        <header class="topbar"><div style="display:flex;align-items:center"><button class="icon-btn mobile-menu" id="mobileMenu">☰</button><h2>${escapeHtml(state.page)}</h2></div><div class="top-actions"><button class="icon-btn" title="Notifications">${icons.bell}</button><div class="avatar">${escapeHtml(role.charAt(0))}</div></div></header>
        <div class="content" id="content"><div class="empty">Loading workspace…</div></div>
      </main>
    </div>`;

  document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
    state.page = button.dataset.page;
    document.getElementById('sidebar').classList.remove('open');
    renderApp();
  }));
  document.getElementById('logout').addEventListener('click', () => {
    localStorage.removeItem('learnify_session'); state.session = null; state.page = 'Overview'; renderLogin();
  });
  document.getElementById('mobileMenu').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
  loadPage(role);
}

function pageHeader(title, subtitle) {
  return `<div class="welcome"><div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></div><div class="date-chip">${dateLabel()}</div></div>`;
}

async function loadPage(role) {
  const target = document.getElementById('content');
  try {
    if (role === 'Admin') await loadAdmin(target);
    else if (role === 'Staff') await loadStaff(target);
    else await loadStudent(target);
  } catch (error) {
    target.innerHTML = `<div class="empty">Could not load this page.<br><span>${escapeHtml(error.message)}</span></div>`;
  }
}

async function loadAdmin(target) {
  if (state.page === 'Users') {
    const data = await api('get_users.php', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({})});
    renderAdminUsers(target, data.users || []);
    return;
  }
  if (state.page === 'Events') {
    const data = await api('get_events.php');
    renderAdminEvents(target, data.events || []);
    return;
  }
  if (state.page === 'Announcements') {
    const data = await api('get_announcements.php');
    target.innerHTML = pageHeader('Announcements','Messages sent across the school') + renderListPanel(data.announcements||[], 'title', 'created_at', 'No announcements');
    return;
  }

  const [stats, users, announcements, events] = await Promise.all([
    api('get_admin_dashboard_stats.php'), api('get_users.php',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}), api('get_announcements.php'), api('get_events.php')
  ]);
  target.innerHTML = pageHeader('Good day, Admin','Here is what is happening in your school today.') + `
    <div class="stats-grid">
      ${statCard('Total students',stats.total_students,'users','blue')}${statCard('Staff members',stats.total_staff,'profile','green')}${statCard('Upcoming events',stats.total_events,'calendar','orange')}${statCard('Attendance records',stats.total_attendance,'attendance','purple')}
    </div>
    <div class="dashboard-grid">
      <div class="panel"><div class="panel-head"><h3>Recent users</h3><button data-nav="Users">View all</button></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Class / Subject</th></tr></thead><tbody>${(users.users||[]).slice(0,5).map(user=>`<tr><td><strong>${escapeHtml(user.full_name)}</strong></td><td><span class="badge ${escapeHtml(String(user.role).toLowerCase())}">${escapeHtml(user.role)}</span></td><td>${escapeHtml(user.class_name||user.subject||'—')}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="panel"><div class="panel-head"><h3>Announcements</h3><button data-nav="Announcements">View all</button></div>${renderSimpleList((announcements.announcements||[]).slice(0,4),'title','created_at','No announcements')}</div>
    </div>`;
  bindPanelNav(target);
}

function renderAdminUsers(target, users) {
  target.innerHTML = pageHeader('Manage users','Add student and staff accounts, or review existing users.') + `
    <section class="panel admin-form-panel">
      <div class="panel-head"><h3>Add a student or staff account</h3></div>
      <form id="addUserForm" class="admin-form">
        <div class="field">
          <label for="newUserRole">Account type</label>
          <select id="newUserRole" name="role" required>
            <option value="Student">Student</option>
            <option value="Staff">Staff</option>
          </select>
        </div>
        <div class="field">
          <label for="newUserName">Full name</label>
          <input id="newUserName" name="full_name" autocomplete="name" required>
        </div>
        <div class="field">
          <label for="newUserEmail">Email address</label>
          <input id="newUserEmail" name="email" type="email" autocomplete="email" required>
        </div>
        <div class="field">
          <label for="newUserPassword">Initial password</label>
          <input id="newUserPassword" name="password" type="password" autocomplete="new-password" required>
        </div>
        <div class="field" id="studentClassField">
          <label for="newUserClass">Class</label>
          <input id="newUserClass" name="class_name" required>
        </div>
        <div class="field" id="staffSubjectField" hidden>
          <label for="newUserSubject">Subject</label>
          <input id="newUserSubject" name="subject">
        </div>
        <div class="field">
          <label for="newUserPhone">Phone (optional)</label>
          <input id="newUserPhone" name="phone" type="tel" autocomplete="tel">
        </div>
        <div class="field">
          <label for="newUserGender">Gender (optional)</label>
          <input id="newUserGender" name="gender">
        </div>
        <div class="field">
          <label for="newUserJoiningDate">Date of joining (optional)</label>
          <input id="newUserJoiningDate" name="date_of_joining" type="date">
        </div>
        <div class="form-actions">
          <button class="primary-btn" type="submit">Add account</button>
        </div>
      </form>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Existing users</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Class / Subject</th></tr></thead><tbody>${users.map(user => `<tr><td><strong>${escapeHtml(user.full_name)}</strong></td><td><span class="badge ${escapeHtml(String(user.role).toLowerCase())}">${escapeHtml(user.role)}</span></td><td>${escapeHtml(user.email)}</td><td>${escapeHtml(user.class_name||user.subject||'—')}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">No users found</td></tr>'}</tbody></table></div>
    </section>`;

  const form = document.getElementById('addUserForm');
  const roleField = form.elements.role;
  const classField = document.getElementById('studentClassField');
  const subjectField = document.getElementById('staffSubjectField');
  const classInput = form.elements.class_name;
  const subjectInput = form.elements.subject;

  function syncRoleFields() {
    const isStudent = roleField.value === 'Student';
    classField.hidden = !isStudent;
    classInput.required = isStudent;
    subjectField.hidden = isStudent;
    subjectInput.required = !isStudent;
  }

  roleField.addEventListener('change', syncRoleFields);
  syncRoleFields();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const payload = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    button.textContent = 'Adding account…';
    try {
      const result = await api('add_user.php', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload)
      });
      if (!result.success) throw new Error(result.message || 'Could not add the account.');
      toast(result.message || 'Account added successfully.');
      await loadAdmin(target);
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
      button.textContent = 'Add account';
    }
  });
}

function renderAdminEvents(target, events) {
  target.innerHTML = pageHeader('Events & holidays','Add an event or holiday to the upcoming schedule.') + `
    <section class="panel admin-form-panel">
      <div class="panel-head"><h3>Add an event or holiday</h3></div>
      <form id="addEventForm" class="admin-form">
        <div class="field">
          <label for="eventTitle">Title</label>
          <input id="eventTitle" name="title" required>
        </div>
        <div class="field">
          <label for="eventType">Type</label>
          <select id="eventType" name="type" required>
            <option value="Event">Event</option>
            <option value="Holiday">Holiday</option>
          </select>
        </div>
        <div class="field">
          <label for="eventDate">Date</label>
          <input id="eventDate" name="event_date" type="date" min="${localDateInputValue()}" required>
        </div>
        <div class="field full-width">
          <label for="eventDescription">Description (optional)</label>
          <textarea id="eventDescription" name="description" rows="3"></textarea>
        </div>
        <div class="form-actions">
          <button class="primary-btn" type="submit">Add to schedule</button>
        </div>
      </form>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Upcoming schedule</h3></div>
      ${events.length
        ? `<div class="list">${events.map(item => `<div class="list-item"><span class="list-dot"></span><div><strong>${escapeHtml(item.title || 'Untitled')}</strong><span>${escapeHtml(item.event_date || '')} · ${escapeHtml(item.type || 'Event')}</span></div></div>`).join('')}</div>`
        : '<div class="empty">No upcoming events or holidays</div>'}
    </section>`;

  const form = document.getElementById('addEventForm');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const createdBy = Number(state.session?.user_id);
    if (!Number.isInteger(createdBy) || createdBy <= 0) {
      toast('Your admin session is missing a valid user ID. Sign out and sign in again.');
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.created_by = createdBy;
    button.disabled = true;
    button.textContent = 'Adding…';
    try {
      const result = await api('add_event.php', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload)
      });
      if (!result.success) throw new Error(result.message || 'Could not add the event.');
      toast(result.message || 'Event or holiday added successfully.');
      await loadAdmin(target);
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
      button.textContent = 'Add to schedule';
    }
  });
}

async function loadStaff(target) {
  const id = state.session.user_id;
  if (state.page === 'Overview') {
    const [profile, notifications, users] = await Promise.all([
      api(`get_staff_profile.php?user_id=${id}`), api(`get_staff_notifications.php?staff_id=${id}`), api('get_users.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'Student'})})
    ]);
    target.innerHTML = pageHeader(`Welcome, ${profile.staff?.full_name||'Staff'}`,'Manage your classes and attendance.') + `
      <div class="stats-grid">${statCard('Your students',(users.users||[]).length,'users','blue')}${statCard('Notifications',(notifications.notifications||[]).length,'bell','orange')}${statCard('Subject',profile.staff?.subject||'—','book','green')}${statCard('Role','Staff','profile','purple')}</div>
      <div class="dashboard-grid"><div class="panel"><div class="panel-head"><h3>Students</h3><button data-nav="Students">View all</button></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Class</th><th>Email</th></tr></thead><tbody>${(users.users||[]).slice(0,6).map(u=>`<tr><td><strong>${escapeHtml(u.full_name)}</strong></td><td>${escapeHtml(u.class_name||'—')}</td><td>${escapeHtml(u.email)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="panel"><div class="panel-head"><h3>Notifications</h3></div>${renderSimpleList((notifications.notifications||[]).slice(0,5),'title','created_at','No notifications')}</div></div>`;
  } else if (state.page === 'Students') {
    const data = await api('get_users.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'Student'})});
    target.innerHTML = pageHeader('Students','Student directory') + renderUsersPanel(data.users||[]);
  } else if (state.page === 'Profile') {
    const data = await api(`get_staff_profile.php?user_id=${id}`); const staff=data.staff||{};
    target.innerHTML = pageHeader('Profile','Your staff account information') + `<div class="panel"><div class="list"><div class="list-item"><div><strong>${escapeHtml(staff.full_name)}</strong><span>Email: ${escapeHtml(staff.email)}</span></div></div><div class="list-item"><div><strong>${escapeHtml(staff.subject||'No subject assigned')}</strong><span>Subject</span></div></div><div class="list-item"><div><strong>${escapeHtml(staff.phone||'—')}</strong><span>Phone</span></div></div></div></div>`;
  } else {
    target.innerHTML = pageHeader(state.page,`Manage ${state.page.toLowerCase()} from this workspace`) + `<div class="panel empty">This module is connected through the Learnify API. Use the Android app for write operations until the corresponding web form is enabled.</div>`;
  }
  bindPanelNav(target);
}

async function loadStudent(target) {
  const id = state.session.user_id;
  if (state.page === 'Overview') {
    const [subject, notifications, materials, announcements] = await Promise.all([
      api(`get_student_subject_count.php?student_id=${id}`), api(`get_student_notifications.php?student_id=${id}`), api(`get_study_materials.php?student_id=${id}`), api(`get_announcements.php?role=Student`)
    ]);
    target.innerHTML = pageHeader('Good day','Here is your learning overview.') + `
      <div class="stats-grid">${statCard('Subjects',subject.subject_count||0,'book','blue')}${statCard('Study materials',(materials.materials||[]).length,'book','green')}${statCard('Notifications',(notifications.notifications||[]).length,'bell','orange')}${statCard('Announcements',(announcements.announcements||[]).length,'bell','purple')}</div>
      <div class="dashboard-grid"><div class="panel"><div class="panel-head"><h3>Announcements</h3><button data-nav="Announcements">View all</button></div>${renderSimpleList((announcements.announcements||[]).slice(0,5),'title','created_at','No announcements')}</div><div class="panel"><div class="panel-head"><h3>Study materials</h3><button data-nav="Materials">View all</button></div>${renderSimpleList((materials.materials||[]).slice(0,5),'title','uploaded_at','No study materials')}</div></div>`;
  } else if (state.page === 'Announcements' || state.page === 'Notifications') {
    const path = state.page === 'Notifications' ? `get_student_notifications.php?student_id=${id}` : 'get_announcements.php?role=Student';
    const data = await api(path); const items = data.notifications||data.announcements||[];
    target.innerHTML = pageHeader(state.page,'Your latest updates') + renderListPanel(items,'title','created_at','No updates');
  } else if (state.page === 'Materials') {
    const data = await api(`get_study_materials.php?student_id=${id}`);
    target.innerHTML = pageHeader('Study materials','Resources available for your class') + renderListPanel(data.materials||[],'title','uploaded_at','No study materials');
  } else if (state.page === 'Subjects') {
    const data = await api(`get_my_subjects.php?student_id=${id}`);
    target.innerHTML = pageHeader('Subjects','Your enrolled subjects') + renderListPanel(data.subjects||[],'subject_name','class_name','No subjects found');
  } else {
    const data = await api(`get_student_attendance.php?student_id=${id}`);
    target.innerHTML = pageHeader('Profile','Your student account') + `<div class="panel"><pre style="white-space:pre-wrap">${escapeHtml(JSON.stringify(data,null,2))}</pre></div>`;
  }
  bindPanelNav(target);
}

function statCard(label,value,icon,color) { return `<div class="stat-card"><div class="stat-head"><span>${escapeHtml(label)}</span><span class="stat-icon ${color}">${icons[icon]||icon}</span></div><strong>${escapeHtml(value)}</strong></div>`; }
function renderSimpleList(items,titleKey,dateKey,emptyText) { if(!items.length)return `<div class="empty">${escapeHtml(emptyText)}</div>`; return `<div class="list">${items.map(item=>`<div class="list-item"><span class="list-dot"></span><div><strong>${escapeHtml(item[titleKey]||item.title||item.name||'Untitled')}</strong><span>${escapeHtml(item[dateKey]||item.event_date||'')}</span></div></div>`).join('')}</div>`; }
function renderListPanel(items,titleKey,dateKey,emptyText) { if(!items.length)return `<div class="panel empty">${escapeHtml(emptyText)}</div>`; return `<div class="panel"><div class="list">${items.map(item=>`<div class="list-item"><span class="list-dot"></span><div><strong>${escapeHtml(item[titleKey]||item.title||item.name||'Untitled')}</strong><span>${escapeHtml(item[dateKey]||item.event_date||item.class_name||'')}</span></div></div>`).join('')}</div></div>`; }
function renderUsersPanel(users) { return `<div class="panel"><div class="table-wrap"><table><thead><tr><th>Name</th><th>Class</th><th>Email</th><th>Phone</th></tr></thead><tbody>${users.map(u=>`<tr><td><strong>${escapeHtml(u.full_name)}</strong></td><td>${escapeHtml(u.class_name||'—')}</td><td>${escapeHtml(u.email)}</td><td>${escapeHtml(u.phone||'—')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">No users found</td></tr>'}</tbody></table></div></div>`; }
function bindPanelNav(root) { root.querySelectorAll('[data-nav]').forEach(button=>button.addEventListener('click',()=>{state.page=button.dataset.nav;renderApp();})); }

if (state.session) renderApp(); else renderLogin();
