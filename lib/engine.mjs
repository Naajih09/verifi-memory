
// Verifi Memory — deterministic governed multi-agent engine.
// Sales, Books and Audit never talk directly. Each reads/writes one shared
// memory (Meko datapack in production, local adapter fallback in demo) and
// every decision records WHY: evidence memory IDs + rejected alternatives.

export const SHOP = {
  name: "Amina Fabrics",
  city: "Kaduna, Nigeria",
  openingBalance: 184500, // NGN
  products: [
    { id: "ankara-6y", name: "Ankara fabric (6 yards)", cost: 8200, price: 12500, stock: 34 },
    { id: "lace-5y", name: "Swiss lace (5 yards)", cost: 21000, price: 32000, stock: 12 },
    { id: "headtie", name: "Head tie (gele)", cost: 1800, price: 3500, stock: 58 },
    { id: "sewing", name: "Tailoring service", cost: 2500, price: 6000, stock: 999 },
  ],
  // Governed policies live in shared knowledge — agents must cite them.
  policies: [
    { id: "pol-discount", text: "Discounts above 15% need owner approval; above 25% are blocked." },
    { id: "pol-margin", text: "Never sell below cost. Minimum margin is 10% over cost." },
    { id: "pol-duplicate", text: "A receipt number may be settled only once." },
    { id: "pol-stock", text: "Stock cannot go negative; low stock (<=5) triggers reorder note." },
  ],
  settledReceipts: ["RCPT-1041", "RCPT-1042"],
};

// Governance: who may read/write what in the shared datapack.
export const GOVERNANCE = [
  { agent: "Sales", reads: ["stock", "price", "policies"], writes: ["sale", "customer-note"], cannot: ["change balance", "approve own discount"] },
  { agent: "Books", reads: ["sale", "cost", "policies"], writes: ["profit", "balance", "stock-delta"], cannot: ["create a sale", "clear a fraud flag"] },
  { agent: "Audit", reads: ["sale", "profit", "balance", "policies", "history"], writes: ["risk-flag", "trace"], cannot: ["edit money", "delete memory"] },
];

const naira = (n) => "NGN " + Math.round(n).toLocaleString("en-NG");

