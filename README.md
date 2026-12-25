# ProductiveFlow: Daily Task Tracker

ProductiveFlow is a high-performance, web-based productivity application designed to help users maintain consistency through a 31-day task matrix. Built with a modern glassmorphic UI and a secure PHP/MySQL backend, it allows for multi-user registration, secure login, and persistent task logging.

---

## 🚀 Features

* **Secure Authentication**: User registration and login using PHP `password_hash` for enhanced security.
* **31-Day Consistency Matrix**: A dynamic grid where users can track tasks for every day of the month.
* **Daily Lock Mechanism**: Functional logic that restricts task logging to the current date to ensure authentic tracking.
* **Live Analytics**: SVG-based progress visualizations and a real-time system clock.
* **Responsive Glassmorphism UI**: A premium, blur-effect design optimized for clarity and focus.
* **Profile Management**: Ability for users to update avatars, phone numbers, and credentials.

---

## 🛠️ Technical Stack

* **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (ES6+).
* **Backend**: PHP (RESTful API architecture).
* **Database**: MySQL.
* **Environment**: XAMPP (Apache).

---

## 📁 Project Structure

```text
dailytask-tracker/
├── css/
│   └── style.css        # Glassmorphic styles
├── js/
│   └── app.js           # API calls and UI logic
├── php/
│   └── api.php          # Backend API (MySQL)
├── database/
│   └── schema.sql       # Tables: users, tasks, task_logs
├── index.html           # Redirects to login or dashboard
├── login.html           # Sign in
├── signup.html          # Create an account
├── dashboard.html       # 31-day matrix
├── tasks.html           # Task management
├── analytics.html       # Progress insights
└── Technical Report.docx
```

---

## ⚙️ Installation & Setup

1.  **Environment**: Install **XAMPP** and ensure Apache and MySQL modules are running.
2.  **Directory**: Move the project folder into your XAMPP directory at `C:/xampp/htdocs/task_tracker/`.
3.  **Database**:
    * Open `phpMyAdmin` at `http://localhost/phpmyadmin/`.
    * Import [`database/schema.sql`](database/schema.sql). It creates the `task_tracker` database and the `users`, `tasks` and `task_logs` tables.
    * If your MySQL user or password is not the XAMPP default (`root` with no password), update the values at the top of `php/api.php`.
4.  **Access**: Open your browser and navigate to `http://localhost/task_tracker/`.

---

## 🔒 Security & Performance

* **Data Integrity**: Uses SQL Prepared Statements to prevent SQL injection attacks.
* **Asynchronous Logic**: Utilizes JavaScript `fetch` and `async/await` for seamless data updates without page reloads.
* **Session Management**: LocalStorage is used for client-side session persistence while sensitive data remains in the MySQL environment.

---

## 🧭 Roadmap

* Move database credentials out of `php/api.php` into an untracked config file.
* Use PHP sessions on the server so the API checks who is signed in, instead of trusting the `userId` sent by the browser.

---

## 📝 License
This project was developed as a technical implementation of a modern productivity suite. All rights reserved.