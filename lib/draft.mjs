// Verifi Draft Memory — Category 2 (LoL) Modular Draft Organizer, Fearless-ready.
// Scout, Draft and Audit agents never talk directly: they read/write one shared,
// governed memory (the Verifi Memory contract), and every recommendation records
// WHY: evidence memory IDs + rejected alternatives. Deterministic, no API key.
// Champion names are used nominatively for draft planning; no Riot artwork/assets.
// Scouting numbers below are a SYNTHETIC sample (labelled in UI) — GRID data is
// optional for Category 2 and is not claimed here. Swap SAMPLE_SCOUTING for a
// GRID export with the same shape to run on official data.

export const ROLES = ["Top", "Jungle", "Mid", "ADC", "Support"];

// comfort = opponent's synthetic pick rate when available (0-100, sample n=20 games)
// power = current-patch strength estimate (0-100). dmg: AD/AP/mixed. tags drive comp checks.
export const CHAMPIONS = [
  { id: "sejuani", name: "Sejuani", roles: ["Jungle"], dmg: "AP", tags: ["engage", "tank", "frontline"], comfort: 70, power: 82 },
  { id: "vi", name: "Vi", roles: ["Jungle"], dmg: "AD", tags: ["engage", "pick"], comfort: 55, power: 80 },
  { id: "xin-zhao", name: "Xin Zhao", roles: ["Jungle"], dmg: "AD", tags: ["engage", "early"], comfort: 35, power: 74 },
  { id: "lillia", name: "Lillia", roles: ["Jungle"], dmg: "AP", tags: ["scaling", "teamfight"], comfort: 25, power: 76 },
  { id: "ksante", name: "K'Sante", roles: ["Top"], dmg: "AD", tags: ["frontline", "tank", "scaling"], comfort: 60, power: 81 },
  { id: "renekton", name: "Renekton", roles: ["Top"], dmg: "AD", tags: ["early", "lane"], comfort: 45, power: 75 },
  { id: "rumble", name: "Rumble", roles: ["Top"], dmg: "AP", tags: ["teamfight", "lane"], comfort: 40, power: 79 },
  { id: "aatrox", name: "Aatrox", roles: ["Top"], dmg: "AD", tags: ["scaling", "teamfight"], comfort: 50, power: 78 },
  { id: "ahri", name: "Ahri", roles: ["Mid"], dmg: "AP", tags: ["pick", "mobility"], comfort: 65, power: 83 },
  { id: "orianna", name: "Orianna", roles: ["Mid"], dmg: "AP", tags: ["teamfight", "scaling", "waveclear"], comfort: 40, power: 77 },
  { id: "azir", name: "Azir", roles: ["Mid"], dmg: "AP", tags: ["scaling", "waveclear", "dps"], comfort: 30, power: 73 },
  { id: "taliyah", name: "Taliyah", roles: ["Mid", "Jungle"], dmg: "AP", tags: ["pick", "roam", "waveclear"], comfort: 35, power: 76 },
  { id: "corki", name: "Corki", roles: ["Mid", "ADC"], dmg: "mixed", tags: ["poke", "scaling", "waveclear"], comfort: 30, power: 74 },
  { id: "kaisa", name: "Kai'Sa", roles: ["ADC"], dmg: "mixed", tags: ["scaling", "dps", "mobility"], comfort: 60, power: 82 },
  { id: "ashe", name: "Ashe", roles: ["ADC"], dmg: "AD", tags: ["pick", "utility", "lane"], comfort: 45, power: 78 },
  { id: "varus", name: "Varus", roles: ["ADC"], dmg: "AD", tags: ["poke", "lane", "pick"], comfort: 50, power: 77 },
  { id: "ezreal", name: "Ezreal", roles: ["ADC"], dmg: "AD", tags: ["poke", "mobility", "scaling"], comfort: 35, power: 72 },
  { id: "kalista", name: "Kalista", roles: ["ADC"], dmg: "AD", tags: ["early", "lane", "dps"], comfort: 25, power: 71 },
  { id: "rakan", name: "Rakan", roles: ["Support"], dmg: "AP", tags: ["engage", "teamfight"], comfort: 55, power: 80 },
  { id: "rell", name: "Rell", roles: ["Support", "Jungle"], dmg: "AP", tags: ["engage", "frontline", "tank"], comfort: 40, power: 76 },
  { id: "lulu", name: "Lulu", roles: ["Support"], dmg: "AP", tags: ["peel", "enchanter"], comfort: 30, power: 73 },
  { id: "karma", name: "Karma", roles: ["Support"], dmg: "AP", tags: ["poke", "lane", "shield"], comfort: 35, power: 74 },
  { id: "nautilus", name: "Nautilus", roles: ["Support"], dmg: "AP", tags: ["engage", "pick", "frontline"], comfort: 50, power: 79 },
  { id: "jax", name: "Jax", roles: ["Top", "Jungle"], dmg: "mixed", tags: ["scaling", "splitpush"], comfort: 20, power: 72 },
  { id: "sylas", name: "Sylas", roles: ["Mid"], dmg: "AP", tags: ["scaling", "pick"], comfort: 45, power: 78 },
  { id: "neeko", name: "Neeko", roles: ["Mid", "Support"], dmg: "AP", tags: ["engage", "teamfight", "pick"], comfort: 25, power: 75 },
];

