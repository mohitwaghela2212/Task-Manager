# Full Stack Task Manager

A beautifully designed, modern task manager built to demonstrate full-stack capabilities with React and Node.js. 

## Features
- **Frontend**: Built with React (Vite) and Vanilla CSS for a custom, sleek dark-mode design with smooth gradients and animations.
- **Backend**: Express.js REST API providing solid endpoints.
- **Data Persistence**: File-system-based local storage (`data/tasks.json`) ensures tasks survive across server restarts!
- **Core Functionality**: Create, read, update, delete, complete, and filter tasks.
- **Bonus Included**: Double click or press the edit icon to inline-edit a task's title! Filters included. Beautiful UI.

## Getting Started

You will need to run the backend and the frontend servers concurrently in two separate terminal windows.

### 1. Setup Backend
Open a terminal and navigate to the backend directory:
```bash
cd backend
npm install
node server.js
```
*The backend API runs on `http://localhost:5000`.*

### 2. Setup Frontend
Open a second terminal and navigate to the frontend directory:
```bash
cd frontend
npm install
npm run dev
```
*The frontend will typically run on `http://localhost:5173`.*

## API Endpoints
- `GET /tasks` - Retrieve all tasks
- `POST /tasks` - Create a new task
- `PATCH /tasks/:id` - Update task (title or completion status)
- `DELETE /tasks/:id` - Delete a task

## Tech Stack
- **Frontend**: React 18, Vite
- **Backend**: Node.js, Express, uuid, cors
