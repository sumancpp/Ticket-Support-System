# MERN Help Desk (Support Ticket)

A role-based Help Desk & Support Ticket backend API built with Node.js, Express, MongoDB, Mongoose, Zod, and JWT/Google authentication.

## Live Links

- **Frontend (Vercel):** `<VERCEL_FRONTEND_URL>`
- **Backend (Render):** `<RENDER_BACKEND_URL>`

## Tech Stack

- **Runtime & Framework:** Node.js, Express
- **Database & ODM:** MongoDB, Mongoose
- **Auth & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, `helmet`, `cors`, `express-rate-limit`
- **Validation:** `zod`

## Folder Structure

```text
.
├── client/                     # React frontend (planned / separate)
├── server/
│   ├── scripts/
│   │   └── seed.js             # Idempotent DB seed script
│   ├── src/
│   │   ├── config/             # Environment validation & DB connection
│   │   ├── controllers/        # Thin HTTP request handlers
│   │   ├── middleware/         # Auth, role guard, Zod validator, rate limit, error handler
│   │   ├── models/             # User, Ticket, Reply Mongoose schemas
│   │   ├── routes/             # /api/v1 route definitions
│   │   ├── services/           # Business logic & scoping rules
│   │   ├── utils/              # ApiError & standardized ApiResponse helpers
│   │   ├── validators/         # Zod request schemas
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # HTTP server & graceful shutdown
│   ├── tests/
│   │   └── acceptance.test.js  # Automated acceptance test suite
│   ├── .env.example
│   ├── HelpDesk.postman_collection.json
│   └── package.json
└── README.md
```

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (never commit `.env` with real secrets):
   ```bash
   cp .env.example .env
   ```
   Required variables:
   - `PORT` (default `5000`)
   - `MONGO_URI` (MongoDB connection string)
   - `JWT_SECRET` (signing secret for JWTs)
   - `CLIENT_URL` (allowed CORS origin, default `http://localhost:5173`)
   - `GOOGLE_CLIENT_ID` (optional, required for Google Sign-In)

3. **Seed initial users:**
   ```bash
   npm run seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Run acceptance tests** (with MongoDB seeded and server running on `http://localhost:5000`):
   ```bash
   npm run test:acceptance
   ```

## Seeded Test Accounts

The idempotent seed script (`server/scripts/seed.js`) creates the following accounts (see `server/scripts/seed.js` for the local development password):

| Role | Email |
| :--- | :--- |
| `admin` | `admin@helpdesk.local` |
| `agent` | `agent@helpdesk.local` |
| `customer` | `alice@helpdesk.local` |
| `customer` | `bob@helpdesk.local` |

## Response Contract

All endpoints return a consistent JSON envelope:

- **Success:** `{ "success": true, "data": ... }`
- **Error:** `{ "success": false, "error": { "code": "...", "message": "..." } }`

## API Contract (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Server health check |
| `POST` | `/api/v1/auth/register` | Public (rate-limited) | Register a new `customer` |
| `POST` | `/api/v1/auth/login` | Public (rate-limited) | Email & password login |
| `POST` | `/api/v1/auth/google` | Public (rate-limited) | Google ID token sign-in |
| `GET` | `/api/v1/auth/me` | Authenticated | Get current user profile |
| `GET` | `/api/v1/users?role=agent` | `admin` | List users (filterable by role) |
| `POST` | `/api/v1/tickets` | `customer` | Create a support ticket (`open`) |
| `GET` | `/api/v1/tickets` | Authenticated | List scoped tickets (`customer`: own, `agent`: assigned, `admin`: all) |
| `GET` | `/api/v1/tickets/:id` | Authenticated | Get ticket details (404 if out of scope) |
| `PATCH` | `/api/v1/tickets/:id` | `customer` (owner) / `admin` | Edit title, description, or priority (only while `open`) |
| `PATCH` | `/api/v1/tickets/:id/status` | `agent` (assigned) / `admin` | Transition ticket status |
| `PATCH` | `/api/v1/tickets/:id/assign` | `admin` | Assign ticket to an `agent` |
| `GET` | `/api/v1/tickets/:id/replies` | Participant / `admin` | List chronological replies |
| `POST` | `/api/v1/tickets/:id/replies` | Participant / `admin` | Add a reply (blocked if `closed`) |

## Ticket Status Flow

Transitions are strictly enforced by `ticket.service.js`:

- `open` -> `in_progress`
- `in_progress` -> `resolved`
- `resolved` -> `closed` or `in_progress` (reopen)
- `closed` -> *(terminal state; no transitions or replies allowed)*
