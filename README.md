Escrow Freelance Marketplace: Team Guide
A MERN project guide for the whole team: what we are building, how the pieces fit, what
we need to install and set up, and who builds what.
1. Project Overview
We are building a freelance marketplace where money is protected by escrow. The client
never pays the freelancer directly. The platform holds the money and releases it in two
stages.
The core flow
1. The client posts a job with a fixed price (budget).
2. The system finds freelancers whose bid range includes that price and sends them a
message or notification.
3. Interested freelancers in that range are shortlisted, and the AI selects one.
4. The client funds the escrow. 20% is released to the selected freelancer immediately
so they can start work.
5. The freelancer does the work and submits it.
6. The client reviews the submission. If approved, the remaining 80% is released. If not,
the client requests changes or opens a dispute.
Why escrow? The freelancer knows the money exists before starting. The client knows
the money is only fully released when the work is approved.
Full Feature List
The platform has seven features. The first three carry the main escrow flow; the rest build
on it.
Feature What it does Priority
Client and freelancer
accounts
Registration, login, profiles and roles Core
Project listings and proposals Clients post jobs; freelancers send proposals
and bids
Core
Page 1 of 13
The Challenging Parts (Our Learning Goals)
These five problems are the hardest part of the project and where the team will learn the
most. Each one is designed around the same rule: the backend decides, and the frontend
only asks.
Feature What it does Priority
Escrow transaction tracking Every payment is visible with its status and
history
Core
Milestones and deliverables Work is split into stages, each with a deliverable
and a payment release. We start with two fixed
stages (20% and 80%) and generalise to custom
milestones later
Stretch
Messaging Chat between client and freelancer on each job Medium
Dispute resolution Either side can raise a dispute; an admin decides
the outcome
Medium
Ratings and reviews Both sides rate each other after a job is
completed
Medium
Challenge The problem Our approach
Transaction state
machine
A job and its escrow can be in
many states, and only some
moves between them are
legal
Define every allowed
transition in one place (state
to allowed next states). All
status changes go through
one service function that
rejects illegal moves. See
Section 7
Preventing double
payments
Webhooks repeat, users
double-click and requests
get retried
Unique payment references,
idempotency keys, a status
check before every release,
MongoDB transactions, and a
unique index on ledger
references
Page 2 of 13
Build order tip: start with the state machine. The escrow, the dispute flow and the
authorization rules all depend on it.
2. User Roles
Challenge The problem Our approach
Managing payment
releases and refunds
Money is released in two
stages and sometimes must
be returned
Every release and refund is a
ledger entry and can only
happen from a valid state.
Refund rules are written down
(cancelled before work,
dispute outcome)
Handling disputes Client and freelancer
disagree about submitted
work
A dispute freezes the escrow
so nothing can be released.
Both sides give their side, then
an admin picks full refund,
split, or full release
Secure authorization
rules
Who may do what on which
job
Role checks plus ownership
checks on every endpoint,
with identity always taken
from the JWT. We test by
sending requests as the
wrong user
Role What they can do
Client Register, post jobs, fund escrow, review
submissions, approve or reject, rate the freelancer
Freelancer Register, set skills and bid range, receive job alerts,
accept jobs, submit work, withdraw earnings
Admin View all users, jobs and transactions, resolve
disputes, monitor payments
Page 3 of 13
3. Tech Stack
Frontend
React (Vite)
React Router for navigation
Axios for API calls
State management: Context API or Redux Toolkit
Tailwind CSS (or any one UI approach the team agrees on)
React Hook Form plus Zod or Yup for form validation
Socket.IO client for live notifications
Backend
Node.js with Express
MongoDB with Mongoose
JWT for authentication
bcrypt for password hashing
Socket.IO for real-time notifications
Multer plus Cloudinary (or S3) for file uploads (job attachments and work
submissions)
Nodemailer (or another email provider) for emails
Payment gateway: Paystack or Flutterwave (see Section 7)
AI provider: an LLM API for freelancer selection (see Section 8)
node-cron or BullMQ for scheduled and background jobs
Tooling
Git and GitHub (feature branches, pull requests)
Postman or Thunder Client for API testing
ESLint and Prettier so everyone's code looks the same
dotenv for environment variables
4. What We Need (Checklist)
Accounts and keys
MongoDB Atlas cluster (shared dev database)
Page 4 of 13
Payment gateway test account (Paystack or Flutterwave test keys)
AI provider API key
Cloudinary account for file storage
Email service credentials
GitHub organisation or repo with all team members added
Backend packages
npm i express mongoose dotenv cors helmet morgan
npm i jsonwebtoken bcryptjs cookie-parser
npm i express-validator express-rate-limit
npm i multer cloudinary nodemailer socket.io
npm i axios node-cron
npm i -D nodemon
Frontend packages
npm i react-router-dom axios socket.io-client
npm i react-hook-form zod @hookform/resolvers
Environment variables ( .env , never commit this)
PORT=5000
MONGO_URI=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_URL=http://localhost:5173
PAYSTACK_SECRET_KEY=
PAYSTACK_WEBHOOK_SECRET=
AI_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
EMAIL_USER=
EMAIL_PASS=
Page 5 of 13
5. Authentication and Authorization (JWT)
On register or login, the server issues an access token (short life, about 15 minutes)
and a refresh token (longer life, about 7 days).
Store the refresh token in an httpOnly cookie. Send the access token in the
Authorization: Bearer <token> header.
Passwords are hashed with bcrypt (salt rounds of 10 or more). Never store plain text
passwords.
Build two middlewares:
protect : verifies the JWT and attaches req.user .
authorize(...roles) : allows only certain roles, for example
authorize('client') on job creation and authorize('freelancer') on
bidding.
Never trust the role or user id sent from the frontend. Always read it from the verified
token.
6. Data Models (MongoDB)
User name, email, passwordHash, role (client | freelancer | admin), skills[],
bio, portfolio[], bidRange {min, max}, rating, completedJobs,
bankDetails/recipientCode, isVerified, createdAt
Job client (ref User), title, description, category, skillsRequired[], price,
deadline, attachments[], status, selectedFreelancer (ref User), createdAt
Bid / Application job (ref Job), freelancer (ref User), proposal, proposedPrice,
status (pending | shortlisted | selected | rejected), aiScore, aiReason
Escrow job (ref Job), client, freelancer, totalAmount, initialAmount (20%),
remainingAmount (80%), platformFee, status (pending_funding | funded |
initial_released | completed | refunded | disputed), paymentReference,
releasedAt entries
Transaction (ledger) escrow (ref), type (funding | release_initial |
release_final | refund | payout), amount, reference, status, createdAt
Submission job (ref Job), freelancer, files[], note, status (submitted |
approved | revision_requested | rejected), clientFeedback, submittedAt
Notification user (ref), type, message, job (ref), isRead, createdAt
Page 6 of 13
Review job (ref Job), reviewer, reviewee, rating (1 to 5), comment,
createdAt
Dispute job (ref Job), raisedBy, reason, evidence[], status (open |
resolved), resolution (full_refund | split | full_release), resolvedBy
(admin), createdAt
Message job (ref Job), sender, text, attachments[], createdAt
Milestone (stretch) job (ref Job), title, deliverable, amount, status (pending
| submitted | approved | released), dueDate
7. The Job and Escrow Lifecycle
This is the heart of the project. Every job moves through clear statuses, and only the
backend is allowed to change them.
Money flow
1. Client funds the full price into escrow through the payment gateway. The money sits
with the platform and the escrow record is marked funded .
Job status Meaning Who triggers it
open Job posted, freelancers are being notified Client
matching AI is evaluating shortlisted bids System
awaiting_funding A freelancer is selected, waiting for the client to
fund escrow
System
in_progress Escrow funded, 20% released, work started Webhook
submitted Freelancer submitted the work Freelancer
revision_requested Client asked for changes Client
completed Client approved, 80% released Client
disputed Client or freelancer raised a dispute Either
cancelled Cancelled before work started, refund if funded Client or
Admin
Page 7 of 13
2. The system immediately releases 20% to the freelancer's wallet or bank and records
it in the ledger.
3. The remaining 80% stays held.
4. On client approval, the system releases the 80%.
5. If the client does not respond after a set number of days (for example 5), a scheduled
job can auto-approve or escalate to admin.
Payment rules we must follow
Never mark a payment as successful from the frontend. Only a verified webhook
(check the signature) or a server-side verify call can do that.
Use unique payment references and make webhook handling idempotent, so a
repeated webhook never releases money twice.
Use MongoDB transactions (sessions) when updating escrow, ledger and job status
together, so they never end up out of sync.
Store amounts as integers in the smallest unit (kobo or cents) to avoid decimal errors.
Keep every money movement in the Transaction ledger. Never delete ledger records.
8. AI Freelancer Selection
The AI should help pick the best candidate, but a simple, predictable pipeline keeps it
reliable.
1. Filter first (plain code, no AI): find freelancers whose bidRange includes the job
price, whose skills overlap with the job, and who are available.
2. Notify: send an in-app notification and email to the filtered freelancers.
3. Collect bids for a fixed window (for example 24 hours) or until a minimum number of
bids is reached.
4. AI ranking: send the job details and the shortlisted profiles (skills, rating, completed
jobs, proposal) to the LLM and ask for a score and short reason per candidate.
5. Select: pick the top score, save aiScore and aiReason on the bid, and notify the
winner and the others.
Tips for the AI step
Ask the model to return strict JSON only, and validate it before using it.
Keep the prompt and scoring criteria in one config file so they are easy to tune.
Add a fallback (for example highest rating) if the AI call fails or returns bad output.
Page 8 of 13
Never send passwords, emails or bank details to the AI provider. Send only what it
needs.
Log the AI's decision and reason so the choice can be explained if someone
complains.
9. API Endpoints (Starter List)
Auth
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
GET /api/auth/me
Users
GET /api/users/:id
PATCH /api/users/profile (skills, bio, bid range)
Jobs
POST /api/jobs (client)
GET /api/jobs (filters and pagination)
GET /api/jobs/:id
PATCH /api/jobs/:id and DELETE /api/jobs/:id (owner only, only while open)
Bids
POST /api/jobs/:id/bids (freelancer)
GET /api/jobs/:id/bids (job owner)
POST /api/jobs/:id/select (triggers AI selection, system or admin)
Escrow and payments
POST /api/escrow/:jobId/fund (initialise payment)
POST /api/payments/webhook (gateway callback, signature verified)
GET /api/escrow/:jobId (status)
POST /api/escrow/:jobId/release-final (called through the approval action)
Submissions
Page 9 of 13
POST /api/jobs/:id/submit (freelancer)
POST /api/jobs/:id/approve (client)
POST /api/jobs/:id/request-revision (client)
POST /api/jobs/:id/dispute
Notifications and wallet
GET /api/notifications and PATCH /api/notifications/:id/read
GET /api/wallet and POST /api/wallet/withdraw
Messaging, milestones, reviews and disputes
GET /api/jobs/:id/messages and POST /api/jobs/:id/messages
POST /api/jobs/:id/milestones and PATCH /api/milestones/:id (stretch)
POST /api/jobs/:id/reviews
GET /api/disputes and PATCH /api/disputes/:id/resolve (admin)
10. Suggested Folder Structure
project/
server/
src/
config/ (db, env, payment, ai)
models/
controllers/
routes/
middleware/ (auth, roles, error, upload, validate)
services/ (escrowService, aiService, paymentService,
notificationService)
jobs/ (cron and scheduled tasks)
utils/
app.js
server.js
client/
src/
api/ (axios instance, API calls)
components/
pages/ (client, freelancer, admin)
Page 10 of 13
context/ or store/
hooks/
routes/ (protected routes)
utils/
Keep business logic (especially escrow and AI) in services, not inside controllers. This
keeps it testable and easy to share between teammates.
11. Security Checklist
Hash passwords with bcrypt, sign JWTs with strong secrets from .env .
Use helmet , cors (restricted to our frontend URL) and express-rate-limit , with
stricter limits on login and payment routes.
Validate and sanitise every request body.
Check ownership on every action (a client can only approve their own job).
Verify webhook signatures from the payment gateway.
Limit upload file types and sizes.
Never log secrets, tokens or full card or bank details.
Use a central error handler so internal errors are never leaked to the user.
12. Suggested Team Split
Adjust this to your team size.
Area Owner
Auth, users, roles, JWT Backend dev 1
Jobs, bids, notifications, Socket.IO Backend dev 2
Escrow, payments, webhooks, ledger, wallet Backend dev 3 (or the strongest backend
dev)
AI selection service Backend dev 2 or 3
Client dashboard and job posting UI Frontend dev 1
Freelancer dashboard, bidding and
submission UI
Frontend dev 2
Page 11 of 13
Working rules
One feature per branch, merged through pull requests with at least one review.
Agree on the API contract (request and response shapes) before building, so
frontend and backend can work in parallel.
Share a Postman collection so everyone tests the same way.
13. Build Roadmap
Phase 1: Foundation Project setup, database connection, auth with JWT, roles, user
profiles.
Phase 2: Jobs and bidding Post jobs, filter freelancers by bid range, notifications,
freelancers place bids.
Phase 3: AI selection Shortlisting, AI ranking service, fallback logic, selection
notifications.
Phase 4: Escrow Funding through the gateway, webhook, 20% release, ledger, wallet.
Phase 5: Delivery and approval Submissions, client review, approve and release 80%,
revision requests.
Phase 6: Polish Messaging, dispute resolution, ratings and reviews, milestones (stretch),
admin panel, tests, deployment.
14. Decisions the Team Needs to Make
Please settle these early, because they change the design.
1. Who funds escrow and when? This guide assumes the client funds the full amount
after the freelancer is selected, and 20% is released right after funding. Confirm this.
2. Payment gateway: Paystack or Flutterwave? Check which supports the payouts and
transfers you need for freelancers in your country.
3. Does the platform take a fee? If yes, what percentage, and is it deducted from the
freelancer's payout or added on top for the client?
Area Owner
Admin panel, shared components,
deployment
Whoever has capacity
Page 12 of 13
4. What if no freelancer bids in time? Extend the window, widen the range, or cancel
and refund?
5. What if the freelancer abandons the job after getting 20%? Define the refund and
penalty rules.
6. What if the client never reviews the work? Decide on an auto-approval deadline.
7. How many revisions are allowed before a dispute is raised?
8. Who resolves disputes? Admin decision, and what are the possible outcomes (full
refund, split, full release)?
9. Does the freelancer set a fixed price or a range? The bid range matching depends on
this.
15. Testing and Deployment
Test the payment flow in the gateway's test mode only, using test cards and test
webhooks. A tool like ngrok helps expose your local server for webhooks.
Write tests for the escrow service first (funding, 20% release, 80% release, refund,
duplicate webhook). It is the riskiest part.
Deploy the backend on Render, Railway or similar, the frontend on Vercel or Netlify,
and the database on MongoDB Atlas.
Set all environment variables on the hosting platform, and switch to live keys only
when everything is tested.
16. Legal Note
Holding and moving other people's money can be a regulated activity in many countries.
For a learning or portfolio project, the gateway's test mode is fine. Before going live with
real money, check the local rules, or use the gateway's own split-payment and escrow-
style features so you are not holding funds yourselves.
Page 13 of 13