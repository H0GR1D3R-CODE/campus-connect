# Campus Connect

A full-stack MERN application for managing campus clubs and events. Students can browse
clubs, check out upcoming events and RSVP with one click. Club admins run their own club's
event calendar and see who's coming. A site admin onboards new clubs and keeps the campus
directory up to date.

Built as a BCA third-year portfolio project to practice authentication, role-based access
control, and full CRUD across a related set of resources (users, clubs, events, RSVPs).

## Features

- Email/password authentication with JWT and bcrypt-hashed passwords
- Three user roles with different permissions: `student`, `club_admin`, `site_admin`
- Browse clubs with search and category filtering
- Club detail pages listing upcoming and past events
- One-click RSVP / cancel-RSVP on events, with live attendee counts and capacity limits
- Club admin dashboard to create, edit and delete their club's events, and view attendee lists
- Site admin dashboard to create clubs and assign a club admin to each one
- Student dashboard showing everything they've RSVPed to, split into upcoming/past
- Consistent JSON error responses and server-side input validation
- Seed script with realistic demo data, including one account per role
- API tests written with Jest and Supertest

## Tech stack & architecture

**MongoDB, Express, React, Node.js (MERN)**

- **Backend:** Node.js + Express REST API, Mongoose ODM against MongoDB, JWT-based auth,
  role-based middleware, centralized error handling.
- **Frontend:** React (Vite), React Router for client-side routing, a small Context-based
  auth store, Axios for API calls.
- **Database:** MongoDB, four collections - `users`, `clubs`, `events`, `rsvps`.

```
                         ┌───────────────────────┐
                         │        Browser         │
                         │  React SPA (Vite dev   │
                         │  server / static build)│
                         └───────────┬─────────────┘
                                     │  fetch/axios (JSON, JWT in
                                     │  Authorization header)
                                     ▼
                         ┌───────────────────────┐
                         │   Express REST API     │
                         │  routes → middleware   │
                         │  (auth, RBAC) →         │
                         │  controllers            │
                         └───────────┬─────────────┘
                                     │  Mongoose
                                     ▼
                         ┌───────────────────────┐
                         │       MongoDB           │
                         │  users / clubs / events │
                         │  / rsvps                 │
                         └───────────────────────┘
```

Request flow for a protected write, e.g. creating an event:

```
client → POST /api/events (Bearer token)
       → protect middleware verifies JWT, loads req.user
       → authorize('club_admin', 'site_admin') checks role
       → controller checks the user actually manages that club
       → Mongoose writes to MongoDB
       → JSON response
```

## Project structure

```
campus-connect/
├── server/
│   ├── config/
│   │   └── db.js                 # Mongoose connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Club.js
│   │   ├── Event.js
│   │   └── RSVP.js
│   ├── middleware/
│   │   ├── auth.js               # protect / authorize / optionalAuth
│   │   ├── validate.js           # express-validator error collector
│   │   └── errorHandler.js       # asyncHandler, ApiError, notFound, errorHandler
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── clubController.js
│   │   ├── eventController.js
│   │   └── rsvpController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── clubRoutes.js
│   │   ├── eventRoutes.js
│   │   └── rsvpRoutes.js
│   ├── tests/
│   │   ├── setup.js              # in-memory MongoDB for tests
│   │   ├── auth.test.js
│   │   └── club.test.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/axios.js          # axios instance, attaches JWT
│   │   ├── context/AuthContext.jsx
│   │   ├── components/           # Navbar, cards, dashboards, PrivateRoute
│   │   ├── pages/                # Home, Login, Register, Clubs, ClubDetail,
│   │   │                         # EventDetail, Dashboard, NotFound
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- Node.js 18+ and npm
- A running MongoDB instance (local `mongod` or a connection string like MongoDB Atlas)

### 1. Backend setup

```bash
cd server
npm install
cp .env.example .env   # then edit .env if needed
```

`.env` values:

| Variable | Description | Example |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/campusconnect` |
| `JWT_SECRET` | Secret used to sign JWTs | any long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `PORT` | API port | `5000` |
| `CLIENT_ORIGIN` | Allowed CORS origin(s) | `http://localhost:5173` |

Seed the database with sample clubs, events and one account per role:

```bash
node seed.js
```

Start the API:

