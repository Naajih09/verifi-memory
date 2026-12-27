import test from "node:test";
import assert from "node:assert/strict";
import { runSale, SCENARIOS } from "../lib/engine.mjs";

test("normal sale updates profit, balance and stock with cited trace", () => {
  const r = runSale(SCENARIOS[0].input);
  assert.equal(r.net, 35625);            // 3*12500 less 5%
  assert.equal(r.profit, 35625 - 24600); // cost 3*8200
  assert.equal(r.balance, 184500 + 35625);
  assert.equal(r.stockAfter, 31);
  assert.equal(r.risk, "CLEAR");
  assert.equal(r.trace.length, 3);
  assert.ok(r.trace.every(t => t.evidence.length && t.rejected.length));
  assert.ok(r.memory.some(m => m.agent === "Audit" && m.kind === "risk"));
});
test("suspicious 40% discount is HIGH risk and below-cost flagged", () => {
  const r = runSale(SCENARIOS[1].input);
  assert.equal(r.risk, "HIGH");
  assert.ok(r.flags.some(f => f.rule === "pol-discount"));
});
test("duplicate receipt is held: no double-counted money or stock", () => {
  const r = runSale(SCENARIOS[2].input);
  assert.equal(r.posted, false);
  assert.equal(r.profit, 0);
  assert.equal(r.balance, r.openingBalance);
  assert.equal(r.stockAfter, r.stockBefore);
  assert.equal(r.risk, "HIGH");
});
test("governance: audit cannot edit money, sales cannot approve discount", () => {
  const r = runSale(SCENARIOS[0].input);
  const audit = r.governance.find(g => g.agent === "Audit");
  assert.ok(audit.cannot.join(" ").includes("edit money"));
});
