# JobFinder – Job Application Portal

JobFinder is a React, Express, and MongoDB job portal with public job search, applicant accounts, resume uploads, application tracking, and an admin dashboard.

## Run locally

1. Install frontend dependencies in `frontend` with `npm install`.
2. Install backend dependencies in `backend` with `npm install`.
3. Create `backend/.env` with:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_long_random_secret
   PORT=5000
   ```

   Keep this file private and do not commit it. `ADMIN_EMAIL` is only used by the one-time local promotion script described below; registration and login never grant administrator access.

4. Start the API from `backend` with `npm run dev`.
5. Start the frontend from `frontend` with `npm run dev`.
6. Register the account that should administer the portal using the frontend.
7. To grant that existing account administrator access, temporarily add its email as `ADMIN_EMAIL` in `backend/.env`, then run `npm run promote-admin` from `backend`. The script only updates an existing account and refuses to create a user or promote a second admin. Remove `ADMIN_EMAIL` from `.env` after the setup succeeds, then sign out and back in to refresh the session.

The frontend uses `http://localhost:5000/api` by default. Set `VITE_API_URL` in `frontend/.env` to override it.

## Features

- Search and filter active jobs by title, location, category, and job type.
- Register and sign in with a seven-day JWT session.
- Update a profile and upload, download, replace, or remove a PDF, DOC, or DOCX resume (maximum 5 MB).
- Apply to jobs and review application status from **My applications**.
- Create, edit, and delete jobs; review applications and update their status in the admin dashboard.
- Admin routes and APIs require an administrator account. New registrations always receive the normal user role.

Resume files are stored in `backend/uploads/resumes` and are excluded from Git. Use persistent private storage when deploying; local disk uploads are not suitable for ephemeral hosting.
