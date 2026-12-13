# 📚 StudentDocs - Student Document Sharing Mobile App & Admin System

## 📌 Description

**StudentDocs** is a **mobile application (Flutter, Android)** that helps university students share, search and study learning documents (lecture notes, exam papers, reports, slides) within their own school.

Students sign up with their school email (`.edu.vn`), upload documents in PDF form, and use them through a community feed with comments, ratings, bookmarks and offline reading. Every uploaded document goes through **moderation** before it becomes public.

The system has three parts:

- **Mobile App (Flutter)**: the main product, used by students on Android phones
- **Web Admin (ReactJS)**: dashboard for admins and moderators
- **Backend API (Node.js + Express)**: REST API connected to SQL Server and Firebase Authentication

> 📱 This is a **mobile project**. The main app runs on an **Android phone or emulator**. The Web Admin runs in the browser for management only.

## 🌐 Live Demo

- **Demo home**: https://giapchithanh06.github.io/StudentDocs-Document-Sharing-Flutter-System/
- **📱 Mobile App**: https://giapchithanh06.github.io/StudentDocs-Document-Sharing-Flutter-System/mobile/
- **🖥️ Web Admin**: https://giapchithanh06.github.io/StudentDocs-Document-Sharing-Flutter-System/admin/
- **GitHub**: https://github.com/giapchithanh06/StudentDocs-Document-Sharing-Flutter-System

The Live Demo opens in one click and needs no install or account:

- **Mobile App**: a browser version of the Flutter app inside a phone frame (full screen on a real phone). The sample student account is filled in, so you only press **Đăng nhập**.
- **Web Admin**: the real ReactJS admin code, built in demo mode. It opens straight into the Admin dashboard. Log out and log in with `moderator@huit.edu.vn` (any password) to see the Moderator view.

> The demo uses **sample data recorded from the real backend** (Node.js + SQL Server). Firebase and the API are replaced by a mock layer, and every action (approve, comment, upload...) is saved only in your browser. The real app runs on Android.

## 🔑 Demo Accounts

| Role | Where | Email | Password |
|---|---|---|---|
| Admin | Web Admin (local) | `admin@huit.edu.vn` | `AdminPassword@123` |
| Student | Mobile App (local) | Register with a school email (`@huit.edu.vn`, ...) | Your own password |
| Admin | Live Demo | Opens automatically | – |
| Moderator | Live Demo | `moderator@huit.edu.vn` | Any password |
| Student | Live Demo | `2001220145@huit.edu.vn` (filled in) | Any password |

> The local admin account is seeded by `backend/db/DuLieuSV.sql` and linked to the project's Firebase UID.

## 🚀 Features

### 👨‍🎓 Student Features (Mobile App)

**Account & Security**
- Register with school email, choose school and faculty
- Email verification through Firebase Authentication
- Login with email/password and **biometric login** (fingerprint / face)
- Profile management and app settings

**Documents**
- Upload PDF documents with subject, category and description
- Track own uploads and moderation status (pending, approved, rejected)
- Read PDF directly in the app (Syncfusion PDF Viewer)
- Download documents and read them **offline** (stored with SQLite)

**Community**
- Social home feed with newest and most popular documents
- Search with filters by school, faculty, subject and category
- Comment, reply and rate documents (1–5 stars)
- Save documents to a personal bookmark list
- Report documents that violate the rules

**Notifications & Feedback**
- In-app notifications (moderation results, comments, system broadcasts)
- Send feedback and bug reports to the admin team

### 👨‍💼 Admin & Moderator Features (Web Admin)

- **Dashboard**: statistics of users, documents, downloads and views
- **User Management**: lock/unlock accounts, assign roles (`student`, `moderator`, `admin`)
- **School Management**: schools, faculties and email domains
- **Document Moderation**: approve or reject pending documents (admin + moderator)
- **Document Management**: hide, restore or delete documents
- **Violation Reports**: handle reports from students (admin + moderator)
- **Categories**: subjects and document types
- **Broadcast Notifications**: send announcements to all users
- **Feedback**: read and reply to student feedback
- **Audit Logs**: history of every important admin action

