import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { client, db } from "../db/client";
function create() {
  const {
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: clientSecret,
    BETTER_AUTH_SECRET: secret,
    BETTER_AUTH_URL: baseURL,
  } = process.env;
  if (!secret || !baseURL) throw Error("Auth settings missing");
  return betterAuth({
    baseURL,
    secret,
    database: mongodbAdapter(db(), { client: client() }),
    emailAndPassword: { enabled: true },
    plugins: [username()],
    socialProviders:
      clientId && clientSecret ? { google: { clientId, clientSecret } } : {},
    account: {
      accountLinking: {
        enabled: true,
        disableImplicitLinking: true,
        allowDifferentEmails: false,
      },
    },
    rateLimit: { enabled: true },
  });
}
let instance: ReturnType<typeof create> | undefined;
export function auth() {
  return (instance ??= create());
}
