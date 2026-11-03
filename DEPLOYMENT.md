# Campus Hub production deployment

Campus Hub has two deployable applications:

- the Vite/React frontend, hosted on Vercel;
- the Node/Express API, hosted on Render or Railway.

The frontend must never use `localhost` in production. Set this Vercel environment variable before deploying:

```env
VITE_API_URL=https://YOUR-API-DOMAIN/api
```

## Deploy the API on Render

1. Create a **Web Service** from this GitHub repository.
2. Use Node 20 or later.
3. Use `npm install` as the build command and `npm run server` as the start command.
4. Add these environment variables in the API service:

```env
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=use-a-long-random-secret
CLIENT_URL=https://campushub-platform.vercel.app
NODE_ENV=production
```

## Optional secure coding runner (Judge0)

The API stores code submissions even when code execution is not configured. To enable the **Run tests** button, create a Judge0/RapidAPI credential and add these variables **only to the Render API service**:

```env
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your-server-only-provider-key
```

Never add Judge0 keys to Vercel or variables beginning with `VITE_`. The browser sends code only to the authenticated Campus Hub API; the API sends it to Judge0 with a 15-second request timeout and a per-user execution rate limit.

5. Copy the service URL when the deploy is live. It should respond on the API's health endpoint.

## Deploy the frontend on Vercel

1. Import the same GitHub repository in Vercel.
2. Keep Vite's normal build command: `npm run build`.
3. Add `VITE_API_URL` in **Settings → Environment Variables** for Production, Preview, and Development as needed.
4. Redeploy the frontend after saving the variable.

## CORS check

The API must allow the exact Vercel domain in `CLIENT_URL`. If Vercel assigns a different production domain, update `CLIENT_URL` on the API host and redeploy the API.

## Test

After both deployments, open the frontend, register a new test account, then sign in. If a request fails, use the browser Network tab: the request must go to `https://YOUR-API-DOMAIN/api/auth/login`, never to `http://localhost:5000`.

Never commit `.env`, the MongoDB URI, JWT secret, or passwords to GitHub.
