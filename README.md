# SkillSwap

# 🔄 SkillSwap Marketplace

Trade skills, not money. A full-stack MERN application (**MongoDB**, Express, React, Node) where users teach what they know and learn what they want — matched automatically by a built-in matching engine.

> **Note:** This project uses **MongoDB exclusively**. There is no MySQL anywhere in this codebase — see `database/README.md` for the full collection design.

## ✨ Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, **Tailwind CSS**, **Framer Motion**, React Router, Recharts, Lucide Icons, Socket.io-client |
| Backend | Node.js, Express, **MongoDB + Mongoose**, JWT Auth, Socket.io, Multer |
| Ports | Frontend → **5677** · Backend → **8040** |

## 📦 What's included

All 18 modules from the original spec, fully wired end-to-end:

1. Authentication (Register/Login/JWT)
2. User Profile
3. Add Skills (with level, experience, certificate)
4. Learning Interests / Goals
5. Matching Engine (skill + city + availability + language + rating scoring)
6. Search Users (with filters)
7. Public Profile View
8. Swap Requests (send / accept / reject)
9. Notification System (real-time bell + Socket.io push)
10. Chat System (real-time, typing indicator, read receipts)
11. Session Scheduling (online/offline, calendar)
12. Learning Dashboard (charts, streaks, hours)
13. Progress Tracking (teacher/learner updates, progress bar)
14. Resource Sharing (PDF/video/GitHub links/notes)
15. Reviews & Ratings
16. Gamification (badges + leaderboard)
17. Bookmarks
18. **Full Admin Panel** (users, skills, categories, swaps, sessions, reviews, badges, announcements, analytics)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas cluster

### 1. Backend

```bash
cd server
npm install
# edit .env if needed (Mongo URI, ports, JWT secret)
npm run seed     # seeds categories, skills, badges, admin + 3 demo users
npm run dev      # starts on http://localhost:8040
```

### 2. Frontend

```bash
cd client
npm install
npm run dev      # starts on http://localhost:5677
```

Open **http://localhost:5677** in your browser.

### Demo logins (after seeding)
| Role | Email | Password |
|---|---|---|
| Admin | admin@skillswap.com | Admin@123 |
| User (teaches Python) | alice@skillswap.com | Alice@123 |
| User (teaches UI Design) | bob@skillswap.com | Bob@123 |
| User (teaches React) | priya@skillswap.com | Priya@123 |

Alice and Bob are pre-seeded as a **perfect mutual match** (Python ⇄ UI Design) so you can see the Matching Engine work immediately.

## 📁 Folder Structure

```
SkillSwap/
├── client/                 # React + Vite + Tailwind + Framer Motion
│   ├── src/
│   │   ├── components/{common,ui,admin}
│   │   ├── pages/ (+ pages/admin)
│   │   ├── context/        # Auth & Notification context
│   │   ├── services/       # axios api.js, socket.js
│   │   └── hooks, utils, assets
│   ├── vite.config.js      # port 5677, proxies /api & /socket.io to :8040
│   └── tailwind.config.js
│
├── server/                 # Node + Express + MongoDB (Mongoose)
│   ├── config/db.js
│   ├── models/             # 12 Mongoose schemas
│   ├── controllers/
│   ├── routes/
│   ├── middleware/         # auth, error handling, uploads
│   ├── sockets/chatSocket.js
│   ├── utils/              # matchEngine.js, badgeEngine.js, generateToken.js
│   └── server.js           # port 8040
│
└── database/
    ├── seed.js             # MongoDB seed script (replaces schema.sql/seed.sql)
    └── README.md           # collection design docs
```

## 🎨 Design

Bright, high-energy color system (violet → magenta → sunny gradients), Baloo 2 display font + Inter body font, animated gradient blobs, glassmorphism navbar, hover/shadow "glow" effects throughout, and fully responsive layouts (mobile-first, tested down to 375px).
