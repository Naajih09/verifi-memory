import { runSale } from "../../../lib/engine.mjs";
import { syncToMeko } from "../../../lib/meko.mjs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  let input = {};
  try { input = await req.json(); } catch {}
  const result = runSale(input || {});
  const meko = await syncToMeko(result);
  return Response.json({ ...result, meko });
}
