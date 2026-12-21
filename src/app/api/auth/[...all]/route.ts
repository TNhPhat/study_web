import { auth } from "@/server/auth";
function handle(req: Request) {
  return auth().handler(req);
}
export { handle as GET, handle as POST };
