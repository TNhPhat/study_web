# Service setup and recovery

Use Node 22 and npm ci. Keep production and development resources separate. The local launcher uses an isolated MongoDB process and local image bytes. Run npm run dev to use configured services.

## Connections

1. Create a free cluster if available in [Atlas](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/). Create a database user scoped to study_web_dev. Allow the development machine's public IP. Use Connect → Drivers → Node.js and insert the database name before the query string. Percent-encode credentials. Use a separate production user and database. Restrict access to the app's actual outbound addresses. A developer IP does not cover Vercel. Verify that the chosen hosting plan supports the intended network restrictions.
2. Copy .env.example to .env.local only if the latter does not exist. Set MONGODB_URI and BETTER_AUTH_URL. Use http://localhost:3000 locally. For production use the exact HTTPS origin without a trailing slash. Generate independent BETTER_AUTH_SECRET and CRON_SECRET values with a password manager or run the following command twice in a private terminal. Never share the output.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

3. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), set up branding, audience and test users if required. Create a Web application client. Register the exact redirect URI http://localhost:3000/api/auth/callback/google and the production origin with /api/auth/callback/google appended. Use separate clients for isolated environments. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET together. See [Better Auth Google](https://www.better-auth.com/docs/authentication/google).
4. In Vercel Storage create a [private Blob store](https://vercel.com/docs/vercel-blob/private-storage) and connect it to the right project and environment. Check BLOB_READ_WRITE_TOKEN. For local testing use the development store token in .env.local. Keep all seven variables server-only. Configure production variables in Vercel Project Settings → Environment Variables and redeploy when authorized. The [cron route](https://vercel.com/docs/cron-jobs/manage-cron-jobs) uses CRON_SECRET for daily expiry.
5. Run npm run db:setup against the selected database before first use. Check index and validator permissions if setup fails. Run npm run dev. Verify registration, Google callback, a private image upload, anonymous image denial, a share followed by revocation and a timed submission. Do not seed live data. Never paste secrets into chat, issue reports, screenshots or Git.

## Recovery rehearsal

Use a disposable environment. Take a consistent backup of MongoDB and a matching private asset inventory with checksums. Restore to an empty database and separate private store, preserve asset paths, rotate credentials and invalidate restored sessions. Run setup and compare collection counts, published revisions, attempt scores, grant revocations, image reads and quota totals. Record recovery time and mismatches before approving a cutover. This is a procedure, not a recorded recovery drill.

## Performance

Run npx vitest run tests/integration/study.test.ts --reporter=verbose and inspect LOCAL_METRICS. One local run recorded 54.63 ms p95 for 100 service writes across 20 sessions after warmup and 2.64 ms to parse and validate 100 text questions. These exclude HTTP, browser rendering, authentication and remote storage. Repeat against a representative staging environment before claiming hosted performance.
