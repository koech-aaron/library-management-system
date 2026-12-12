# Deployment Guide

This document records how to deploy the Library Management System
backend and frontend.

## Deployment architecture

-   **Source control:** GitHub
-   **Backend:** NestJS API hosted on Render
-   **Frontend:** React + Vite static site hosted on Vercel
-   **Database:** PostgreSQL hosted on Supabase

> Replace the URL placeholders in this document after the services have
> been deployed. Never include database passwords, JWT secrets, or other
> credentials in this file.

## 1. Prepare the repository

1.  Confirm the backend and frontend build successfully on the local
    machine.
2.  Confirm `api/.env` and `client/.env` are excluded from Git.
3.  Confirm the latest deployment-ready changes are committed and pushed
    to the GitHub `main` branch.
4.  Confirm `api/package-lock.json` and `client/package-lock.json` are
    committed.

## 2. Deploy the backend to Render

1.  Sign in to [Render](https://render.com/).
2.  Choose **New → Web Service**.
3.  Connect the GitHub account and select
    `koech-aaron/library-management-system`.
4.  Configure the service:

  Render setting   Value
  ---------------- ------------------------------------------------------
  Name             `library-management-api` (or another available name)
  Runtime          Node
  Branch           `main`
  Root Directory   `api`
  Build Command    `npm ci && npx prisma generate && npm run build`
  Start Command    `npm run start:prod`

The build command installs the API dependencies, generates the Prisma
client, and compiles the NestJS application. The start command runs the
compiled application.

### Backend environment variables

In the Render service's **Environment** section, add:

  Key              Value
  ---------------- -----------------------------------------
  `DATABASE_URL`   Supabase pooled connection string
  `DIRECT_URL`     Supabase direct connection string
  `JWT_SECRET`     The project's strong JWT signing secret
  `NODE_ENV`       `production`

Use the actual values from the secure project environment. Do not place
the values in GitHub, screenshots, or this document.

The API reads `PORT` from the hosting environment and listens on
`0.0.0.0`. Render supplies the port automatically.

5.  Save the settings and deploy.
6.  Open the Render deployment logs. Wait until the build and service
    start successfully.
7.  Record the deployed API base URL here:

**Backend URL:** \[Add Render URL\]

### Database migrations

Before using the deployed API, make sure the Supabase database has all
committed Prisma migrations applied.

Run the following command from the `api` directory in a terminal where
`DIRECT_URL` is configured to point to the production Supabase database:

``` bash
npx prisma migrate deploy
```

This applies pending migration files; it does not create a new
migration. Do not use `prisma db push` as a substitute for the committed
production migration history.

If using a Render paid service that supports a pre-deploy command,
`npx prisma migrate deploy` can be configured as that command. Render's
pre-deploy command is not available on its Free web service plan, so on
a Free plan run the migration command separately before testing the live
API.

If the production database has not yet been populated with the project's
initial data, review the seed script and configure its required
librarian credentials securely before running the seed. Do not run a
seed blindly against a database containing important data.

## 3. Verify the backend

1.  Open the deployed API base URL.
2.  The root path `/` may return `404` because the application does not
    define a root route. This alone does not mean the server is down.
3.  Test a real API endpoint such as:

``` text
https://YOUR-RENDER-SERVICE.onrender.com/books
```

4.  Confirm the response is successful and book data is returned.
5.  Test registration and login to confirm JWT authentication works.

**Deployed API URL:** https://library-management-api-eg3e.onrender.com

## 4. Deploy the frontend to Vercel

1.  Sign in to [Vercel](https://vercel.com/).
2.  Choose **Add New → Project**.
3.  Import the same GitHub repository:
    `koech-aaron/library-management-system`.
4.  Configure the project:

  Vercel setting     Value
  ------------------ -----------------
  Framework preset   Vite
  Root Directory     `client`
  Build Command      `npm run build`
  Output Directory   `dist`

5.  Add the frontend environment variable:

  -----------------------------------------------------------------------
  Key                                 Value
  ----------------------------------- -----------------------------------
  `VITE_API_URL`                      The deployed Render API base URL,
                                      without a trailing slash

  -----------------------------------------------------------------------

6.  Deploy the project.
7.  Record the live frontend URL:

**Frontend URL:** https://library-management-system-lovat-eta-40.vercel.app/

## 5. Connect frontend and backend

After Vercel provides the frontend URL:

1.  Open the Render service's environment/settings.
2.  If restricting CORS, update the backend CORS configuration to allow
    the exact deployed Vercel origin.
3.  Redeploy the backend after changing CORS.
4.  Confirm `VITE_API_URL` points to the Render API URL, not localhost.
5.  Redeploy the frontend if its environment variable changes.

## 6. Production smoke-test checklist

-   [✓] Frontend loads from its Vercel URL.
-   [✓] Book catalogue loads from the deployed API.
-   [✓] Search and genre filtering work.
-   [✓] User registration works.
-   [✓] User login works.
-   [✓] Reading list works for the logged-in account.
-   [✓] Book review can be created, edited, and deleted.
-   [✓] Borrow request can be submitted and viewed.
-   [✓] Librarian can access protected librarian features.
-   [✓] Space booking can be submitted.
-   [✓] API logs show no repeated startup or database errors.


## 7. Deployment issues and resolutions

  Issue                          Cause           Resolution
  ------------------------------ --------------- -------------
Prisma Deployment failed| Render could not find .env/config because development dependencies were omitted| Changed the Render build command to npm ci --include=dev && npx prisma generate && npm run build

## 8. Final deployment details

-   **GitHub repository:**
    https://github.com/koech-aaron/library-management-system
-   **Backend host:** Render
-   **Backend URL:** https://library-management-api-eg3e.onrender.com
-   **Frontend host:** Vercel
-   **Frontend URL:** https://library-management-system-lovat-eta-40.vercel.app/
-   **Database host:** Supabase PostgreSQL

