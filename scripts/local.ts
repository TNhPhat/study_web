import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { setup } from "../src/db/setup";
import { client } from "../src/db/client";
const test = process.argv.includes("--test");
const port = test ? 3217 : 3100;
const dbPath = resolve(".local/db");
if (!test) mkdirSync(dbPath, { recursive: true });
const rs = await MongoMemoryReplSet.create({
  binary: { version: "8.0.12" },
  replSet: { count: 1 },
  instanceOpts: test ? [] : [{ dbPath, port: 27371 }],
});
try {
  process.env.MONGODB_URI = rs.getUri(test ? "study_test" : "study_local");
  process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
  process.env.BETTER_AUTH_URL = "http://127.0.0.1:" + port;
  process.env.STUDY_LOCAL = "1";
  await setup();
  const proc = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      test ? "start" : "dev",
      ...(test ? [] : ["--webpack"]),
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    { stdio: "inherit" },
  );
  for (const sig of ["SIGINT", "SIGTERM"] as const)
    process.on(sig, () => proc.kill());
  await new Promise((r) => proc.once("exit", r));
} finally {
  await client().close();
  await rs.stop({ doCleanup: test, force: false });
}
