
// Meko adapter. Production path: Meko Cloud MCP endpoint
// (https://mcp.mekodata.ai/mcp) with a server-side API key + datapack ID.
// Free tier (no card) at cloud.mekodata.ai -> Settings -> API Keys.
// Without a key we run a clearly-labelled local fallback so judges can demo
// with zero setup — the UI and API always say which backend actually ran.
const URL_ = process.env.MEKO_MCP_URL || "https://mcp.mekodata.ai/mcp";

export function mekoStatus() {
  const configured = Boolean(process.env.MEKO_API_KEY && process.env.MEKO_DATAPACK_ID);
  return {
    backend: configured ? "meko" : "local-fallback",
    configured,
    endpoint: URL_,
    datapack: configured ? "configured (id hidden)" : null,
    note: configured
      ? "Live Meko Cloud datapack: agents write/search shared memory over MCP."
      : "LOCAL FALLBACK — no MEKO_API_KEY/MEKO_DATAPACK_ID set. Same governed-memory contract, in-process store. Add a free Meko key to go live; nothing is faked as Meko.",
  };
}

async function mcpCall(name, args) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${process.env.MEKO_API_KEY}`,
    },
    body: JSON.stringify({
      jsonrpc: "2.0", id: Date.now(), method: "tools/call",
      params: { name, arguments: { datapack_id: process.env.MEKO_DATAPACK_ID, ...args } },
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Meko MCP ${name} HTTP ${res.status}`);
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { raw: text.slice(0, 500) }; }
}

// Write the run's shared memories + search them back as proof of recall.
export async function syncToMeko(result) {
  const status = mekoStatus();
  if (!status.configured) return { ...status, synced: 0, recalled: null };
  try {
    let synced = 0;
    for (const m of result.memory) {
      await mcpCall("memory_add", { content: `[Verifi/${m.agent}/${m.kind}] ${m.text}` });
      synced++;
    }
    const recalled = await mcpCall("context_search", {
      query: `Verifi sale ${result.receipt} profit balance risk verdict`,
    });
    return { ...status, synced, recalled: JSON.stringify(recalled).slice(0, 800) };
  } catch (e) {
    // Honest degradation: report failure, keep the governed local result.
    return { ...status, backend: "local-fallback", synced: 0, recalled: null,
      note: `Meko call failed (${e.message}). Result below is from the local fallback — check key/datapack and retry.` };
  }
}