## 📋 Business Rules

| Role | Permissions |
|---|---|
| `student` | Upload, read, download, comment, rate, save, report documents |
| `moderator` | Everything a student can do + moderate documents + handle reports |
| `admin` | Full access to the Web Admin |

Document status flow:

```
Upload → pending → approved (public)
                 → rejected (with reason, student is notified)
approved → reported many times → auto-hidden (SQL trigger) → reviewed by moderator
```

## 🛠 Technologies Used

**Mobile App**
- Flutter (Dart SDK ^3.5)
- Firebase Auth
- HTTP REST client
- Syncfusion Flutter PDF Viewer
- SQLite (sqflite) for offline storage
- local_auth (biometric login)
- file_picker, image_picker, url_launcher, open_filex

**Web Admin**
- ReactJS 19
- Vite 8
- React Router 7
- Axios
- Firebase JS SDK

**Backend**
- Node.js + Express 5
- Microsoft SQL Server (mssql / msnodesqlv8)
- Firebase Admin SDK (token verification)
- Multer (file upload)
- express-rate-limit
- Signed URLs for protected document download

## ✨ Modern Techniques Applied

### 🔐 Firebase Token Authentication
The mobile app and Web Admin log in with Firebase. Every API request sends a Firebase ID token, and the backend verifies it with Firebase Admin before reading role data from SQL Server.

### 🛡 Role-Based Access Control
Routes in both the backend and the Web Admin check the user role (`student`, `moderator`, `admin`), so a moderator only sees moderation and report pages.

### 📴 Offline-First Reading
Downloaded documents are saved on the device and indexed in SQLite, so students can read them without internet.

### ⚡ Database Triggers & Audit Logs
A SQL Server trigger automatically hides a document that receives too many violation reports. Important admin actions are written to an audit log table.

### 🔗 Signed Download URLs
Document files are served through short-lived signed URLs instead of public links.

### 🧪 Recorded-Data Live Demo
The Live Demo replays JSON responses recorded from the real backend. The Web Admin is the same React code: in demo mode, Vite swaps Firebase and the axios adapter for a mock layer (`web_admin/src/demo/`). A GitHub Actions workflow builds it and publishes it to GitHub Pages.

## 🖼 Screenshots

Wireframes and screens are stored in [`docs/wireframe/`](docs/wireframe/).

| | | |
|---|---|---|
| ![](docs/wireframe/sr1.png) | ![](docs/wireframe/sr2.png) | ![](docs/wireframe/sr3.png) |
| ![](docs/wireframe/sr4.png) | ![](docs/wireframe/sr5.png) | ![](docs/wireframe/sr6.png) |

## 📂 Project Structure

```
DA_LTDD/
├── mobile_app/                 # Flutter mobile app (main product)
│   └── lib/
│       ├── core/               # API client, app config, session handler
│       ├── features/
│       │   ├── auth/           # Login, register, verify email, biometric
│       │   ├── document/       # Upload, my documents, detail, offline
│       │   ├── social/         # Feed, search, comments, ratings, reports
│       │   ├── notifications/  # In-app notifications
│       │   ├── feedback/       # Send feedback
│       │   ├── profile/        # User profile
│       │   ├── settings/       # App settings
│       │   └── skeleton/       # Splash screen, bottom navigation
│       └── main.dart
├── web_admin/                  # ReactJS admin dashboard
│   └── src/
│       ├── pages/              # Dashboard, users, schools, moderation...
│       ├── api.js              # Axios instance
│       └── firebase.js         # Firebase config
├── backend/                    # Node.js REST API
│   ├── db/                     # SQL Server scripts (schema + seed)
│   └── src/
│       ├── config/             # SQL Server & Firebase Admin config
│       ├── middlewares/        # Auth & role middlewares
│       ├── routes/             # auth, documents, social, admin...
│       ├── utils/              # Signed URL, helpers
│       └── server.js
├── demo/                       # Live Demo (GitHub Pages)
│   ├── index.html              # Demo home page
│   ├── mobile/                 # Browser version of the mobile app
│   └── tools/                  # Seed data + scripts that record demo data
├── docs/                       # Use cases, ERD, sequence diagrams, wireframes
├── .github/workflows/          # Deploy Live Demo to GitHub Pages
└── huong_dan_setup_cho_thanh_vien.md   # Detailed setup guide (Vietnamese)
```

