import { randomUUID } from "node:crypto";
export function account() {
  const name = "user" + randomUUID().slice(0, 8);
  return {
    username: name,
    name,
    email: name + "@example.test",
    password: randomUUID(),
  };
}
