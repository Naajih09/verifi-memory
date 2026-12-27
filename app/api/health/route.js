import { mekoStatus } from "../../../lib/meko.mjs";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json({ ok: true, app: "verifi-memory", meko: mekoStatus() });
}
