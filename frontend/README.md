# PawCare

PawCare is a React/Vite animal adoption site with a MongoDB-backed API.

## Local setup

The frontend and API must both be running for login and registration. If
submitting an account form reports that the API is unavailable, the backend
has not started or its environment settings are missing.

1. In `backend`, copy `.env.example` to `.env` and set your MongoDB URI and
   private secrets there. For PowerShell, run `Copy-Item .env.example .env`.
2. Set `MONGODB_URI` to your MongoDB connection string, `JWT_SECRET` to a
   private random value of at least 32 characters, and `ADMIN_EMAIL` /
   `ADMIN_PASSWORD` to the initial administrator credentials. Keep `.env`
   private; it is ignored by Git.
3. From the workspace root, start the API in one terminal:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

   Wait until it reports `PawCare API listening on port 5000`.

4. In a second terminal, start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

The Vite development server proxies `/api` requests to `http://localhost:5000`.
On first API startup, PawCare creates one administrator using the configured
environment values and adds the sample adoption listings if the animals
collection is empty. Public registration always creates a regular user.

## Administrator

Log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then open **Admin** in the
navigation bar (or `/admin`) to create, read, update, and delete adoption
listings. The initial administrator is only created when no administrator is
already present. Changing the environment password does not reset an existing
administrator's password; use a controlled database password-reset process.

Passwords are hashed in MongoDB. Login sessions use an HTTP-only cookie and
the API checks administrator privileges on every write request. Use HTTPS and
a same-origin reverse proxy when deploying the API and frontend.
