# Library Management System

A web-based library management system that helps patrons discover books,
manage personal reading lists, request book loans, book library spaces,
and review books. Librarians can manage borrowing and booking workflows
through role-protected features.

## Project links

-   **GitHub repository:**
    https://github.com/koech-aaron/library-management-system
-   **Live frontend:** \[Add the deployed frontend URL\]
-   **Live backend API:** https://library-management-api-eg3e.onrender.com

## Features

### Patron features

-   Browse the library book catalogue.
-   Search, filter, and sort books.
-   View individual book details.
-   Register and log in securely.
-   Maintain an account-based reading list.
-   Submit and track book borrowing requests.
-   Book available library spaces.
-   Submit, edit, and delete book reviews with star ratings.
-   View personal borrowing and booking information.

### Librarian features

-   Access librarian-protected dashboard functionality.
-   View borrowing requests.
-   Approve or reject borrowing requests.
-   Process book returns and calculate overdue fines.
-   View library space bookings.

### Additional system features

-   JWT-based authentication.
-   Role-based access control for patrons and librarians.
-   PostgreSQL database hosted on Supabase.
-   Prevention of overlapping space bookings.
-   Prevention of duplicate reviews by the same user for the same book.

## Technology stack

  Area                    Technology
  ----------------------- ------------------------------------
  Frontend                React, Vite, JavaScript
  Routing                 React Router
  Backend                 NestJS, TypeScript
  ORM / database access   Prisma
  Database                PostgreSQL (Supabase)
  Authentication          JWT, Passport, bcrypt
  Validation              class-validator, class-transformer
  Testing                 Jest, Supertest
  Version control         Git and GitHub
  Deployment              Render (API), Vercel (frontend)

## Repository structure

``` text
library-management-system/
├── api/       # NestJS backend and Prisma schema/migrations
├── client/    # React + Vite frontend
├── docs/      # Project documentation and screenshots
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
```

## Local setup

### Requirements

-   Node.js and npm
-   Git
-   A PostgreSQL database (the project uses Supabase)
-   A code editor such as Visual Studio Code

### 1. Clone the repository

``` bash
git clone https://github.com/koech-aaron/library-management-system.git
cd library-management-system
```

### 2. Configure the backend

``` bash
cd api
npm install
```

Create an `api/.env` file. Add the connection strings and JWT secret
supplied by your database and project configuration. Do not commit this
file.

``` env
DATABASE_URL="your-pooled-postgresql-connection-string"
DIRECT_URL="your-direct-postgresql-connection-string"
JWT_SECRET="your-long-random-secret"
```

Generate the Prisma client and apply existing migrations:

``` bash
npx prisma generate
npx prisma migrate deploy
```

If setting up a fresh development database and the project seed is
required, configure `LIBRARIAN_EMAIL` and `LIBRARIAN_PASSWORD` in the
local environment, then run the seed command configured in
`prisma.config.ts`:

``` bash
npx prisma db seed
```

Start the backend:

``` bash
npm run start:dev
```

The API uses port `3000` by default unless `PORT` is set.

### 3. Configure the frontend

Open a second terminal:

``` bash
cd client
npm install
```

Create `client/.env` with the backend base URL:

``` env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

``` bash
npm run dev
```

Vite displays the local frontend address in the terminal, normally
`http://localhost:5173`.

### 4. Build and lint checks

From `api/`:

``` bash
npm run build
npm test -- --runInBand
```

From `client/`:

``` bash
npm run lint
npm run build
```

## Database configuration

The application uses PostgreSQL through Prisma. `DATABASE_URL` is used
by the running NestJS application. `DIRECT_URL` is used by the Prisma
CLI configuration for database operations such as migrations. Keep both
values private and do not commit `.env` files.

## Screenshots

Add current screenshots of the running application in the
`docs/screenshots/` directory and update the links below.

-   [ ] Home page / book catalogue
-   [ ] Book details and reviews
-   [ ] Login / registration
-   [ ] Patron dashboard and reading list
-   [ ] Borrow request workflow
-   [ ] Space booking form
-   [ ] Librarian dashboard

Example Markdown image:

``` md
![Book catalogue](docs/screenshots/book-catalogue.png)
```

## Deployment

Deployment instructions, environment variables, migration steps, and
troubleshooting notes are documented in [DEPLOYMENT.md](DEPLOYMENT.md).

## Author

**Project type:** Software Engineering Capstone\
**Contributor:** See [CONTRIBUTIONS.md](CONTRIBUTIONS.md).
