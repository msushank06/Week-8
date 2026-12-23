# Taskflow — Full-Stack Task Management

Taskflow is a React + Express + MongoDB task manager with JWT login/signup and user-scoped CRUD operations.

## Requirements
- Node.js 20.19+ or 22.12+
- MongoDB Atlas account or local MongoDB
- npm

## 1. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set:
- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: a private random secret (32+ characters recommended)
- `PORT`: backend port, default `3000`

Never commit `.env`. The example file contains placeholders only.

## 2. Start the backend
```bash
cd backend
npm run dev
```
The API listens at `http://localhost:3000`. Check `http://localhost:3000/api/health`.

## 3. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to port 3000.

## API overview
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Create account | No |
| POST | `/api/auth/login` | Login and receive JWT | No |
| GET | `/api/auth/me` | Current user | Bearer JWT |
| GET | `/api/tasks` | List own tasks | Bearer JWT |
| POST | `/api/tasks` | Create task | Bearer JWT |
| PATCH | `/api/tasks/:id` | Edit or complete task | Bearer JWT |
| DELETE | `/api/tasks/:id` | Delete own task | Bearer JWT |

Each task is linked to its owner. A user cannot read, update, or delete another user's task.

## Database
MongoDB creates the database and `tasks` / `users` collections when the first documents are inserted. Register an account in the frontend, then create a task to initialize the collections. Passwords are hashed with bcrypt before storage. JWTs expire after two hours and are kept in frontend memory; refreshing the browser clears the token and requires another login.

## GitHub submission
Before pushing:
1. Confirm `backend/.env` is ignored and not tracked.
2. If credentials were ever committed, rotate them and remove them from Git history.
3. Commit the `frontend/`, `backend/`, `.env.example`, `.gitignore`, and this README.
4. Set the GitHub repository visibility to Public and paste its URL into the project report.

## Notes
- All task endpoints require JWT authentication.
- Deletion updates the React state only after the API returns HTTP 204.
- API errors are displayed in dismissible notification bars.
- The frontend shows loading skeletons while task data is being fetched.
