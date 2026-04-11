/**
 * Daily Task Tracker - Core Logic
 */

// --- State Management ---
const Storage = {
    get: (key) => JSON.parse(localStorage.getItem(key)) || [],
    set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
    getCurrentUser: () => JSON.parse(localStorage.getItem('currentUser')),
    init: () => {
        if (!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify([]));
        if (!localStorage.getItem('tasks')) localStorage.setItem('tasks', JSON.stringify([]));
        if (!localStorage.getItem('taskLogs')) localStorage.setItem('taskLogs', JSON.stringify([]));
    }
};

// --- Auth System ---
const Auth = {
    signup: (name, email, password) => {
        const users = Storage.get('users');
        if (users.find(u => u.email === email)) return { success: false, msg: "User exists!" };
        const newUser = { id: Date.now(), name, email, password };
        users.push(newUser);
        Storage.set('users', users);
        return { success: true };
    },
    login: (email, password) => {
        const users = Storage.get('users');
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        }
        return false;
    },
    logout: () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
};

// --- Task Engine ---
const TaskManager = {
    getDaysInMonth: (year, month) => new Date(year, month + 1, 0).getDate(),
    
    getTodayKey: () => {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    },

    addTask: (name) => {
        const user = Storage.getCurrentUser();
        const tasks = Storage.get('tasks');
        const newTask = { id: Date.now(), userId: user.id, name, createdAt: new Date() };
        tasks.push(newTask);
        Storage.set('tasks', tasks);
        return newTask;
    },

    toggleLog: (taskId, day) => {
        const d = new Date();
        const logKey = `${d.getFullYear()}-${d.getMonth()}-${day}`;
        let logs = Storage.get('taskLogs');
        
        const index = logs.findIndex(l => l.taskId === taskId && l.date === logKey);
        if (index > -1) {
            logs.splice(index, 1);
        } else {
            logs.push({ taskId, date: logKey, userId: Storage.getCurrentUser().id });
        }
        Storage.set('taskLogs', logs);
        showNotification("Progress updated!");
    }
};

// --- UI Rendering ---
document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
    const user = Storage.getCurrentUser();
    const path = window.location.pathname;

    // Protection logic
    if (!user && !path.includes('login.html') && !path.includes('signup.html')) {
        window.location.href = 'login.html';
        return;
    }

    // Theme initialization
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);

    // Initialize specific pages
    if (path.includes('login.html')) initLoginPage();
    if (path.includes('signup.html')) initSignupPage();
    if (path.includes('dashboard.html')) initDashboard();
    if (path.includes('tasks.html')) initTasksPage();
    if (path.includes('analytics.html')) initAnalytics();

    // Global listeners
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.onclick = () => {
            const current = document.body.getAttribute('data-theme');
            const next = current === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        };
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.onclick = () => Auth.logout();
});

// --- Page Initializers ---

function initLoginPage() {
    document.getElementById('loginForm').onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const pass = document.getElementById('loginPass').value;
        if (Auth.login(email, pass)) window.location.href = 'dashboard.html';
        else alert("Invalid credentials");
    };
}

function initSignupPage() {
    document.getElementById('signupForm').onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const pass = document.getElementById('signupPass').value;
        const res = Auth.signup(name, email, pass);
        if (res.success) window.location.href = 'login.html';
        else alert(res.msg);
    };
}

