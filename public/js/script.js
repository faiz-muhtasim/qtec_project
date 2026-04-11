const API = 'https://qtecproject-production.up.railway.app/api';
let token = localStorage.getItem('token');
let currentUser = null;
let searchTimer = null;
let currentPage = 1;
let totalPages = 1;

function getHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

function showError(id, msg) {
    const el = document.getElementById(id);
    el.textContent = msg;
    el.style.display = 'block';
}

function hideError(id) {
    document.getElementById(id).style.display = 'none';
}

function switchTab(tab) {
    document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
    document.querySelectorAll('.auth-tab').forEach((t, i) => {
        t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
    });
    hideError('auth-error');
}

async function login() {
    hideError('auth-error');
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    if (!email || !password) return showError('auth-error', 'Please fill in all fields.');

    try {
        const res = await fetch(`${API}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) return showError('auth-error', data.message || 'Login failed.');
        token = data.token;
        currentUser = data.user;
        localStorage.setItem('token', token);
        showApp();
    } catch (e) {
        showError('auth-error', 'Could not connect to server.');
    }
}

async function register() {
    hideError('auth-error');
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const password_confirmation = document.getElementById('reg-confirm').value;
    if (!name || !email || !password) return showError('auth-error', 'Please fill in all fields.');
    if (password !== password_confirmation) return showError('auth-error', 'Passwords do not match.');

    try {
        const res = await fetch(`${API}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, password_confirmation })
        });
        const data = await res.json();
        if (!res.ok) {
            const msgs = data.errors ? Object.values(data.errors).flat().join(' ') : data.message;
            return showError('auth-error', msgs || 'Registration failed.');
        }
        token = data.token;
        currentUser = data.user;
        localStorage.setItem('token', token);
        showApp();
    } catch (e) {
        showError('auth-error', 'Could not connect to server.');
    }
}

async function logout() {
    try {
        await fetch(`${API}/logout`, { method: 'POST', headers: getHeaders() });
    } catch (e) {}
    token = null;
    currentUser = null;
    localStorage.removeItem('token');
    document.getElementById('app-section').style.display = 'none';
    document.getElementById('auth-section').style.display = 'flex';
}

async function showApp() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'block';
    if (currentUser) document.getElementById('user-name').textContent = currentUser.name;
    loadTasks(1);
}

async function loadTasks(page = 1) {
    currentPage = page;
    const search = document.getElementById('search-input').value;
    const status = document.getElementById('status-filter').value;
    const due_date = document.getElementById('date-filter').value;

    const params = new URLSearchParams({ page });
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    if (due_date) params.append('due_date', due_date);

    document.getElementById('task-list').innerHTML = '<div class="loading">Loading...</div>';

    try {
        const res = await fetch(`${API}/tasks?${params}`, { headers: getHeaders() });
        if (res.status === 401) return logout();
        const data = await res.json();
        totalPages = data.meta.last_page;
        document.getElementById('task-count').textContent = `${data.meta.total} task${data.meta.total !== 1 ? 's' : ''}`;
        renderTasks(data.data);
        renderPagination(data.meta);
    } catch (e) {
        document.getElementById('task-list').innerHTML = '<div class="empty-state">Failed to load tasks.</div>';
    }
}

