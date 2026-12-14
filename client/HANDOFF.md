# Frontend handoff

React + Vite + Tailwind, all in `client/`. It was built from the team guide while no backend existed,
so **every request and response shape below is an assumption**. Please compare it with your real
responses. Each API call lives in one file under `src/api/`, so a difference is a small change.
Search the code for `ASSUMPTION` to find every spot.

## Run it
1. `cd client && npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev` opens http://localhost:5173

| Variable | Meaning |
|---|---|
| `VITE_API_URL` | API base URL, default `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Socket.IO server, default `http://localhost:5000` |

## Conventions the frontend relies on
- **Money is in kobo (whole numbers) everywhere.** The UI converts to naira for display and back
  to kobo when sending (`src/utils/money.js`). This includes a freelancer's `bidRange`.
- The access token is sent as `Authorization: Bearer <token>` and kept in localStorage (`accessToken`).
- The refresh token travels as an httpOnly cookie.
- **An expired access token must return HTTP 401.** The frontend then calls `POST /auth/refresh`
  once and retries the failed request.
- Errors come back as `{ "message": "..." }`. The UI shows that text.
- **The frontend never marks a payment as successful.** After Paystack redirects to
  `/payment/callback`, it polls `GET /escrow/:jobId` for up to 30 seconds until the status is
  `funded`, `initial_released` or `completed`.
- Ids: the UI accepts `_id` or `id` on users, and an id or a populated object for `client`,
  `selectedFreelancer`, `job`, `freelancer` and `raisedBy`.
- Job statuses used: `open`, `matching`, `awaiting_funding`, `in_progress`, `submitted`,
  `revision_requested`, `completed`, `disputed`, `cancelled`.
- Escrow statuses used: `pending_funding`, `funded`, `initial_released`, `completed`,
  `refunded`, `disputed`.

## Routes the frontend calls

| Route | Frontend sends | Frontend expects back | File |
|---|---|---|---|
| `POST /auth/register` | `{ name, email, password, role }` (role is `client` or `freelancer`) | `{ accessToken, user }` | `api/auth.js` |
| `POST /auth/login` | `{ email, password }` | `{ accessToken, user }` | `api/auth.js` |
| `GET /auth/me` | token | `{ user }` | `api/auth.js` |
| `POST /auth/logout` | cookie | anything | `api/auth.js` |
| `POST /auth/refresh` | cookie only | `{ accessToken }` | `api/axios.js` |
| `GET /users/:id` | none | `{ user }` with `bio`, `skills[]`, `bidRange { min, max }`. No password hash or bank details. | `api/users.js` |
| `PATCH /users/profile` | `{ bio, skills[], bidRange { min, max } }` | `{ user }` | `api/users.js` |
| `GET /jobs` | none | `{ jobs: [] }` or a bare array | `api/jobs.js` |
| `POST /jobs` | `{ title, description, category, skillsRequired[], price, deadline }` (price in kobo, deadline `YYYY-MM-DD`) | `{ job }` | `api/jobs.js` |
| `GET /jobs/:id` | none | `{ job }`, plus `latestSubmission` (`note`, `files`, `clientFeedback`) and `reviews[]` (`reviewer`, `rating`, `comment`) | `api/jobs.js` |
| `GET /jobs/:id/bids` (owner only) | none | `{ bids: [] }`, each with `freelancer { _id, name, rating, completedJobs }`, `proposal`, `proposedPrice`, `status`, `aiScore`, `aiReason` | `api/jobs.js` |
| `POST /jobs/:id/bids` | `{ proposal, proposedPrice }` (kobo). Please reject a duplicate bid. | anything | `api/jobs.js` |
| `POST /escrow/:jobId/fund` | none | `{ authorizationUrl }` (`authorization_url` also accepted) | `api/escrow.js` |
| `GET /escrow/:jobId` | none | `{ escrow }` with `status`, `totalAmount`, `initialAmount`, `remainingAmount`, `platformFee`. A 404 when no escrow exists yet is fine. | `api/escrow.js` |
| `POST /jobs/:id/submit` | multipart: `note`, `files` (several) | anything | `api/submissions.js` |
| `POST /jobs/:id/approve` | none | anything | `api/submissions.js` |
| `POST /jobs/:id/request-revision` | `{ feedback }` (the model calls it `clientFeedback`, tell me which) | anything | `api/submissions.js` |
| `POST /jobs/:id/dispute` | multipart: `reason`, `evidence` (several files) | anything | `api/disputes.js` |
| `GET /disputes` (admin) | none | `{ disputes: [] }`, each with `job { _id, title }`, `raisedBy { name, role }`, `reason`, `evidence`, `status` (`open` or `resolved`), `resolution`, `createdAt` | `api/disputes.js` |
| `PATCH /disputes/:id/resolve` (admin) | `{ resolution }`: `full_refund`, `split` or `full_release` | anything | `api/disputes.js` |
| `POST /jobs/:id/reviews` | `{ rating, comment }`. Reviewer comes from the JWT and the reviewee is worked out by the backend. | anything | `api/reviews.js` |
| `GET /notifications` | none | `{ notifications: [] }`, each with `_id`, `message`, `isRead`, `createdAt`, `job` | `api/notifications.js` |
| `PATCH /notifications/:id/read` | none | anything | `api/notifications.js` |

Files returned by the backend can be plain URLs or `{ url, name }` objects.

**Socket.IO:** the client connects to `VITE_SOCKET_URL` and sends the access token as
`auth: { token }` in the handshake. It listens for a `notification` event carrying one
notification object (same shape as above). Polling every 30 seconds is the fallback. See `api/socket.js`.

## What the backend needs to do for this to work
- **CORS:** allow the exact frontend origin with credentials (not `*`). Socket.IO needs the same.
- **Refresh cookie in production:** the frontend and backend will be on different sites, so the cookie
  needs `SameSite=None; Secure`.
- **Paystack `callback_url`** must be `<frontend origin>/payment/callback`.
- **Upload field names** must be exactly `files` (work submission) and `evidence` (dispute).
- Admin accounts can't come from the register form. Please seed one, and reject `role: "admin"` on register.
- Compare skills case-insensitively when matching jobs to freelancers.
- Enforce roles and ownership on every route. The frontend only hides things, it doesn't protect them.

## Gaps in the guide's route list that the UI ran into
1. **No route returns the submitted work.** We assumed `GET /jobs/:id` includes `latestSubmission`.
2. **No route lets the other party answer a dispute.** The guide says both sides give their side.
3. **"Split" is undefined.** Is it 50/50, or a percentage the admin chooses? Currently we send only `{ resolution: "split" }`.
4. **No admin routes for users or transactions,** so only the dispute queue was built.
5. **No "mark all notifications as read"** route.

## Not built
Messaging, milestones, wallet and withdrawals (`GET /wallet`, `POST /wallet/withdraw`), editing or
deleting a job (`PATCH` and `DELETE /jobs/:id`), job attachments on the post-job form, cancelling a job,
public freelancer pages with reviews, and the admin views for users and transactions.