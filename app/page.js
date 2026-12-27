"use client";
import { useEffect, useState } from "react";
import { SHOP, SCENARIOS } from "../lib/engine.mjs";

const ngn = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
const riskColor = { CLEAR: "#15803d", LOW: "#65a30d", MEDIUM: "#d97706", HIGH: "#dc2626" };

export default function Page() {
  const [form, setForm] = useState(SCENARIOS[0].input);
  const [result, setResult] = useState(null);
  const [health, setHealth] = useState(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => { fetch("/api/health").then(r => r.json()).then(setHealth).catch(() => {}); run(SCENARIOS[0].input); }, []);

  async function run(input) {
    setBusy(true);
    try {
      const r = await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      const data = await r.json();
      setResult(data);
      setHistory(h => [{ receipt: data.receipt, risk: data.risk, net: data.net, profit: data.profit }, ...h].slice(0, 6));
    } finally { setBusy(false); }
  }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const product = SHOP.products.find(p => p.id === form.productId);

  return (
    <main>
      <header className="hero">
        <p className="kicker">ContextCon · Remember Everything · Meko by YugabyteDB</p>
        <h1>Verifi Memory</h1>
        <p className="sub">Three agents. One governed memory. Every naira traced.</p>
        <p className="lede">A Kaduna SME&apos;s <b>Sales</b>, <b>Books</b> and <b>Audit</b> agents never chat directly — they read and write one shared memory in a Meko datapack. A sale instantly updates profit, balance and stock, Audit checks it against owner policies, and every step answers: <i>why did the agent do that?</i></p>
        <div className={"banner " + (health?.meko?.configured ? "live" : "fallback")} role="status">
          {health ? <><b>{health.meko.configured ? "● Live Meko datapack" : "● Local fallback (no Meko key yet)"}</b> — {health.meko.note}</> : "Checking memory backend…"}
        </div>
      </header>

      <section className="card" aria-label="Run a sale">
        <h2>1 · Run a sale through the agents</h2>
        <div className="chips">
          {SCENARIOS.map(s => (
            <button key={s.id} className="chip" onClick={() => { setForm(s.input); run(s.input); }}>{s.label}</button>
          ))}
        </div>
        <div className="grid">
          <label>Product
            <select value={form.productId} onChange={e => { const p = SHOP.products.find(x => x.id === e.target.value); setForm(f => ({ ...f, productId: p.id, unitPrice: p.price })); }}>
              {SHOP.products.map(p => <option key={p.id} value={p.id}>{p.name} — {ngn(p.price)} · stock {p.stock}</option>)}
            </select>
          </label>
          <label>Quantity<input type="number" min="1" value={form.qty} onChange={e => set("qty", e.target.value)} /></label>
          <label>Unit price (₦)<input type="number" min="0" value={form.unitPrice} onChange={e => set("unitPrice", e.target.value)} /></label>
          <label>Discount %<input type="number" min="0" max="90" value={form.discountPct} onChange={e => set("discountPct", e.target.value)} /></label>
          <label>Receipt no.<input value={form.receipt} onChange={e => set("receipt", e.target.value)} /></label>
          <label>Customer<input value={form.customer} onChange={e => set("customer", e.target.value)} /></label>
          <label>Payment
            <select value={form.payment} onChange={e => set("payment", e.target.value)}>
              <option value="transfer">Bank transfer</option><option value="cash">Cash</option><option value="card">Card</option>
            </select>
          </label>
        </div>
        <p className="hint">{SHOP.name}, {SHOP.city} · opening balance {ngn(SHOP.openingBalance)} · cost {product ? ngn(product.cost) : ""} · settled receipts: {SHOP.settledReceipts.join(", ")}</p>
        <button className="primary" disabled={busy} onClick={() => run(form)}>{busy ? "Agents working…" : "Run Sales → Books → Audit"}</button>
      </section>

      {result && <>
        <section className="kpis" aria-label="Result">
          <div className="kpi"><span>Sale (net)</span><b>{ngn(result.net)}</b><small>{result.receipt} · {result.qty} × {result.product.name}</small></div>
          <div className="kpi"><span>Profit</span><b>{ngn(result.profit)}</b><small>{result.posted ? result.marginPct.toFixed(1) + "% margin" : "held — not posted"}</small></div>
          <div className="kpi"><span>Balance</span><b>{ngn(result.balance)}</b><small>from {ngn(result.openingBalance)}</small></div>
          <div className="kpi"><span>Stock</span><b>{result.stockBefore} → {result.stockAfter}</b><small>{result.product.name}</small></div>
          <div className="kpi risk" style={{ borderColor: riskColor[result.risk] }}>
            <span>Audit risk</span><b style={{ color: riskColor[result.risk] }}>{result.risk}</b><small>{result.verdict}</small>
          </div>
        </section>

        {result.flags.length > 0 && (
          <section className="card flags"><h2>⚠ Audit flags</h2>
            {result.flags.map((f, i) => <p key={i}><b style={{ color: riskColor[f.level === "high" ? "HIGH" : f.level === "medium" ? "MEDIUM" : "LOW"] }}>{f.level.toUpperCase()}</b> · {f.text} <code>{f.rule}</code></p>)}
          </section>
        )}

        <section className="card" aria-label="Decision trace">
          <h2>2 · Why did each agent do that?</h2>
          {result.trace.map((t, i) => (
            <article key={i} className="step">
              <h3><span className="agent">{t.agent}</span> {t.action}</h3>
              <p>{t.why}</p>
              <p className="evidence">Evidence from shared memory: {t.evidence.map(e => <code key={e}>{e}</code>)}</p>
              <p className="rejected">Rejected: {t.rejected.join(" · ")}</p>
            </article>
          ))}
          <p className="hint">Memory backend for this run: <b>{result.meko.backend}</b>{result.meko.synced ? ` · ${result.meko.synced} memories written to Meko + context_search recall` : ""}. {result.meko.note}</p>
        </section>

        <section className="card" aria-label="Shared memory">
          <h2>3 · The shared governed memory</h2>
          <p className="hint">What one agent writes, the next retrieves — with author, kind and visibility. This is the Meko datapack contract.</p>
          <ol className="memory">
            {result.memory.map(m => (
              <li key={m.id}><code>{m.id}</code> <b>{m.agent}</b> <span className="tag">{m.kind}</span> <span className="tag dim">{m.visibility}</span><br />{m.text}</li>
            ))}
          </ol>
        </section>

        <section className="card" aria-label="Governance">
          <h2>4 · Governance — no agent can do everything</h2>
          <div className="gov">
            {result.governance.map(g => (
              <div key={g.agent}><h3>{g.agent}</h3>
                <p><b>Reads:</b> {g.reads.join(", ")}</p>
                <p><b>Writes:</b> {g.writes.join(", ")}</p>
                <p className="cannot"><b>Cannot:</b> {g.cannot.join(", ")}</p>
              </div>
            ))}
          </div>
          <p className="hint">{result.isolated.note} Shared retrieval ≈{result.isolated.contextTokensShared} tokens vs ≈{result.isolated.contextTokensStuffed} stuffing full history into every agent.</p>
        </section>
      </>}

      {history.length > 1 && (
        <section className="card"><h2>Recent runs this session</h2>
          {history.map((h, i) => <p key={i}>{h.receipt} · net {ngn(h.net)} · profit {ngn(h.profit)} · <b style={{ color: riskColor[h.risk] }}>{h.risk}</b></p>)}
        </section>
      )}

      <footer>
        <p>Built by Naajih Siraj, Kaduna, Nigeria — for ContextCon: Remember Everything (Yugabyte / Meko, HackerEarth). Synthetic demo data; no real customer money. Connect a free Meko datapack with <code>MEKO_API_KEY</code> + <code>MEKO_DATAPACK_ID</code> to run the same agents on live shared memory.</p>
      </footer>
    </main>
  );
}
