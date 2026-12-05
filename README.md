# TaskFlow

TaskFlow is a MERN task manager with a Kanban board, account-based task ownership, and a responsive React interface.

## Features

- Account signup and login
- JWT-protected task endpoints
- Kanban columns for To do, In progress, and Done
- Drag-and-drop and button-based task movement
- Task priorities, due dates, descriptions, and tags
- Search and priority filtering
- Progress indicator and light/dark themes
- Export your own tasks as a CSV file
- User-scoped task queries

## Stack

- Frontend: React, Vite, React Router, CSS
- Backend: Node.js, Express, Mongoose
- Database: MongoDB
- Authentication: bcryptjs and JSON Web Tokens

## Run locally

### Requirements

- Node.js 18+
- MongoDB locally or a MongoDB Atlas connection

### Backend

```bash
cd server
npm install
```

Create `server/.env` (do not commit it):

```env
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Start the API:

```bash
npm run dev
```

### Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local Vite URL shown in the terminal (normally http://localhost:5173).

## API routes

Task routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/tasks` | List the signed-in user's tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/export/csv` | Download the signed-in user's tasks as CSV |
| PUT | `/api/tasks/:id` | Update a task owned by the signed-in user |
| DELETE | `/api/tasks/:id` | Delete a task owned by the signed-in user |

Task fields: `title`, `status` (`todo`, `doing`, `done`), `priority` (`low`, `medium`, `high`), `description`, `tags` (up to six), and `due`.

## Validation and security

- Signup validates the name, email, and password; passwords are hashed with bcrypt.
- Login and signup share a basic in-memory IP rate limit (10 requests per 15 minutes). This is suitable as a lightweight demo safeguard, not a replacement for a shared production rate limiter behind multiple server instances.
- JWTs expire after seven days.
- Task reads, updates, deletes, and CSV exports are scoped to the authenticated user.
- CSV values are escaped, and formula-leading values are prefixed to reduce spreadsheet formula injection risk.
- Invalid task IDs and validation errors return client errors rather than generic server errors.
- The API limits JSON request bodies to 100 KB and disables the Express identification header.
- Set `CLIENT_ORIGIN` to the exact deployed frontend origin before deployment.

## Current limitations

This is a portfolio/demo application. It does not yet include automated backend integration tests, email verification, password reset, refresh-token rotation, or a distributed rate limiter. Add those before treating it as a production service.
