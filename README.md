# Borrowly

**Share More. Spend Less.**

Borrowly is a community-powered marketplace where people can rent, borrow, and share everyday essentials within their neighbourhood. Residents can publish unused items and spaces, discover what they need nearby, and manage approved rental requests in one place.

## Problem and objectives

Unused household items, appliances, parking spaces, and event equipment are often expensive to buy and difficult to discover locally. Borrowly makes nearby sharing practical by providing trusted resident accounts, item listings, date-based booking requests, and owner-controlled approvals.

The project objectives are to provide secure account management, practical listing discovery, server-calculated rental pricing, conflict-safe booking approvals, and an actionable resident dashboard.

## Main features

- JWT-authenticated resident accounts with bcrypt password hashing.
- Listing CRUD with ownership enforcement, image URLs, search, filters, sorting, and pagination.
- Date-range booking requests with server-side prices, owner approval/rejection, renter cancellation, and overlap protection.
- Profile editing, validated photo URLs, and current-password-verified password changes.
- Dashboard with live listing/booking counts and recent renter/owner activity.
- Responsive React interface with protected routes, loading states, empty states, validation feedback, and booking status badges.

## Technology stack

- Frontend: React 19, Vite, Tailwind CSS, React Router, Axios, Lucide.
- Backend: Node.js, Express, Mongoose, Zod, bcryptjs, JSON Web Token.
- Database: MongoDB Atlas.

## Architecture

```text
SocietyRent/                 # Project root directory
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, listings, bookings, profile, dashboard
│   ├── middleware/      # JWT protection
│   ├── models/          # User, Listing, Booking schemas
│   ├── routes/          # REST endpoint registration
│   ├── validators/      # Zod request validation
│   └── server.js        # Express entry point
├── frontend/
│   └── src/
│       ├── components/  # Common, listing, booking, and profile UI
│       ├── context/     # Auth state
│       ├── pages/       # Marketplace, bookings, profile, dashboard
│       └── services/    # Axios API clients
├── .env.example
└── package.json
```

## Data model

- `User`: resident identity, contact/profile data, and a bcrypt password hash. Passwords are excluded from normal serialization.
- `Listing`: a rentable item or space owned by one `User`.
- `Booking`: references one `Listing` and one renter `User`, with start/end dates, backend-calculated total price, and status (`pending`, `accepted`, `rejected`, `cancelled`, or `completed`).

One user can own many listings and create many bookings. A listing can have many booking requests. A booking's end date is the return date and is excluded from its charged duration; for example, 10 June to 12 June is a two-day rental.

## API

Protected endpoints require `Authorization: Bearer <jwt_token>`.

| Area | Endpoint | Purpose |
| --- | --- | --- |
| Health | `GET /api/health` | API/database status. |
| Auth | `POST /api/auth/register` | Create a resident account. |
| Auth | `POST /api/auth/login` | Authenticate and receive a JWT. |
| Auth | `GET /api/auth/me` | Return the signed-in user. |
| Listings | `GET /api/listings` | Browse available listings with query filters. |
| Listings | `GET /api/listings/my` | Get the caller's listings. |
| Listings | `GET /api/listings/:id` | Get listing details. |
| Listings | `POST /api/listings` | Create a listing. |
| Listings | `PUT /api/listings/:id` | Update an owned listing. |
| Listings | `DELETE /api/listings/:id` | Delete an owned listing. |
| Bookings | `POST /api/bookings` | Create a pending rental request. |
| Bookings | `GET /api/bookings/my` | Get bookings made by the caller. |
| Bookings | `GET /api/bookings/requests` | Get requests on the caller's listings. |
| Bookings | `GET /api/bookings/:id` | Get a booking visible to its renter/owner. |
| Bookings | `PATCH /api/bookings/:id/accept` | Accept an owned pending request. |
| Bookings | `PATCH /api/bookings/:id/reject` | Reject an owned pending request. |
| Bookings | `PATCH /api/bookings/:id/cancel` | Cancel the caller's pending request. |
| Profile | `GET /api/profile` | Get the caller's safe profile. |
| Profile | `PUT /api/profile` | Update name, phone, society, location, and photo URL. |
| Profile | `PATCH /api/profile/change-password` | Verify and change a password. |
| Dashboard | `GET /api/dashboard` | Get user-specific statistics and activity. |

