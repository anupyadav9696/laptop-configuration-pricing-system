# Laptop Configuration & Pricing Management System

This is a MERN stack project I built for assignment. The idea is
simple — a sales executive can log in, manage laptop components (like
processors, RAM, storage etc.), build a laptop configuration by picking one
component from each category, and the app calculates the total price
automatically. It also keeps old prices safe even if component prices change
later, and lets you search through saved configurations.

## Tech used

- Frontend: React (Vite), React Router, Context API, Axios, Tailwind CSS
- Backend: Node.js, Express.js (single app.js file, no controllers/services layer)
- Database: MongoDB (Mongoose)
- Auth: JWT + bcrypt password hashing

## Folder structure

```
laptop-config-app/
  backend/
    app.js              -> everything: routes, logic, all in one file
    models/
      User.js
      Component.js
      Configuration.js
    middleware/
      auth.js            -> checks JWT token on protected routes
    config/
      db.js              -> connects to MongoDB
    seed.js               -> one-time script to create a login user
  frontend/
    src/
      components/       -> reusable UI pieces
      pages/            -> actual pages (Login, Components, etc.)
      context/           -> AuthContext for login state
      services/            -> axios calls to backend
      assets/
      App.jsx
```

Backend is kept intentionally simple here — no controllers, no services, no
separate route files. Every endpoint (`app.get`, `app.post`, `app.put`,
`app.delete`) is written directly in `app.js` with its full logic inline,
using Mongoose queries directly (`Component.find()`, `Configuration.create()`
etc). This matches how I built my earlier Express project in this course.

## How to run this project

### 1. Backend setup

```
cd backend
npm install
```

Rename  update `MONGO_URI` if you're using MongoDB
Atlas instead of a local database.

Since there is no registration page in this project, you need to create the
first login user manually by running:

```
npm run seed
```

This creates a user with:
- email: `admin@example.com`
- password: `admin123`

Then start the server:

```
npm run dev
```

Backend will run on `http://localhost:5000`

### 2. Frontend setup

Open a new terminal:

```
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173` (Vite's default port).

### 3. Using the app

1. Go to `http://localhost:5173`, you'll be redirected to the login page.
2. Log in using the seeded admin credentials.
3. Go to "Components" and add a few components for each category (at least
   one Processor, one RAM, one Storage, and so on — the configuration builder
   needs at least one option per category to work).
4. Go to "New Configuration", give it a name, pick one component from each
   dropdown, and you'll see the price breakdown update as you select.
5. Save it, then check "All Configurations" to view, edit or search for it.
6. Try changing a component's price in the Components page, then open an old
   saved configuration — it should still show the old price. Create a new
   configuration with the same component and it'll use the new price. That's
   the historical pricing feature working as expected.

## A few implementation notes

- Prices are stored as a "snapshot" (name + price) inside each configuration
  document at the time it's saved, separately from the live component prices.
  That's what makes old quotations stay accurate even after price changes.
- All price calculation happens directly inside the `POST /configurations`
  and `PUT /configurations/:id` route handlers in `app.js` — there's a small
  loop over the 8 component categories that fetches each selected component
  and adds up the price. No separate service function, on purpose.
- Every route except `/login` is protected using the `auth` middleware in
  `middleware/auth.js`, which just checks for a valid JWT token.
- There's no dashboard, charts, or extra pages — just the exact pages the
  assignment asked for.
