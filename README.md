# Campus Hub

Campus Hub is a MERN assessment platform for two roles.

- **Students** browse assessments, take timed attempts, auto-save answers, submit, and view results.
- **Faculty** create MCQ, coding, or short-answer assessments, publish them, and evaluate submitted work.

## Start locally

1. Copy `.env.example` to `.env`.
2. Set a MongoDB Atlas/local `MONGODB_URI`.
3. Set `JWT_SECRET` to a unique random string of at least 32 characters.
4. Run `npm install`, then `npm run dev`.

The site runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Security included

- Bcrypt password hashing
- JWT authentication and server-enforced Student/Faculty permissions
- Helmet security headers, CORS allowlist, rate limiting, request-size limits
- Zod request validation
- Server-side attempt ownership, timer validity, MCQ scoring, and submission state checks
- Indexed MongoDB collections for users, assessments, attempts, and submissions

For production, deploy behind HTTPS and never commit `.env`.
