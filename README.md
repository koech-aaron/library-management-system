# Library Management System

## Project Overview

The Library Management System is a full-stack web application designed to support library operations and allow patrons to browse and explore books in a digital catalogue.

The application consists of a NestJS backend, a PostgreSQL database managed using Prisma ORM, and a React frontend built with Vite.

The system provides book and genre management functionality, user authentication, and a responsive interface for browsing, searching, filtering and viewing book details.

## Technologies Used

### Backend
- Node.js
- TypeScript
- NestJS
- Prisma ORM 7
- PostgreSQL
- Supabase
- JWT Authentication

### Frontend
- React
- Vite
- JavaScript (JSX)
- React Router DOM
- CSS

## Project Structure

```text
library-management-system/
│
├── api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   ├── package.json
│   └── .env
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
│
├── docs/
└── README.md
```

## Backend Features

- REST API developed using NestJS.
- Database operations handled using Prisma ORM.
- PostgreSQL database hosted on Supabase.
- User registration and login.
- JWT-based authentication.
- Role-based access control for patrons and librarians.
- Book management and retrieval.
- Genre management.
- Book filtering, searching and pagination.

## Frontend Features

The React frontend provides a user-friendly interface for browsing the library catalogue.

Implemented features include:

- Responsive book catalogue displaying available books.
- Individual book cards showing titles, authors, publication years and genres.
- Book details page displaying additional information, including ISBN and available copies.
- Genre-based filtering.
- Live book searching by title and author.
- Debounced search input to reduce unnecessary API requests.
- Sorting books alphabetically by title or author.
- Loading, error and empty-result states.
- Skeleton loading placeholders while book data is being retrieved.
- Navigation between the catalogue and individual book detail pages using React Router.

## Database Models

The database uses PostgreSQL and includes the following main entities:

- **User:** Stores user information, email addresses, passwords and assigned roles.
- **Genre:** Stores book categories.
- **Book:** Stores book information and references its genre.
- **Review:** Stores book reviews associated with users and books.

The Role enum defines two user roles:

- PATRON
- LIBRARIAN

## Schema Decisions

The Book model references Genre through a foreign key (`genreId`) instead of embedding genre information directly into each book.

This design creates a one-to-many relationship: one genre can have many books, while each book belongs to one genre.

Using a separate Genre table avoids data duplication, improves consistency and makes it easier to update or manage book categories. It also allows PostgreSQL to enforce referential integrity through foreign-key constraints.

The system also uses relational associations between users, books and reviews to maintain data consistency.

## Database Setup

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd library-management-system
```

### 2. Install backend dependencies

```bash
cd api
npm install
```

### 3. Configure environment variables

Create or update the `api/.env` file with the required database connection details and application configuration.

The environment file should contain the necessary variables, including:

- DATABASE_URL
- DIRECT_URL
- JWT_SECRET
- LIBRARIAN_EMAIL
- LIBRARIAN_PASSWORD

Use your own database credentials and secure application secrets. Do not commit the `.env` file.

### 4. Apply database migrations

```bash
npx prisma migrate dev
```

### 5. Generate the Prisma Client

```bash
npx prisma generate
```

### 6. Seed the database

```bash
npx prisma db seed
```

The seed script creates the initial genres, sample books and librarian account. It uses upsert operations to avoid recreating existing records with the same unique identifiers.

## Frontend Setup

### 1. Navigate to the client directory

From the project root:

```bash
cd client
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure the frontend environment

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:3000
```

This variable specifies the URL of the NestJS backend API.

### 4. Start the frontend development server

```bash
npm run dev
```

The Vite development server will normally be available at:

```text
http://localhost:5173
```

## Running the Backend

Open a separate terminal, navigate to the `api` directory and run:

```bash
npm run start:dev
```

The NestJS backend will normally run at:

```text
http://localhost:3000
```

Both the backend and frontend development servers must be running for the application to operate correctly.

## Building the Frontend

To generate an optimized production build, navigate to the `client` directory and run:

```bash
npm run build
```

The generated production files are placed in the `client/dist` directory.

## Seed Data

The initial database seed contains:

- 4 genres:
  - Fiction
  - Science
  - Technology
  - History
- 16 sample books.
- A librarian account configured through environment variables.

## Prisma Service

The PrismaService integrates Prisma Client with NestJS and manages database connections through NestJS lifecycle hooks.

It provides database access to application services while maintaining a centralized approach to database connectivity.

## Prisma ORM vs Document Databases

Prisma works well with relational databases such as PostgreSQL because it provides structured models, relationships, migrations and foreign-key constraints.

A document database such as MongoDB stores data in flexible document structures, making it useful when records have varying fields or nested data.

For this library system, Prisma with PostgreSQL is suitable because books, genres, users and reviews have clear relationships and benefit from relational data integrity.

## Conclusion

The Library Management System combines a structured relational database, a RESTful backend API and a responsive React frontend.

The application demonstrates the use of modern web development technologies, database relationships, authentication, API integration and interactive frontend functionality to support digital library operations.