export const SAMPLE_SCOUTING = {
  opponent: "Opponent (synthetic sample)",
  sampleGames: 20,
  note: "Synthetic scouting sample for the demo — not GRID/official data. Import a GRID export in this shape for real prep.",
  macro: [
    "Jungle paths toward bot side in 65% of sampled games (13/20); first drake setup starts ~2 min early.",
    "Support roams mid after first recall in 55% (11/20); ward line shifts river-ward before Herald.",
    "When their comfort jungle pick is banned, sampled win rate drops 58% -> 43% (small sample, treat as signal not proof).",
  ],
};

export const DRAFT_GOVERNANCE = [
  { agent: "Scout", reads: ["match history", "patch pool"], writes: ["tendency", "macro-note"], cannot: ["lock a pick", "edit the draft board"] },
  { agent: "Draft", reads: ["tendency", "board", "fearless locks"], writes: ["ban-plan", "pick-plan"], cannot: ["pick a Fearless-locked champion", "override an Audit block"] },
  { agent: "Audit", reads: ["board", "tendency", "comp tags"], writes: ["risk-flag", "trace"], cannot: ["change picks", "delete scouting memory"] },
];

const byId = (id) => CHAMPIONS.find((c) => c.id === id);

// input: { game (1-5), priorPicks: [ids picked in earlier games, both teams],
//          bluePicks: [ids], redPicks: [ids], bans: [ids], attemptPick: id|null }
export function runDraft(input = {}) {
  const game = Math.max(1, Math.min(5, Number(input.game) || 1));
  const priorPicks = [...new Set(input.priorPicks || [])].filter(byId);
  const bluePicks = [...new Set(input.bluePicks || [])].filter(byId);
  const redPicks = [...new Set(input.redPicks || [])].filter(byId);
  const bans = [...new Set(input.bans || [])].filter(byId);
  const attemptPick = input.attemptPick && byId(input.attemptPick) ? input.attemptPick : null;

  const fearlessLocked = game > 1 ? priorPicks : []; // Fearless: picked earlier in series = unavailable to BOTH teams
  const unavailable = new Set([...fearlessLocked, ...bluePicks, ...redPicks, ...bans]);
  const available = CHAMPIONS.filter((c) => !unavailable.has(c.id));

  const memory = [], trace = [];
  let seq = 0;
  const write = (agent, kind, text, data = {}) => {
    const e = { id: `mem-${++seq}`, agent, kind, visibility: "shared", text, data };
    memory.push(e); return e;
  };
  const step = (agent, action, why, evidence, rejected) => trace.push({ agent, action, why, evidence, rejected });

  // --- SCOUT: tendencies into shared memory -------------------------------
  const topComfort = [...available].sort((a, b) => b.comfort - a.comfort).slice(0, 3);
  const scoutMem = write("Scout", "tendency",
    `Game ${game}: ${fearlessLocked.length} champions Fearless-locked from earlier games. Opponent's strongest available comfort picks: ` +
    topComfort.map((c) => `${c.name} (${c.comfort}% pick rate when available, n=${SAMPLE_SCOUTING.sampleGames} sampled games)`).join(", ") + ".",
    { game, fearlessLocked });
  const macroMem = write("Scout", "macro-note", SAMPLE_SCOUTING.macro.join(" "), {});
  step("Scout", `Published Game ${game} tendencies + macro context`,
    "Scout may write tendencies but cannot touch the board, so Draft and Audit retrieve the same cited evidence instead of re-reading spreadsheets.",
    [scoutMem.id, macroMem.id],
    ["Handing Draft a private note — Audit could not verify it", "Recommending a ban itself — that is Draft's governed job"]);

  // --- DRAFT: ban + pick recommendations, scored transparently ------------
  // Ban score: deny opponent comfort, weighted by patch power.
  const banRecs = available
    .map((c) => ({ id: c.id, name: c.name, roles: c.roles, score: Math.round(c.comfort * 0.7 + c.power * 0.3),
      why: `${c.comfort}% opponent pick rate x0.7 + ${c.power} patch power x0.3` }))
    .sort((a, b) => b.score - a.score).slice(0, 3);

  // Pick score for Blue: patch power + fills an open role + comp need (engage/frontline/AP balance).
  const blue = bluePicks.map(byId);
  const coveredRoles = new Set(blue.flatMap((c) => c.roles));
  const openRoles = ROLES.filter((r) => !coveredRoles.has(r));
  const hasEngage = blue.some((c) => c.tags.includes("engage"));
  const hasFrontline = blue.some((c) => c.tags.includes("frontline"));
  const blueDmg = blue.map((c) => c.dmg);
  const needsAP = blue.length > 0 && !blueDmg.includes("AP") && !blueDmg.includes("mixed");
  const pickRecs = available
    .map((c) => {
      let score = c.power * 0.6; const reasons = [`${c.power} patch power x0.6`];
      if (c.roles.some((r) => openRoles.includes(r))) { score += 18; reasons.push(`fills open role (${c.roles.join("/")}) +18`); }
      if (!hasEngage && c.tags.includes("engage")) { score += 12; reasons.push("adds missing engage +12"); }
      if (!hasFrontline && c.tags.includes("frontline")) { score += 8; reasons.push("adds missing frontline +8"); }
      if (needsAP && (c.dmg === "AP" || c.dmg === "mixed")) { score += 8; reasons.push("fixes all-AD damage profile +8"); }
      if (c.comfort >= 55) { score += 6; reasons.push(`also denies a ${c.comfort}% opponent comfort pick +6`); }
      return { id: c.id, name: c.name, roles: c.roles, score: Math.round(score), why: reasons.join("; ") };
    })
    .sort((a, b) => b.score - a.score).slice(0, 3);

  const draftMem = write("Draft", "ban-plan",
    `Ban priority: ${banRecs.map((r) => `${r.name} (${r.score})`).join(" > ")}. Pick priority for Blue: ${pickRecs.map((r) => `${r.name} (${r.score})`).join(" > ")}.`,
    { banRecs: banRecs.map((r) => r.id), pickRecs: pickRecs.map((r) => r.id) });
  step("Draft", `Ban ${banRecs[0]?.name ?? "—"} first; pick ${pickRecs[0]?.name ?? "—"} for Blue`,
    `Draft retrieved Scout's tendency memory (${scoutMem.id}) and the Fearless lock list, then scored every available champion with the published formula — no locked, banned or picked champion can be recommended.`,
    [scoutMem.id, draftMem.id],
    [`Banning on patch power alone — ignores the opponent's ${topComfort[0]?.comfort ?? 0}% comfort signal`,
     "Recommending from the full pool — Fearless-locked champions are illegal in Game " + game]);

  // --- AUDIT: legality + comp risk ----------------------------------------
  const flags = [];
  let attempt = null;
  if (attemptPick) {
    const c = byId(attemptPick);
    const illegal = fearlessLocked.includes(attemptPick) ? "Fearless-locked: already picked earlier in this series"
      : bans.includes(attemptPick) ? "already banned this game"
      : [...bluePicks, ...redPicks].includes(attemptPick) ? "already picked this game" : null;
    attempt = { id: c.id, name: c.name, legal: !illegal, reason: illegal || "Legal pick." };
    if (illegal) flags.push({ level: "high", rule: "fearless-legality", text: `BLOCKED: ${c.name} is ${illegal}. The board was not changed.` });
  }
  const dupes = [...bluePicks, ...redPicks].filter((id, i, a) => a.indexOf(id) !== i);
  if (dupes.length) flags.push({ level: "high", rule: "duplicate", text: `Same champion on both boards: ${dupes.map((d) => byId(d).name).join(", ")}.` });
  if (blue.length >= 3 && !hasEngage) flags.push({ level: "medium", rule: "comp-engage", text: "Blue has no engage tool in 3+ picks — fights start on the opponent's terms." });
  if (blue.length >= 3 && !hasFrontline) flags.push({ level: "medium", rule: "comp-frontline", text: "Blue has no frontline — carries have no space in teamfights." });
  if (needsAP && blue.length >= 3) flags.push({ level: "medium", rule: "comp-damage", text: "Blue is all-AD so far — one armour item taxes the whole comp." });
  const comfortLeft = available.filter((c) => c.comfort >= 60);
  if (comfortLeft.length && bans.length >= 3) flags.push({ level: "low", rule: "comfort-open", text: `Opponent comfort still open after bans: ${comfortLeft.map((c) => `${c.name} (${c.comfort}%)`).join(", ")}.` });
  if (game >= 4) flags.push({ level: "low", rule: "fearless-squeeze", text: `Game ${game}: ${fearlessLocked.length} champions locked, ${available.length} of ${CHAMPIONS.length} in the tracked pool remain — plan two roles deep.` });

  const risk = flags.some((f) => f.level === "high") ? "BLOCKED" : flags.some((f) => f.level === "medium") ? "REVIEW" : "CLEAR";
  const auditMem = write("Audit", "risk",
    `Audit verdict ${risk} for Game ${game}.` + (flags.length ? " " + flags.map((f) => f.text).join(" ") : " No legality or comp rule breached."),
    { risk, flags });
  step("Audit", `Verdict ${risk}`,
    "Audit read the board, Scout's tendencies and Draft's plan from shared memory, then checked Fearless legality, duplicates, engage/frontline and damage profile. It can block and flag, never change a pick.",
    [scoutMem.id, draftMem.id, auditMem.id],
    ["Silently fixing the board — coaches must see and own the correction", "Clearing its own block — only a legal board clears it"]);

  // Transparent heuristic estimate (NOT a trained model / NOT GRID): label everywhere.
  const bluePower = blue.reduce((s, c) => s + c.power, 0);
  const redPower = redPicks.map(byId).reduce((s, c) => s + c.power, 0);
  const winrateEstimate = blue.length || redPicks.length
    ? Math.max(35, Math.min(65, Math.round(50 + (bluePower - redPower) * 0.15 + (hasEngage ? 2 : 0) - (comfortLeft.length ? 2 : 0))))
    : 50;

  return {
    game, fearlessLocked: fearlessLocked.map((id) => byId(id).name),
    bluePicks: blue.map((c) => c.name), redPicks: redPicks.map(byId).map((c) => c.name),
    bans: bans.map((id) => byId(id).name), openRoles, availableCount: available.length, poolSize: CHAMPIONS.length,
    banRecs, pickRecs, attempt, flags, risk, winrateEstimate,
    winrateNote: "Heuristic estimate from patch-power sums + comp checks. Not a trained model, not GRID data.",
    memory, trace, governance: DRAFT_GOVERNANCE, scouting: SAMPLE_SCOUTING,
  };
}

export const DRAFT_SCENARIOS = [
  { id: "game1", label: "Game 1 · comfort ban", input: { game: 1, priorPicks: [], bluePicks: ["ahri"], redPicks: ["ksante"], bans: ["rumble", "varus"], attemptPick: null } },
  { id: "game3", label: "Game 3 · Fearless squeeze", input: { game: 3,
      priorPicks: ["sejuani", "ahri", "ksante", "kaisa", "rakan", "vi", "aatrox", "sylas", "ashe", "nautilus", "renekton", "orianna", "ezreal", "karma", "lillia", "jax", "corki", "kalista", "lulu", "neeko"],
      bluePicks: ["taliyah"], redPicks: ["rumble"], bans: ["varus"], attemptPick: null } },
  { id: "illegal", label: "Game 5 · illegal repeat (blocked)", input: { game: 5,
      priorPicks: ["sejuani", "ahri", "ksante", "kaisa", "rakan", "vi", "aatrox", "sylas"],
      bluePicks: ["renekton", "xin-zhao", "corki"], redPicks: ["rumble", "lillia"], bans: ["varus", "karma"], attemptPick: "sejuani" } },
];
