# Team Task Manager

A full-stack Team Task Manager built with React, Express, MongoDB, and Vanilla CSS. 
Features authentication, role-based access control (Admin/Member), project and task management, and a dashboard for tracking.

## Tech Stack
- **Frontend**: React (Vite), React Router, Axios, Custom Vanilla CSS
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT Auth
- **Monorepo Setup**: Root `package.json` for managing both frontend and backend concurrently

## Local Development Setup

1. **Install Dependencies**
   Run the following command at the root to install all dependencies for frontend and backend:
   ```bash
   npm run install-all
   ```

2. **Configure Environment Variables**
   In the `/backend` directory, check the `.env` file. By default, it connects to a local MongoDB instance. If you don't have MongoDB installed locally, replace the `MONGO_URI` with a MongoDB Atlas URI.
   ```
   PORT=5000
   
   JWT_SECRET=supersecretjwtkey_for_task_manager
   ```

3. **Start the Development Server**
   At the root of the project, run:
   ```bash
   npm run dev
   ```
   This will start both the Express backend (port 5000) and the Vite frontend (port 5173). The frontend is configured to proxy API requests to the backend.

## Deployment to Railway

This project is already structured for unified deployment on Railway as a single app. 
The Express backend will automatically serve the built React application in production.

1. **Create a GitHub Repository**: Push all these files to your GitHub.
2. **Connect to Railway**: Go to Railway.app, create a new project, and select "Deploy from GitHub repo".
3. **Add Environment Variables**: In your Railway project settings, add the following variables:
   - `MONGO_URI` = Your MongoDB URI (You can also provision a MongoDB database directly in Railway)
   - `JWT_SECRET` = A strong secret key for JWT
4. **Deploy**: Railway will automatically detect the root `package.json`, run `npm install`, then run `npm run build` (which builds the Vite React app), and finally run `npm start` (which boots the Express server to serve the API and the React files).

## Features & Usage
- **Signup**: When creating an account, you can select whether to register as a Member or an Admin (this is an open dropdown for easy testing).
- **Projects**: Only Admins can create new projects. Once created, Admins can add members and create tasks within that project.
- **Tasks**: Tasks have a title, description, assignee, due date, and status (To Do, In Progress, Done). Both Admins and assigned Members can change the task status.
- **Dashboard**: Displays a quick overview of your assigned tasks and their status.