## ⚙ System Architecture

```
 Flutter Mobile App ──┐
                      ├──► Node.js Express API ──► SQL Server (StudentDocs)
 ReactJS Web Admin ───┘            │
        │                          └──► Firebase Admin (verify token)
        └──────────► Firebase Authentication ◄──── Flutter Mobile App
```

Benefits:
- One backend serves both the mobile app and the Web Admin
- Authentication is handled by Firebase, business data stays in SQL Server
- Clear separation between student features and admin features

Design documents (ERD, deployment diagram, sequence diagrams, use cases) are in [`docs/`](docs/).

## ▶ How to Run

**1. Clone the project**

```bash
git clone https://github.com/giapchithanh06/StudentDocs-Document-Sharing-Flutter-System.git
cd StudentDocs-Document-Sharing-Flutter-System
```

**2. Create the database**

Run these scripts in SSMS (or `sqlcmd`) in this order:

```
backend/db/DuLieuSV.sql
backend/db/social-tables.sql
backend/db/nhiem_vu_d_tables.sql
backend/db/social-extra.sql
backend/db/social-fulltext.sql   (optional, needs Full-Text Search)
```

**3. Run the backend**

Create `backend/.env` (see `huong_dan_setup_cho_thanh_vien.md`) and put your Firebase `serviceAccountKey.json` in `backend/`, then:

```bash
cd backend
npm install
npm run dev        # http://localhost:3000
```

**4. Run the Web Admin**

Create `web_admin/.env` with the Firebase web config, then:

```bash
cd web_admin
npm install
npm run dev        # http://localhost:5173
```

**5. Run the Mobile App (Android)**

```bash
cd mobile_app
flutter pub get
flutter run
```

> On the Android emulator the app calls the API at `http://10.0.2.2:3000/api`. On a real phone, change the IP in `mobile_app/lib/core/app_config.dart` to your computer's LAN IP.

> `backend/.env`, `web_admin/.env` and `backend/serviceAccountKey.json` are **not** pushed to GitHub. Create them on your own machine.

**6. (Optional) Rebuild the Live Demo data**

With the backend running on a freshly created database (step 2), load the sample data and record it again:

```bash
sqlcmd -S localhost -E -i demo/tools/seed-demo.sql
sqlcmd -S localhost -E -i demo/tools/seed-demo-notifications.sql
node demo/tools/record-fixtures.mjs          # writes web_admin/src/demo/fixtures.json
sqlcmd -S localhost -E -i demo/tools/seed-demo-audit.sql
node demo/tools/record-fixtures.mjs --no-actions
node demo/tools/build-mobile-data.mjs        # writes demo/mobile/data.js
cd web_admin && npm run build:demo           # preview: serve the demo/ folder
```

## 🎯 Purpose

- Practice building a complete **mobile application** with Flutter
- Connect a mobile app, a web dashboard and a REST API in one system
- Apply Firebase Authentication with role-based access control
- Design a relational database on SQL Server with triggers and audit logs
- Use Git, use cases and UML diagrams to design and track the project

## 🚀 Future Improvements

- Push notifications with Firebase Cloud Messaging
- iOS build and publishing to app stores
- AI-based document summary and smart search
- Cloud storage for document files (Firebase Storage / S3)
- Deploy the backend and Web Admin online

## 👨‍💻 Authors

**Giáp Chí Thanh**
Student Project – Mobile Programming Course (Lập Trình Di Động), HUIT

- GitHub: [giapchithanh06](https://github.com/giapchithanh06)
- Email: chithanhgiap0409@gmail.com

## 📄 License

This project is for **educational purposes only**. Sample data and accounts are for demo use.
