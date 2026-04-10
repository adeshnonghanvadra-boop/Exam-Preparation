# SmartPrep

SmartPrep is a full-stack smart study planner for students. It helps users create a personalized daily study schedule based on exam date, subjects, topics, weak areas, and available study hours.

## Features

- JWT-based signup, login, logout, and protected pages
- Smart study plan generator with weak-topic prioritization
- Revision day allocation near the exam
- Dashboard with countdown, summary cards, today’s tasks, and progress
- Task completion tracking and missed-task rescheduling
- Subject-wise progress tracker and daily streak
- Editable exam details, subjects, and topics with plan regeneration
- Profile page with name, password, theme preference, and saved plans
- Responsive UI with light/dark mode, toasts, validation, empty states, and loading states

## Project Structure

```text
smartprep/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      utils/
  frontend/
    src/
      api/
      app/
      components/
      context/
      hooks/
      lib/
      pages/
```

## Backend Setup

1. Open a terminal in `/backend`
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example`
4. Add your MongoDB connection string and JWT secret
5. Start the backend:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### Optional demo data

Run this after setting up MongoDB:

```bash
npm run seed
```

Demo login:

- Email: `demo@smartprep.com`
- Password: `password123`

## Frontend Setup

1. Open a second terminal in `/frontend`
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example`
4. Start the frontend:

```bash
npm run dev
```

The app will run at `http://localhost:5173`.

## Environment Variables

### Backend

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smartprep
JWT_SECRET=replace-with-a-strong-secret
CLIENT_URL=http://localhost:5173
```

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
```

## Main API Routes

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/users/profile`
- `GET /api/users/plans`
- `GET /api/exams/dashboard`
- `POST /api/exams`
- `GET /api/exams/plans`
- `GET /api/exams/plans/:id`
- `PUT /api/exams/plans/:id/exam`
- `PUT /api/exams/plans/:id/subjects`
- `POST /api/exams/plans/:id/regenerate`
- `PATCH /api/tasks/:taskId`
- `POST /api/tasks/:taskId/reschedule`

## Notes

- The planner logic spreads topics across available study days.
- Weak topics receive additional estimated time and revision focus.
- Final days are reserved for revision sessions.
- Missed tasks can be pushed to the next available day.
