# Study Web design decisions

## Cost and storage

Use [MongoDB Atlas Free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) for quiz and account data. The pilot budget is 0.5 GB including indexes. Use [private Vercel Blob](https://vercel.com/docs/vercel-blob/private-storage) for images on the existing hosting platform. Check [Blob pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing) and current quotas before release. At 2,000 images averaging 200 KB, images alone use about 400 MB. Monitor database size, blob storage, operations and transfer separately at 70% and 90%. Rehearse separate backups and restoration of documents, indexes and original image objects.

## Authentication and connections

Use the native MongoDB Node.js driver and [Better Auth MongoDB adapter](https://better-auth.com/docs/adapters/mongo). Reuse the client and database across requests within each runtime. Pass the client into the adapter to enable transactions. Keep credentials server-only and verify the deployment network can reach Atlas. Avoid a second object mapping layer. This removes SQL migration setup while retaining explicit validation, indexes and versioned backfills.

Use [explicit identity linking](https://better-auth.com/docs/concepts/users-accounts) with disableImplicitLinking enabled. Require reauthentication and profile confirmation before linkSocial. Disallow different-email linking. Combine the [username plugin](https://better-auth.com/docs/plugins/username), email/password and Google. Test first-time Google users without usernames. Configure a Google OAuth client and evaluate email service quotas before adding verification or recovery.

Use [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/) for publication and finalization. Retry transient conflicts safely. Keep blob writes outside transactions and reconcile abandoned uploads separately.

## Web, import and timekeeping

Use [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) to avoid operating a separate Express service. Given [function payload limits](https://vercel.com/docs/functions/limitations), unpack ZIPs with fflate in a bounded browser worker. Upload individual images directly with path-scoped upload tokens. Parse the custom format by line and treat HTML as inert. Keep AI execution external.

Use server time for deadlines. Validate expiry before each attempt operation and when listing progress. Submit from an open client at the deadline and reconcile unattended attempts via a protected daily [Vercel cron](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing). The sweep may run late. The deadline still freezes the eligible responses. Refreshing or returning after expiry must finalize before displaying the result. No separate scheduler is required for the pilot.

## Interface language

A local guest setting and an account preference allow offline language selection and consistent device changes. Browser-only preferences cannot follow the learner across devices. Translate application messages with stable keys. Avoid automatic content translation because a changed word can change the answer. Check catalog parity, overlapping saves, large archives, revocations, timer expiry and device changes before release.
