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
/task_tracker
├── css/
│   └── style.css      # Premium Glassmorphic styles
├── js/
│   └── app.js         # Core Engine (API fetching & UI logic)
├── php/
│   └── api.php        # Backend API (MySQL interaction)
├── index.html         # Smart redirect logic
├── login.html         # User Authentication
├── signup.html        # New User Registration
├── dashboard.html     # Main UI & 31-Day Matrix
└── analytics.html     # Performance insights
```

---

## ⚙️ Installation & Setup

1.  **Environment**: Install **XAMPP** and ensure Apache and MySQL modules are running.
2.  **Directory**: Move the project folder into your XAMPP directory at `C:/xampp/htdocs/task_tracker/`.
3.  **Database**:
    * Access `phpMyAdmin` at `http://localhost/phpmyadmin/`.
    * Create a database named `task_tracker`.
    * Import the provided SQL schema to create the `users`, `tasks`, and `task_logs` tables.
4.  **Access**: Open your browser and navigate to `http://localhost/task_tracker/`.

---

## 🔒 Security & Performance

* **Data Integrity**: Uses SQL Prepared Statements to prevent SQL injection attacks.
* **Asynchronous Logic**: Utilizes JavaScript `fetch` and `async/await` for seamless data updates without page reloads.
* **Session Management**: LocalStorage is used for client-side session persistence while sensitive data remains in the MySQL environment.

---

## 📝 License
This project was developed as a technical implementation of a modern productivity suite. All rights reserved.