function renderTasks(tasks) {
    const list = document.getElementById('task-list');
    if (!tasks.length) {
        list.innerHTML = '<div class="empty-state">No tasks found.</div>';
        return;
    }
    list.innerHTML = tasks.map(task => `
        <div class="task-card" id="task-${task.id}">
            <div class="task-card-top">
                <div style="flex:1">
                    <div class="task-title">${escHtml(task.title)}</div>
                    ${task.description ? `<div class="task-desc">${escHtml(task.description)}</div>` : ''}
                    <div class="task-meta">
                        <span class="badge badge-${task.status}">${formatStatus(task.status)}</span>
                        ${task.due_date ? `<span class="task-date">Due: ${task.due_date}</span>` : ''}
                        <select class="status-select" onchange="updateStatus(${task.id}, this.value)">
                            <option value="pending" ${task.status==='pending'?'selected':''}>Pending</option>
                            <option value="in_progress" ${task.status==='in_progress'?'selected':''}>In Progress</option>
                            <option value="completed" ${task.status==='completed'?'selected':''}>Completed</option>
                        </select>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-edit" onclick="openEdit(${task.id}, '${escAttr(task.title)}', '${escAttr(task.description||'')}', '${task.due_date||''}', '${task.status}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderPagination(meta) {
    const pg = document.getElementById('pagination');
    if (meta.last_page <= 1) { pg.innerHTML = ''; return; }
    let html = `<button class="page-btn" onclick="loadTasks(${meta.current_page - 1})" ${meta.current_page === 1 ? 'disabled' : ''}>&laquo; Prev</button>`;
    for (let i = 1; i <= meta.last_page; i++) {
        html += `<button class="page-btn ${i === meta.current_page ? 'active' : ''}" onclick="loadTasks(${i})">${i}</button>`;
    }
    html += `<button class="page-btn" onclick="loadTasks(${meta.current_page + 1})" ${meta.current_page === meta.last_page ? 'disabled' : ''}>Next &raquo;</button>`;
    pg.innerHTML = html;
}

async function createTask() {
    hideError('create-error');
    const title = document.getElementById('new-title').value.trim();
    const description = document.getElementById('new-description').value.trim();
    const due_date = document.getElementById('new-due-date').value;
    if (!title) return showError('create-error', 'Title is required.');

    const body = { title };
    if (description) body.description = description;
    if (due_date) body.due_date = due_date;

    try {
        const res = await fetch(`${API}/tasks`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (!res.ok) return showError('create-error', data.message || 'Failed to create task.');
        document.getElementById('new-title').value = '';
        document.getElementById('new-description').value = '';
        document.getElementById('new-due-date').value = '';
        loadTasks(1);
    } catch (e) {
        showError('create-error', 'Could not connect to server.');
    }
}

function openEdit(id, title, description, due_date, status) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-title').value = title;
    document.getElementById('edit-description').value = description;
    document.getElementById('edit-due-date').value = due_date;
    document.getElementById('edit-status').value = status;
    hideError('edit-error');
    document.getElementById('edit-modal').classList.add('open');
}

function closeModal() {
    document.getElementById('edit-modal').classList.remove('open');
}

async function updateTask() {
    hideError('edit-error');
    const id = document.getElementById('edit-id').value;
    const title = document.getElementById('edit-title').value.trim();
    const description = document.getElementById('edit-description').value.trim();
    const due_date = document.getElementById('edit-due-date').value;
    const status = document.getElementById('edit-status').value;
    if (!title) return showError('edit-error', 'Title is required.');

    try {
        const res = await fetch(`${API}/tasks/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ title, description, due_date, status })
        });
        const data = await res.json();
        if (!res.ok) return showError('edit-error', data.message || 'Failed to update task.');
        closeModal();
        loadTasks(currentPage);
    } catch (e) {
        showError('edit-error', 'Could not connect to server.');
    }
}

async function updateStatus(id, status) {
    try {
        await fetch(`${API}/tasks/${id}/status`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify({ status })
        });
        loadTasks(currentPage);
    } catch (e) {}
}

async function deleteTask(id) {
    if (!confirm('Delete this task?')) return;
    try {
        await fetch(`${API}/tasks/${id}`, { method: 'DELETE', headers: getHeaders() });
        loadTasks(currentPage);
    } catch (e) {}
}

function clearFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('status-filter').value = '';
    document.getElementById('date-filter').value = '';
    loadTasks(1);
}

function debounceSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadTasks(1), 400);
}

function formatStatus(s) {
    return { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed' }[s] || s;
}

function escHtml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function escAttr(str) {
    return String(str).replace(/'/g, "\\'").replace(/\n/g, ' ');
}

// Auto-login if token exists
if (token) {
    fetch(`${API}/user`, { headers: getHeaders() })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(user => { currentUser = user; showApp(); })
        .catch(() => { localStorage.removeItem('token'); token = null; });
}