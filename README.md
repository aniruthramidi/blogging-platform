# 🚀 Blogging Platform (Full-Stack Node.js & React)

A production-grade full-stack blogging application adhering strictly to **Node.js Backend Best Practices**, paired with a modern React + Vite frontend.

---

## 🌟 Key Features & Best Practices Implementation

### Backend Best Practices (Node.js & Express)
1. **Error Handling & Stability**: Custom `ApiError` hierarchy, `asyncHandler` error forwarding, and global error handling returning consistent JSON responses (`{ success: false, error: ... }`).
2. **Environment Configuration**: Secrets in `.env` (validated at startup via `env.config.js`). `.env.example` provided.
3. **Request Validation**: Zod schema validation for request `body`, `query`, and `params`.
4. **Security Practices**: `helmet` security headers, `cors`, `bcryptjs` password hashing, and payload size limits.
5. **Logging & Monitoring**: Custom structured logger (timestamps & levels), Morgan HTTP logging, and `/health` monitoring endpoint.
6. **Folder Structure & Modularity**: Clean SRP architecture (`config/`, `models/`, `services/`, `controllers/`, `routes/`, `validators/`, `middleware/`, `utils/`).
7. **Database & Query Safety**: Mongoose ODM schemas, compound text index for search on `title` and `content`, parameterized queries.
8. **Performance Optimization**: Event-loop non-blocking async operations, `.lean()` query optimizations for read actions, indexed pagination.
9. **Graceful Shutdown**: `SIGTERM` and `SIGINT` process signal handlers in `server.js` closing server and MongoDB connections cleanly.

### Frontend Features (React + Vite + Tailwind CSS)
- **Interactive Blog Feed**: Live text search, tag filtering, and page navigation controls.
- **Full Article View & Comments**: Detailed post modal with live comment insertion and author deletion.
- **Post CRUD**: Create, edit, and delete articles (protected by auth authorization).
- **Auth System**: JWT token persistence, login & registration dialogs with Zod validation feedback.

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (or `mongodb-memory-server` included automatically for local testing)

### Backend Setup
```bash
cd backend
npm install
npm start
```
*Backend runs on `http://localhost:5005` (Health check: `http://localhost:5005/health`).*

Run tests:
```bash
npm test
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 📝 License
ISC
