# Study Web

See [service configuration and recovery](docs/operations.md) and [validation results](specs/001-practice-quizzes/validation.md).

Use Node 22 LTS and npm. Run npm ci, then npm run local for a local replica set and Next.js on 127.0.0.1:3100. The first run downloads MongoDB. Local data, including validated image bytes, stays in MongoDB under `.local/`. The local launcher generates a new session secret at each start. Sign in again after restarting. Playwright uses an isolated ephemeral replica set on a different port. Never use a live database for test seeds.

For Atlas, copy .env.example to .env or .env.local and set MONGODB_URI including the database name, BETTER_AUTH_URL and a unique BETTER_AUTH_SECRET of at least 32 random bytes. Run npm run db:setup then npm run dev. Restrict Atlas access to the server. Keep credentials out of source control and client variables.

Google sign-in requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Register the callback at BETTER_AUTH_URL followed by /api/auth/callback/google. Outside the local launcher, private file storage requires BLOB_READ_WRITE_TOKEN for a private store. CRON_SECRET protects scheduled reconciliation. Use separate credentials for each deployment.

Run npm run typecheck, npm run lint, npm test, npm run test:integration and npm run build. Install Chromium with npx playwright install chromium before npm run test:e2e. See [feature docs](specs/001-practice-quizzes/plan.md) for planned functionality.
