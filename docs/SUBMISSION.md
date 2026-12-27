# ContextCon submission pack — Verifi Memory (paste-ready for HackerEarth)

Event: ContextCon: Remember Everything (Yugabyte/Meko on HackerEarth)
Deadline: 17 Jan 2027 23:59 PT · Prize pool $10,000 · Registration: already
registered (HackerEarth shows Start submission / View team, per hackathon log).
Submit via that account — needs the live demo URL + demo video link filled in.

**Title:** Verifi Memory — Sales, Books & Audit agents sharing one governed SME memory

**Tagline:** Three agents. One governed memory. Every naira traced.

**Description:**
Small shops lose money between the counter and the books: discounts nobody
approved, receipts settled twice, profit nobody can explain. Verifi Memory gives
a Kaduna SME three agents — Sales, Books and Audit — that never talk directly.
They read and write one shared, governed memory in a Meko datapack. A sale
instantly updates profit, balance and stock from cited memory entries; Audit
checks it against owner policies stored in the same datapack (discount limits,
below-cost, margin floor, duplicate receipt, stock, large cash) and flags risk;
and every agent records why it acted, the evidence memory IDs, and the
alternatives it rejected. Governance is enforced by role: Sales cannot touch
the balance or approve its own discount, Books cannot create sales, Audit
cannot edit money. With a free Meko API key each run writes memories via
memory_add and recalls them via context_search over the Meko MCP endpoint;
without a key it runs a clearly labelled local fallback with the same contract,
so judges need zero setup. Mobile-first Next.js, synthetic demo data, 4 tests.

**Theme fit:** shared/collective memory + decision traces + auditability/finance.
**Tech:** Next.js 15, React 19, Meko MCP (memory_add, context_search), Vercel.
**Repo:** https://github.com/Naajih09/verifi-memory
**Live demo:** <FILL after Vercel deploy>
**Demo video (<5 min):** <FILL after recording docs/DEMO-SCRIPT.md>

**Checklist before submitting:**
- [ ] Meko free account + datapack created; MEKO_API_KEY/DATAPACK_ID set in Vercel; banner shows Live Meko; one run synced+recalled
- [ ] Vercel production URL opens on phone, 3 presets work
- [ ] Demo video recorded/uploaded (script in docs/DEMO-SCRIPT.md)
- [ ] HackerEarth form: title/description above, repo, demo, video, solo team