function initDashboard() {
    const user = Storage.getCurrentUser();
    const tasks = Storage.get('tasks').filter(t => t.userId === user.id);
    const logs = Storage.get('taskLogs').filter(l => l.userId === user.id);
    
    document.getElementById('greeting').innerText = `Hello, ${user.name}!`;
    document.getElementById('currentDateDisplay').innerText = new Date().toDateString();
    
    // Stats
    const todayKey = TaskManager.getTodayKey();
    const todayLogs = logs.filter(l => l.date === todayKey).length;
    const completionRate = tasks.length ? Math.round((todayLogs / tasks.length) * 100) : 0;
    
    document.getElementById('todayPercent').innerText = `${completionRate}% Completed`;
    document.getElementById('todayProgress').style.width = `${completionRate}%`;
    document.getElementById('totalTasksCount').innerText = tasks.length;
    
    // Streak Logic (Simple)
    let streak = 0;
    const d = new Date();
    for(let i=0; i<30; i++) {
        const checkDate = `${d.getFullYear()}-${d.getMonth()}-${d.getDate() - i}`;
        const dayDone = logs.some(l => l.date === checkDate);
        if(dayDone) streak++; else if(i > 0) break; 
    }
    document.getElementById('streakDisplay').innerText = `${streak} Days`;

    // Recent Tasks Table
    const tbody = document.querySelector('#recentTasksTable tbody');
    tasks.slice(0, 5).forEach((t, i) => {
        const isDone = logs.some(l => l.taskId === t.id && l.date === todayKey);
        tbody.innerHTML += `
            <tr>
                <td>${i+1}</td>
                <td>${t.name}</td>
                <td><span class="badge ${isDone ? 'success' : 'pending'}">${isDone ? 'Done' : 'Pending'}</span></td>
            </tr>
        `;
    });
}

function initTasksPage() {
    const user = Storage.getCurrentUser();
    const now = new Date();
    const daysCount = TaskManager.getDaysInMonth(now.getFullYear(), now.getMonth());
    
    document.getElementById('monthYearDisplay').innerText = now.toLocaleString('default', { month: 'long', year: 'numeric' });
    
    // Build Headers
    const headerRow = document.getElementById('matrixHeaderRow');
    for (let i = 1; i <= daysCount; i++) {
        headerRow.innerHTML += `<th>${i}</th>`;
    }

    const renderMatrix = () => {
        const tasks = Storage.get('tasks').filter(t => t.userId === user.id);
        const logs = Storage.get('taskLogs').filter(l => l.userId === user.id);
        const tbody = document.getElementById('matrixBody');
        tbody.innerHTML = '';

        tasks.forEach((task, idx) => {
            let row = `<tr><td>${idx + 1}</td><td><strong>${task.name}</strong></td>`;
            for (let d = 1; d <= daysCount; d++) {
                const logKey = `${now.getFullYear()}-${now.getMonth()}-${d}`;
                const isChecked = logs.some(l => l.taskId === task.id && l.date === logKey);
                const isPast = d < now.getDate();
                const isFuture = d > now.getDate();
                const isDisabled = isPast || isFuture ? 'disabled' : '';
                
                row += `<td>
                    <input type="checkbox" class="cell-check" 
                        ${isChecked ? 'checked' : ''} 
                        ${isDisabled}
                        onchange="TaskManager.toggleLog(${task.id}, ${d})">
                </td>`;
            }
            row += '</tr>';
            tbody.innerHTML += row;
        });
    };

    renderMatrix();

    // Modal Logic
    const modal = document.getElementById('taskModal');
    document.getElementById('addTaskBtn').onclick = () => modal.classList.add('active');
    document.getElementById('closeModal').onclick = () => modal.classList.remove('active');
    document.getElementById('saveTask').onclick = () => {
        const name = document.getElementById('newTaskName').value;
        if (name) {
            TaskManager.addTask(name);
            modal.classList.remove('active');
            document.getElementById('newTaskName').value = '';
            renderMatrix();
            showNotification("Task added successfully!");
        }
    };
}

function initAnalytics() {
    const user = Storage.getCurrentUser();
    const logs = Storage.get('taskLogs').filter(l => l.userId === user.id);
    const canvas = document.getElementById('monthlyCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = 600;
    canvas.height = 200;

    // Draw a simple bar chart of last 7 days
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = [5, 8, 3, 10, 6, 8, 4]; // Example static for visual
    
    ctx.fillStyle = '#4318ff';
    data.forEach((val, i) => {
        ctx.fillRect(50 + (i * 70), 180 - (val * 15), 40, val * 15);
        ctx.fillStyle = '#a3aed0';
        ctx.fillText(days[i], 55 + (i * 70), 195);
        ctx.fillStyle = '#4318ff';
    });
}

function showNotification(msg) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.style = "background: #4318ff; color: white; padding: 1rem 2rem; border-radius: 10px; position: fixed; bottom: 20px; right: 20px; box-shadow: 0 10px 20px rgba(0,0,0,0.1); animation: slideIn 0.3s ease;";
    toast.innerText = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}