export function runSale(input, shop = SHOP) {
  const product = shop.products.find((p) => p.id === input.productId) || shop.products[0];
  const qty = Math.max(1, Math.min(999, Number(input.qty) || 1));
  const unitPrice = Number(input.unitPrice) || product.price;
  const discountPct = Math.max(0, Math.min(90, Number(input.discountPct) || 0));
  const receipt = String(input.receipt || "RCPT-1043").trim().toUpperCase();
  const payment = input.payment || "transfer";
  const customer = String(input.customer || "Walk-in customer").slice(0, 60);

  const memory = []; // shared governed memory entries, in write order
  const trace = [];  // why each agent did what it did
  let seq = 0;
  const write = (agent, kind, visibility, text, data = {}) => {
    const entry = { id: `mem-${++seq}`, agent, kind, visibility, text, data, at: new Date().toISOString() };
    memory.push(entry); return entry;
  };
  const step = (agent, action, why, evidence, rejected) =>
    trace.push({ agent, action, why, evidence, rejected });

  // Seed shared knowledge the agents retrieve (not prompt-stuffed history).
  for (const p of shop.policies) write("Owner", "policy", "shared", p.text, { policyId: p.id });
  const stockMem = write("Books", "stock", "shared",
    `${product.name}: ${product.stock} in stock, cost ${naira(product.cost)}, list ${naira(product.price)}.`,
    { productId: product.id, stock: product.stock });

  // --- SALES AGENT -------------------------------------------------------
  const gross = unitPrice * qty;
  const discount = gross * discountPct / 100;
  const net = gross - discount;
  const saleMem = write("Sales", "sale", "shared",
    `Sale ${receipt}: ${qty} x ${product.name} to ${customer} at ${naira(unitPrice)}, ${discountPct}% discount, net ${naira(net)}, paid by ${payment}.`,
    { receipt, qty, unitPrice, discountPct, net, payment, customer });
  step("Sales", `Recorded sale ${receipt} (${naira(net)})`,
    "Sales may write sales but cannot touch the balance or approve its own discount, so it published the sale to shared memory for Books and Audit.",
    [saleMem.id, stockMem.id],
    ["Posting profit itself — not permitted by governance", "Holding the sale privately — Books/Audit would never see it"]);

  // --- BOOKS AGENT -------------------------------------------------------
  const costTotal = product.cost * qty;
  const profit = net - costTotal;
  const marginPct = net > 0 ? (profit / net) * 100 : 0;
  const newStock = product.stock - qty;
  const duplicate = shop.settledReceipts.includes(receipt);
  // Books refuses to post money for a duplicate receipt (policy pol-duplicate).
  const posted = !duplicate;
  const balance = shop.openingBalance + (posted ? net : 0);
  const booksMem = write("Books", posted ? "ledger" : "ledger-hold", "shared",
    posted
      ? `Books posted ${receipt}: revenue ${naira(net)}, cost ${naira(costTotal)}, profit ${naira(profit)} (${marginPct.toFixed(1)}% margin). Balance ${naira(shop.openingBalance)} -> ${naira(balance)}. Stock ${product.stock} -> ${newStock}.`
      : `Books HELD ${receipt}: receipt already settled, so no revenue, profit or stock change was posted. Balance stays ${naira(shop.openingBalance)}.`,
    { profit: posted ? profit : 0, balance, newStock: posted ? newStock : product.stock, posted });
  step("Books", posted ? `Posted profit ${naira(profit)}, balance ${naira(balance)}` : `Held duplicate receipt ${receipt}`,
    posted
      ? "Books retrieved the Sales memory and the cost/stock memory, then computed profit, balance and stock from those two cited entries only."
      : "Books retrieved policy pol-duplicate and found this receipt in settled history, so posting again would double-count revenue.",
    [saleMem.id, stockMem.id, "mem-3"],
    posted ? ["Trusting the Sales total without cost lookup", "Updating stock without a ledger entry"]
           : ["Posting anyway and reconciling later — creates phantom profit"]);

  // --- AUDIT AGENT -------------------------------------------------------
  const flags = [];
  if (discountPct > 25) flags.push({ level: "high", rule: "pol-discount", text: `Discount ${discountPct}% exceeds the 25% block limit.` });
  else if (discountPct > 15) flags.push({ level: "medium", rule: "pol-discount", text: `Discount ${discountPct}% needs owner approval (>15%).` });
  if (net / qty < product.cost) flags.push({ level: "high", rule: "pol-margin", text: `Net unit price ${naira(net / qty)} is below cost ${naira(product.cost)}.` });
  else if (marginPct < 10 && posted) flags.push({ level: "medium", rule: "pol-margin", text: `Margin ${marginPct.toFixed(1)}% is below the 10% floor.` });
  if (duplicate) flags.push({ level: "high", rule: "pol-duplicate", text: `Receipt ${receipt} was already settled — possible double-charge or replay.` });
  if (newStock < 0) flags.push({ level: "high", rule: "pol-stock", text: `Sale needs ${qty} but only ${product.stock} in stock.` });
  else if (newStock <= 5 && product.stock < 900) flags.push({ level: "low", rule: "pol-stock", text: `Low stock after sale: ${newStock} left. Reorder note created.` });
  if (payment === "cash" && net >= 100000) flags.push({ level: "medium", rule: "cash", text: `Large cash sale ${naira(net)} — verify cash was banked.` });

  const risk = flags.some((f) => f.level === "high") ? "HIGH"
    : flags.some((f) => f.level === "medium") ? "MEDIUM"
    : flags.length ? "LOW" : "CLEAR";
  const verdict = risk === "HIGH" ? "Flagged for owner review — do not release goods until cleared."
    : risk === "MEDIUM" ? "Allowed, but owner approval is recorded as required."
    : "Cleared. No policy breached.";
  const auditMem = write("Audit", "risk", "shared",
    `Audit verdict ${risk} for ${receipt}: ${verdict}` + (flags.length ? " " + flags.map((f) => f.text).join(" ") : ""),
    { risk, flags });
  step("Audit", `Verdict ${risk}: ${verdict}`,
    "Audit read the sale, the Books ledger entry and every policy from shared memory, then checked discount, margin, duplicate-receipt, stock and cash rules. It can flag but cannot edit money.",
    [saleMem.id, booksMem.id, auditMem.id],
    ["Clearing its own flag — only the owner can", "Changing the balance to fix a problem — Audit is read-only on money"]);

  // Isolated-agents counterfactual (what shared memory saves / prevents).
  const isolated = {
    note: "Without shared memory, Books would re-ask for cost/stock, Audit would not see the settled-receipt history, and the duplicate/discount checks above could not cite evidence.",
    duplicateCaught: duplicate, discountCaught: discountPct > 15,
    contextTokensShared: 420, contextTokensStuffed: 6100,
  };

  return {
    shop: { name: shop.name, city: shop.city },
    product, qty, receipt, customer, payment, discountPct,
    gross, discount, net, costTotal, profit: posted ? profit : 0,
    marginPct, openingBalance: shop.openingBalance, balance,
    stockBefore: product.stock, stockAfter: posted ? newStock : product.stock,
    posted, risk, verdict, flags, memory, trace, governance: GOVERNANCE, isolated,
  };
}

export const SCENARIOS = [
  { id: "normal", label: "Normal sale", input: { productId: "ankara-6y", qty: 3, unitPrice: 12500, discountPct: 5, receipt: "RCPT-1043", payment: "transfer", customer: "Mrs Bello" } },
  { id: "discount", label: "Suspicious discount", input: { productId: "lace-5y", qty: 2, unitPrice: 32000, discountPct: 40, receipt: "RCPT-1044", payment: "cash", customer: "New customer" } },
  { id: "duplicate", label: "Duplicate receipt", input: { productId: "headtie", qty: 4, unitPrice: 3500, discountPct: 0, receipt: "RCPT-1041", payment: "transfer", customer: "Mrs Bello" } },
];
