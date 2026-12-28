import test from "node:test";
import assert from "node:assert/strict";
import { runDraft, DRAFT_SCENARIOS, CHAMPIONS } from "../lib/draft.mjs";

test("game 1: ban recommendation targets top opponent comfort, trace cites memory", () => {
  const r = runDraft(DRAFT_SCENARIOS[0].input);
  assert.equal(r.banRecs[0].name, "Sejuani"); // 70% comfort, highest available
  assert.equal(r.trace.length, 3);
  assert.ok(r.trace.every((t) => t.evidence.length && t.rejected.length));
  assert.ok(r.memory.some((m) => m.agent === "Scout" && m.kind === "tendency"));
});

test("fearless: champions picked in earlier games are never recommended in game 3", () => {
  const r = runDraft(DRAFT_SCENARIOS[1].input);
  const locked = new Set(DRAFT_SCENARIOS[1].input.priorPicks);
  for (const rec of [...r.banRecs, ...r.pickRecs]) assert.ok(!locked.has(rec.id), rec.id);
  assert.equal(r.fearlessLocked.length, 20);
  assert.ok(r.availableCount < CHAMPIONS.length);
});

test("illegal fearless repeat attempt is BLOCKED and board unchanged", () => {
  const r = runDraft(DRAFT_SCENARIOS[2].input);
  assert.equal(r.attempt.legal, false);
  assert.equal(r.risk, "BLOCKED");
  assert.ok(r.flags.some((f) => f.rule === "fearless-legality"));
  assert.ok(!r.bluePicks.includes("Sejuani"));
});

test("legal attempt passes; banned attempt is blocked", () => {
  const base = DRAFT_SCENARIOS[0].input;
  assert.equal(runDraft({ ...base, attemptPick: "vi" }).attempt.legal, true);
  assert.equal(runDraft({ ...base, attemptPick: "rumble" }).attempt.legal, false); // banned
});

test("audit flags comp holes and governance limits hold", () => {
  const r = runDraft({ game: 1, priorPicks: [], bluePicks: ["renekton", "ezreal", "kalista"], redPicks: [], bans: [], attemptPick: null });
  assert.ok(r.flags.some((f) => f.rule === "comp-engage"));
  assert.ok(r.flags.some((f) => f.rule === "comp-damage"));
  const audit = r.governance.find((g) => g.agent === "Audit");
  assert.ok(audit.cannot.join(" ").includes("change picks"));
  assert.ok(r.winrateEstimate >= 35 && r.winrateEstimate <= 65);
});
