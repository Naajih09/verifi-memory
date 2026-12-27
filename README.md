# Verifi Memory

**Three agents. One governed memory. Every naira traced.**

Built by **Naajih Siraj (Kaduna, Nigeria)** for **ContextCon: Remember Everything**
(Yugabyte / Meko, hosted on HackerEarth — submissions due 17 Jan 2027, $10,000 prize pool).

## The problem
A small shop's sales, books and fraud checks usually live in three heads (or three
apps). A discount given at the counter never reaches the books; a receipt settled
twice becomes phantom profit; nobody can answer *"why did the agent do that?"*

## The idea
**Sales, Books and Audit agents never talk directly.** Each reads and writes one
shared, governed memory — a **Meko datapack** — so one agent's learning is every
agent's advantage:

| Agent | Reads from shared memory | Writes | Cannot |
|---|---|---|---|
| Sales | stock, price, policies | sale, customer note | change balance, approve own discount |
| Books | sale, cost, policies | profit, balance, stock-delta | create a sale, clear a fraud flag |
| Audit | sale, profit, balance, policies, history | risk flag, decision trace | edit money, delete memory |

Run a sale and watch: profit/balance/stock update from cited memory entries,
Audit checks discount (>15% approval, >25% blocked), below-cost, margin floor,
duplicate receipt, stock and large-cash rules — and every agent records **why**,
the **evidence memory IDs**, and the **alternatives it rejected**.

Try the three presets: **Normal sale** (CLEAR), **Suspicious discount** (40% off
lace → HIGH, below cost), **Duplicate receipt** (RCPT-1041 already settled →
Books holds it, no double-counted money).

## Meko integration (honest status)
- Production path: Meko Cloud MCP endpoint `https://mcp.mekodata.ai/mcp`,
  server-side `MEKO_API_KEY` + `MEKO_DATAPACK_ID`. Each run writes its shared
  memories with `memory_add` and recalls them with `context_search` as proof.
- Meko Cloud free tier needs no card (sign up at cloud.mekodata.ai, then
  Settings → API Keys; create a datapack and copy its ID). Free allowances are
  one-time and do not renew — plenty for judging.
- **Without a key the app runs a clearly labelled local fallback** implementing
  the same governed-memory contract in-process. The UI banner and `/api/health`
  always say which backend actually ran. Nothing is faked as Meko. If a live
  Meko call fails, the API says so and degrades to fallback for that run.

## Run locally
```bash
npm install
npm test          # 4 engine tests: normal / discount / duplicate / governance
npm run build && npm start
# optional live Meko:
cp .env.example .env.local   # fill MEKO_API_KEY + MEKO_DATAPACK_ID, restart
```

## API
- `GET /api/health` — backend status (meko vs local-fallback)
- `POST /api/run` — `{productId, qty, unitPrice, discountPct, receipt, payment, customer}`
  → KPIs, flags, shared memory, decision trace, governance, Meko sync result

## Stack
Next.js 15 / React 19, mobile-first, no database needed for the demo (the
datapack *is* the shared store), deterministic governed engine in `lib/engine.mjs`,
Meko adapter in `lib/meko.mjs`. Synthetic demo data (Amina Fabrics, Kaduna);
no real customer money.

## Docs
- `docs/DEMO-SCRIPT.md` — under-5-minute demo video script
- `docs/SUBMISSION.md` — HackerEarth submission pack (paste-ready)
