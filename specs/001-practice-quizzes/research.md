# Study Web design decisions

## Cost and storage

Choose [Supabase Free](https://supabase.com/pricing) for PostgreSQL and private file storage. Planning estimates use 500 MB of database storage, 1 GB of files, 5 GB of egress and 5 GB of cached egress. A project may pause after a week of inactivity. Verify current quotas before deploying. Export database and images separately and rehearse restoration before using real data.

At 100 quizzes with 20 images each averaging 200 KB, images occupy about 400 MB. Fetching 20 images in 1,000 attempts transfers about 4 GB before caching. Monitor each quota at 70% and 90%, expire temporary files and measure tables and indexes after seeding. Splitting storage and database providers increases operational work.

## Authentication and database connections

[Supabase Auth](https://supabase.com/docs/guides/auth/auth-identity-linking) automatically links matching emails, conflicting with FR-025. Choose [Better Auth](https://better-auth.com/docs/concepts/users-accounts) with disableImplicitLinking enabled. Require reauthentication and profile confirmation before linkSocial. Disallow different-email linking. Combine the [username plugin](https://better-auth.com/docs/plugins/username), email/password and Google. Test first-time Google users without usernames. Configure a Google OAuth client and evaluate email service quotas before adding verification or recovery.

Use Drizzle and postgres.js through [Supavisor transaction mode](https://supabase.com/docs/guides/database/connecting-to-postgres) with prepared statements disabled. Use a separate session connection for migrations. Isolate application tables in a private schema. Never assume Supabase auth.uid() represents a Better Auth session.

## Web, import and timekeeping

Use [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) to avoid operating a separate Express service. Given [function payload limits](https://vercel.com/docs/functions/limitations), unpack ZIPs with fflate in a bounded browser worker. Upload individual images directly using signed URLs. Parse the custom format by line and treat HTML as inert. Keep AI execution external.

Use PostgreSQL time for deadlines. [Hobby scheduling](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing) is too infrequent for exam expiry. Check on access and run a [Supabase Cron](https://supabase.com/docs/guides/cron) sweep every minute. Apply the original deadline even after delayed jobs or service suspension. Process overdue attempts before accepting changes. Do not run keep-alive jobs.

## Interface language

A local guest setting and an account preference allow offline language selection and consistent device changes. Browser-only preferences cannot follow the learner across devices. Translate application messages with stable keys. Avoid automatic content translation because a changed word can change the answer. Check catalog parity, overlapping saves, large archives, revocations, timer expiry and device changes before release.