```bash
npm run dev     # nodemon, auto-restarts on changes
# or
npm start
```

The API runs on `http://localhost:5000` by default. `GET /api/health` returns `{ status: "ok" }`
when it's up.

### 2. Frontend setup

```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL should point at the running API
npm run dev
```

The app runs on `http://localhost:5173` by default.

### 3. Seeded demo accounts

All seeded accounts use the password `password123`.

| Role | Email | Notes |
|---|---|---|
| Site admin | `admin@campusconnect.edu` | Can create clubs and assign club admins |
| Club admin | `rohan.codeclub@campusconnect.edu` | Manages "Code Craft Society" |
| Club admin | `priya.drama@campusconnect.edu` | Manages "Dramatics Circle" |
| Student | `aditya@campusconnect.edu` | Has existing RSVPs to explore the dashboard |

### 4. Running tests

```bash
cd server
npm test
```

Tests spin up an in-memory MongoDB instance (via `mongodb-memory-server`), so they don't
touch your real database.

## API route summary

All routes are prefixed with `/api`. Protected routes require an `Authorization: Bearer <token>`
header.

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new student account |
| POST | `/auth/login` | Public | Log in, returns a JWT |
| GET | `/auth/me` | Private | Get the logged-in user's profile |
| GET | `/clubs` | Public | List clubs (`?category=`, `?search=`) |
| GET | `/clubs/:id` | Public | Get a single club |
| POST | `/clubs` | site_admin | Create a club |
| PUT | `/clubs/:id` | site_admin or that club's club_admin | Update a club |
| DELETE | `/clubs/:id` | site_admin | Delete a club and its events/RSVPs |
| GET | `/events` | Public | List events (`?club=`, `?upcoming=true`) |
| GET | `/events/:id` | Public | Get a single event, includes `myRsvp` if authenticated |
| POST | `/events` | club_admin (own club) or site_admin | Create an event |
| PUT | `/events/:id` | club_admin (own club) or site_admin | Update an event |
| DELETE | `/events/:id` | club_admin (own club) or site_admin | Delete an event and its RSVPs |
| GET | `/events/:id/attendees` | club_admin (own club) or site_admin | List attendees for an event |
| POST | `/events/:id/rsvp` | Private | RSVP the current user to an event |
| DELETE | `/events/:id/rsvp` | Private | Cancel the current user's RSVP |
| GET | `/rsvps/me` | Private | List the current user's RSVPs |

### Example requests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Student","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@campusconnect.edu","password":"password123"}'

# List clubs
curl http://localhost:5000/api/clubs

# RSVP to an event (replace :id and :token)
curl -X POST http://localhost:5000/api/events/:id/rsvp \
  -H "Authorization: Bearer :token"
```

## Design notes

- **Roles are additive permissions, not separate apps.** A `club_admin` is a normal user with a
  `club` reference; the same login screen and dashboard route adapt based on `user.role`.
- **New clubs are created by site admins only,** since a `club_admin` account is meant to
  manage a club that already exists - a site admin can optionally assign an admin by email at
  creation time.
- **RSVPs are upserted, not duplicated.** Cancelling and re-RSVPing toggles a `status` field on
  a single document per `(event, user)` pair rather than creating new rows each time.
- **Attendee counts are computed server-side** via aggregation so the client never has to fetch
  every RSVP just to show a number.

## What I learned

Building this project was my first time putting a role-based permission system together end
to end - figuring out where checks belong (route-level `authorize()` vs. controller-level
"do you actually own this resource" checks) made the difference between "looks secure" and
actually being secure. I also had to think carefully about data modeling: RSVPs needed a
unique compound index on `(event, user)` so a user can't accidentally RSVP twice, which isn't
something you run into on simpler CRUD apps. Writing the Jest/Supertest suite against an
in-memory MongoDB instance was also new to me, and it caught a couple of validation bugs
before I even opened the browser.

## Future improvements

- Email notifications when an RSVPed event is updated or cancelled
- Pagination and infinite scroll on the clubs and events lists
- Image uploads for club logos and event banners instead of a flat color
- A calendar view of events across all clubs
- Waitlists for events that hit capacity
- Refresh tokens instead of a single long-lived JWT

## License

MIT - see [LICENSE](LICENSE).
