import { expect, it } from "vitest";
import { account } from "../fixtures/accounts";
it("isolates test accounts", () =>
  expect(account().email).not.toBe(account().email));