Booking totals always come from the listing's stored daily price. Users cannot book their own listings; only available listings accept requests; only owners can accept/reject; only renters can cancel; and an accepted request cannot overlap another accepted request for that listing.

## Installation and local development

Prerequisites: Node.js 20+ and a MongoDB Atlas cluster (or another compatible MongoDB deployment).

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

Copy the documented variables in [`.env.example`](.env.example) into `backend/.env`. Optionally create `frontend/.env` for a non-default API URL.

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

Useful commands:

```bash
npm run dev:backend
npm run dev:frontend
npm run build:frontend
npm run start:backend
```

On Windows PowerShell environments that block `npm.ps1`, use `npm.cmd` in place of `npm`.

## Environment configuration

`backend/.env` (never commit it):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/borrowly?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_production_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

`frontend/.env` (optional for local development):

```env
VITE_API_URL=http://localhost:5000/api
```

For a separately hosted frontend, set `VITE_API_URL` to the deployed backend's `/api` URL at build time and set `CLIENT_URL` to the exact deployed frontend origin. The backend accepts one configured CORS origin and enables credentials.

## Deployment readiness

The frontend is a static Vite build (`frontend/dist`); deploy it to a static host. Deploy the Express backend separately with its working directory set to `backend` and start command `npm start`. The backend does not serve the Vite build itself.

Before production deployment:

1. Set `NODE_ENV=production`, a strong unique `JWT_SECRET`, Atlas `MONGO_URI`, and the exact `CLIENT_URL`.
2. Add the backend host's outbound IP/network to MongoDB Atlas Network Access and create a least-privilege database user.
3. Confirm the hosting network can resolve MongoDB SRV records. The backend explicitly configures public DNS resolvers to support Atlas SRV lookup in restrictive local networks.
4. Run `npm --prefix frontend run build` and deploy only the generated `frontend/dist` files.
5. Keep `.env`, `node_modules`, logs, and build output out of Git; the repository `.gitignore` already excludes them.

No production deployment or production setting changes are made by this project.

## Screenshots

Add screenshots of the marketplace, listing detail/booking form, bookings, profile, and dashboard here before publishing the repository. Screenshots should contain no credentials, JWTs, email addresses, phone numbers, or private resident data.

## Security and validation

- Passwords are hashed with bcrypt and omitted by User serialization/API responses.
- JWT middleware validates bearer tokens and loads the current user for protected routes.
- Controllers enforce listing/booking ownership server-side.
- Zod validates registration, listings, bookings, profile updates, and password changes.
- Listing searches escape user-provided regex characters; IDs and date ranges are validated before database access.
- Profile updates are strict and reject password, email, role, and account-ID fields.
- CORS uses `CLIENT_URL`; secrets remain in ignored environment files.

## Testing and verification

Phase 7 live integration testing ran against MongoDB Atlas using uniquely marked temporary data, which was removed afterward.

- 33 live API assertions passed, covering authentication, duplicate/wrong credentials, valid/invalid JWTs, profile/photo/password flows, safe user responses, listing CRUD/search/authorization, booking pricing/accept/reject/cancel/overlap/ownership, and user-specific dashboard statistics/activity.
- Backend JavaScript syntax and profile/booking validator/module smoke checks passed.
- Frontend production build passed.
- Browser UI smoke testing could not run because browser automation access was unavailable on the test machine.

## Known limitations and future improvements

- No payment processing, chat, notifications, email verification, password reset, or image upload service.
- Add automated unit/integration tests to CI, rate limiting, security headers, structured logging, and error monitoring before a public launch.
- Add database transactions/stronger concurrency controls for simultaneous booking acceptance at high traffic.
- Add pagination for booking/history views and an automatic completed-booking lifecycle.

## AI-assisted development assessment

This repository was developed with AI assistance, but attribution is kept deliberately precise.

- **Verified Code0 development activities: none.** This workspace/session does not contain reliable evidence of 3–5 distinct activities performed with Code0, so none are claimed.
- **Antigravity/Codex assistance:** code inspection, implementation of the booking/profile/dashboard phases, static checks, a Vite production build, and the scoped live API verification were performed with this AI-assisted workflow.
- **Technical limitations of AI assistance:** generated code still requires human review for product policy, accessibility, security posture, production secrets, and real deployment configuration. It cannot prove production behavior outside the tested environment.
- Antigravity assistance is not represented as Code0 usage. If Code0 activities are required for an external assessment, document them separately from verifiable Code0 history rather than relabeling other AI-assisted work.
