# 🎉 EventHive API

An Event & Ticket Booking backend. Organizers create events, attendees book tickets, and the API keeps the seat count correct.

- **Live URL:** `https://your-app.onrender.com` _(add after deployment)_
- **Interview Video:** `https://drive.google.com/...` _(add your link)_

## Tech Stack

Node.js 22 · TypeScript (strict) · Express 5 · PostgreSQL (`pg` Pool, raw SQL, no ORM) · bcrypt · jsonwebtoken · NeonDB

## Folder Structure

```
src/
├── app.ts
├── server.ts
├── config/        (env.ts, db.ts)
├── middleware/    (auth.middleware.ts, error.middleware.ts)
├── types/         (express.d.ts  -> adds req.user)
├── utils/         (AppError.ts, sendResponse.ts)
└── modules/
    ├── auth/      (route, controller, service, repository)
    ├── event/
    └── booking/
```

Flow of every request: `route → controller → service → repository`. Only the repository runs SQL.

## Setup

1. Clone and install

   ```bash
   git clone <your-repo-url>
   cd eventhive-api
   npm install
   ```

2. Create a database on [NeonDB](https://neon.tech) and copy its connection string.

3. Create a `.env` file (see `.env.example`)

   ```env
   PORT=5000
   DATABASE_URL=postgresql://user:password@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require
   JWT_SECRET=change_this_to_a_long_random_secret
   JWT_EXPIRES_IN=7d
   ```

4. Create the tables. Either paste `schema.sql` into the Neon SQL Editor, or just start the server (it runs `schema.sql` automatically on startup).

5. Run

   ```bash
   npm run dev        # development
   npm run build      # compile to dist/
   npm start          # run the compiled app
   ```

## Deployment (Render)

- Build command: `npm install --include=dev && npm run build`
- Start command: `npm start`
- Add the 4 environment variables from `.env.example`

## Rules in short

- Send the token as `Authorization: Bearer <token>` or `Authorization: <token>`.
- JWT payload: `{ "id": 1, "role": "organizer" }`.
- Success: `{ "success": true, "message": "...", "data": ... }`
- Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

## API Endpoints

| # | Method | Endpoint | Access |
|---|--------|----------|--------|
| 1 | POST | `/api/v1/auth/signup` | Public |
| 2 | POST | `/api/v1/auth/login` | Public |
| 3 | POST | `/api/v1/events` | Organizer |
| 4 | GET | `/api/v1/events?search=` | Public |
| 5 | GET | `/api/v1/events/:id` | Public |
| 6 | PATCH | `/api/v1/events/:id` | Organizer (owner) |
| 7 | DELETE | `/api/v1/events/:id` | Organizer (owner) |
| 8 | POST | `/api/v1/bookings` | Attendee / Organizer |
| 9 | GET | `/api/v1/bookings` | Any logged-in user |
| 10 | PATCH | `/api/v1/bookings/:id/cancel` | Booking owner |

### 1. Signup — `POST /api/v1/auth/signup`

```json
{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }
```
`role` is optional (default `attendee`). Success `201`. Errors: `400`, `409` (email exists).

### 2. Login — `POST /api/v1/auth/login`

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```
Success `200` with `data.token` and `data.user`. Errors: `400`, `401`.

### 3. Create Event — `POST /api/v1/events`

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```
Success `201`. `organizer_id` comes from the token. Errors: `400`, `401`, `403`.

### 4. Get All Events — `GET /api/v1/events` or `?search=TypeScript`

Case-insensitive search on title and description. Newest first. Empty result is `200` with `"data": []`.

### 5. Get Single Event — `GET /api/v1/events/:id`

Includes an `organizer` object (`id`, `name`, `email`). Errors: `400`, `404`.

### 6. Update Event — `PATCH /api/v1/events/:id`

Send at least one of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.
If `total_seats` changes: `available_seats = new total_seats - tickets already sold`. Errors: `400` (also when new total is below tickets sold), `401`, `403`, `404`.

### 7. Delete Event — `DELETE /api/v1/events/:id`

Blocked with `400` if the event has confirmed bookings. Errors: `400`, `401`, `403`, `404`.

### 8. Book Tickets — `POST /api/v1/bookings`

```json
{ "event_id": 1, "tickets_booked": 2 }
```
Checks in order: event exists (`404`) → not your own event (`403`) → event not passed (`400`) → enough seats (`400`). `total_price = price × tickets_booked`. Success `201`.

### 9. My Bookings — `GET /api/v1/bookings`

Your bookings only, newest first, each with a nested `event` object.

### 10. Cancel Booking — `PATCH /api/v1/bookings/:id/cancel`

Checks in order: booking exists (`404`) → yours (`403`) → not already cancelled (`409`) → event not started (`400`). Seats are given back to the event.

## Database

See `schema.sql`: `users`, `events`, `bookings` with `CHECK`, `UNIQUE`, `NOT NULL` and foreign keys. Deleting an event cascades to its bookings.

There is no separate validation code. The database constraints reject bad data, and the error middleware turns those database errors into `400` responses.
