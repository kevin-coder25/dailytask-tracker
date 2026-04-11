// The URL where your PHP script lives
const API_URL = "php/api.php";

/**
 * DATABASE CONNECTOR
 * Replaces the old 'Storage' object. 
 * These functions talk to your XAMPP MySQL database.
 */
const DB = {
    // 1. Signup a new user
    async signup(name, username, phone, password) {
        const response = await fetch(`${API_URL}?action=signup`, {
            method: 'POST',
            body: JSON.stringify({ name, username, phone, password })
        });
        return await response.json();
    },

    // 2. Login and save session
    async login(username, password) {
        const response = await fetch(`${API_URL}?action=login`, {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (data.success) {
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            return true;
        }
        return false;
    },

    // 3. Get all tasks for a specific user
    async getTasks(userId) {
        const response = await fetch(`${API_URL}?action=get_tasks&userId=${userId}`);
        return await response.json();
    },

    // 4. Add a new task to DB
    async addTask(userId, name) {
        const response = await fetch(`${API_URL}?action=add_task`, {
            method: 'POST',
            body: JSON.stringify({ userId, name })
        });
        return await response.json();
    },

    // 5. Toggle a task log (Save/Delete completion)
    async toggleLog(userId, taskId, day) {
        const now = new Date();
        const logKey = `${now.getFullYear()}-${now.getMonth() + 1}-${day}-${taskId}`;
        const logDate = `${now.getFullYear()}-${now.getMonth() + 1}-${day}`;

        await fetch(`${API_URL}?action=toggle_log`, {
            method: 'POST',
            body: JSON.stringify({ userId, taskId, logKey, logDate })
        });
    },

    // 6. Get all logs for the current month
    async getLogs(userId) {
        const response = await fetch(`${API_URL}?action=get_logs&userId=${userId}`);
        return await response.json();
    }
};

/**
 * UI ENGINE
 * Handles clocks, calendars, and table rendering
 */
const UI = {
    updateClock() {
        const el = document.getElementById('liveClock');
        if (!el) return;
        const now = new Date();
        el.innerText = now.toLocaleDateString('en-US', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit' 
        });
    },

    renderCalendar() {
        const grid = document.getElementById('calendarGrid');
        if (!grid) return;
        const now = new Date();
        const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        grid.innerHTML = '';
        for(let i=1; i<=days; i++) {
            const d = document.createElement('div');
            d.className = `cal-day ${i === now.getDate() ? 'today' : ''}`;
            d.innerText = i;
            grid.appendChild(d);
        }
    },

    async initMatrix() {
        const header = document.getElementById('matrixHeader');
        const body = document.getElementById('matrixBody');
        if (!header || !body) return;

        const now = new Date();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const today = now.getDate();
        const user = JSON.parse(localStorage.getItem('currentUser'));

        // Load data from DB
        const tasks = await DB.getTasks(user.id);
        const logs = await DB.getLogs(user.id);

        // Generate Headers (1-31)
        header.innerHTML = '<th>S.No</th><th>Task Name</th>'; // Reset
        for(let i=1; i<=daysInMonth; i++) {
            const th = document.createElement('th');
            th.innerText = i;
            header.appendChild(th);
        }

        // Generate Rows
        body.innerHTML = '';
        tasks.forEach((task, idx) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${idx + 1}</td><td style="text-align:left; min-width:140px">${task.name}</td>`;
            
            for(let d=1; d<=daysInMonth; d++) {
                const logKey = `${now.getFullYear()}-${now.getMonth() + 1}-${d}-${task.id}`;
                const isDone = logs.some(l => l.log_key === logKey);
                const isLocked = d !== today;
                
                const td = document.createElement('td');
                const checkbox = document.createElement('input');
                checkbox.type = "checkbox";
                checkbox.className = "cb-matrix";
                if(isDone) checkbox.checked = true;
                if(isLocked) checkbox.disabled = true;
                
                checkbox.onchange = () => DB.toggleLog(user.id, task.id, d);
                
                td.appendChild(checkbox);
                tr.appendChild(td);
            }
            body.appendChild(tr);
        });
    }
};

/**
 * INITIALIZATION & EVENT LISTENERS
 */
document.addEventListener('DOMContentLoaded', async () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const path = window.location.pathname;

    // Security Gate
    if (!user && !['/login.html', '/signup.html'].some(p => path.includes(p))) {
        window.location.href = 'login.html';
        return;
    }

    // Load Header Info
    if (user) {
        if(document.getElementById('headerUsername')) document.getElementById('headerUsername').innerText = user.username;
        if(document.getElementById('headerAvatar')) document.getElementById('headerAvatar').src = user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff`;
    }

    // Start UI
    UI.updateClock();
    setInterval(UI.updateClock, 1000);
    UI.renderCalendar();
    UI.initMatrix();

    // Forms
    const sForm = document.getElementById('signupForm');
    if(sForm) sForm.onsubmit = async (e) => {
        e.preventDefault();
        const success = await DB.signup(
            document.getElementById('suName').value,
            document.getElementById('suUser').value,
            document.getElementById('suPhone').value,
            document.getElementById('suPass').value
        );
        if(success) window.location.href = 'login.html';
    };

    const lForm = document.getElementById('loginForm');
    if(lForm) lForm.onsubmit = async (e) => {
        e.preventDefault();
        const success = await DB.login(document.getElementById('lgUser').value, document.getElementById('lgPass').value);
        if(success) window.location.href = 'dashboard.html';
        else alert("Login Failed!");
    };

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) logoutBtn.onclick = () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    };

    // Toggles
    const trig = document.getElementById('profileTrigger');
    if(trig) trig.onclick = () => document.getElementById('dropdownMenu').classList.toggle('active');
});

// Helper for adding tasks via UI
async function createNewTask() {
    const name = prompt("Enter Task Name:");
    if(!name) return;
    const user = JSON.parse(localStorage.getItem('currentUser'));
    await DB.addTask(user.id, name);
    location.reload();
}