# Academic Achievement Hub

A platform to manage and showcase academic achievements and certifications for MRCET students.

**Live demo:** https://academicacheivementhub-1.onrender.com
_(Free-tier hosting: the server may take ~50 seconds to wake up on the first request.)_

## Features

- User registration and login (JWT authentication)
- Upload certifications and achievements
- View, manage and delete your own certifications
- Search students by branch, pass-out year and section
- View a student's certifications
- Change password
- Clean, responsive interface built with reusable UI components

## Tech stack

- **Frontend:** React, Vite, React Router, Axios
- **Styling:** Tailwind CSS, Chakra UI, Radix UI
- **Backend:** Node.js, Express, Passport, JWT
- **Database:** MongoDB (Mongoose)

## Project structure

```
client/   React + Vite frontend
server/   Express API server
```

## Screenshots

_Add 2–3 screenshots here: home/search page, upload page, and my certifications page._

## Run it locally

Backend:

```bash
cd server
npm install
# Set DB_URL to your MongoDB connection string
npm start
```

Frontend:

```bash
cd client
npm install
npm run dev
```

## Deployment

- Frontend deployed as a static site on Render (root directory `client`, build `npm install && npm run build`, publish `dist`)
- Backend deployed as a web service on Render (root directory `server`, `npm install` / `npm start`, `DB_URL` and `NODE_VERSION=20` environment variables)
- Database hosted on MongoDB Atlas
