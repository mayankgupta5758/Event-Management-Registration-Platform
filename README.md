# EventHub – Event Management & Registration Platform

React (Vite) + Express + SQLite. Organizations register, create events, publish public landing pages, collect registrations and manage them from a dashboard.

## Setup
```bash
# API
cd server && cp .env.example .env && npm install && npm run dev   # http://localhost:4000
# Web (new terminal)
cd client && npm install && npm run dev                           # http://localhost:5173
```

## Features
- Organization signup/login (bcrypt + JWT)
- Event CRUD scoped to the owning organization
- Publish/unpublish; public page at `/e/:slug` (auto-generated unique slug)
- Public registration with validation, duplicate-email prevention and capacity enforcement (atomic transaction)
- Dashboard: registration counts, registrations table, CSV export

## API
| Method | Path | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | – |
| GET/POST | /api/events | org |
| PUT/DELETE | /api/events/:id | org |
| GET | /api/events/:id/registrations(.csv) | org |
| GET | /api/public/events/:slug | – |
| POST | /api/public/events/:slug/register | – |

## Design decisions
- SQLite keeps setup to zero config; swapping to Postgres only touches `db.js` and queries.
- Ownership is checked on every event route, so one org can't touch another's data.
- Capacity check + insert run inside one transaction to avoid overbooking.

## Known limitations / next steps
- No email confirmations, rate limiting, or tests yet
- Token stored in localStorage (httpOnly cookie would be safer)
- No event edit form in the UI (the API supports it)
