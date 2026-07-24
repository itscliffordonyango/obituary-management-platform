# Obituary Management Platform

A  web application designed for publishing, managing, searching, retrieving, and displaying obituaries and memorial notices.

---


## 🛠️ Technology Stack

* **Backend Environment:** Node.js (v22+)
* **Web Framework:** Express.js (v4)
* **Templating Engine:** EJS (Embedded JavaScript) with `express-ejs-layouts`
* **Database & ORM:** SQLite database (`database/obituary_platform.sqlite`) with Sequelize ORM
* **Validation:** `express-validator` (Backend) & Vanilla JS (Frontend)
* **Utilities:** `slugify`, `dotenv`, `morgan`, `method-override`
* **Testing:** Jest & Supertest

---

## ⚙️ Prerequisites

* Node.js (v18.0.0 or higher)
* npm (v9.0.0 or higher)
* Git

---

## 🚀 Installation & Running

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd obituary-platform
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Ensure `.env` contains:
   ```env
   PORT=3000
   NODE_ENV=development
   BASE_URL=http://localhost:3000
   SESSION_SECRET=obituary_platform_secret
   ```

4. **Run in development mode:**
   ```bash
   npm run dev
   ```
   Access the application at: `http://localhost:3000`

5. **Run in production mode:**
   ```bash
   npm start
   ```

---

## 🧪 Testing

Automated integration and unit tests are implemented using Jest and Supertest.

Run the test suite:
```bash
npm test
```

Tests run against an in-memory SQLite database instance (`:memory:`) to prevent polluting the development database.

---
