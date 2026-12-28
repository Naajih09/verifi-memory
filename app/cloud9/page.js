"use client";
import { useMemo, useState } from "react";
import { CHAMPIONS, DRAFT_SCENARIOS, runDraft } from "../../lib/draft.mjs";

const riskColor = { CLEAR: "#15803d", REVIEW: "#d97706", BLOCKED: "#dc2626" };

export default function Cloud9Page() {
  const [scenario, setScenario] = useState(DRAFT_SCENARIOS[0]);
  const [attemptPick, setAttemptPick] = useState("");
  const input = useMemo(
    () => ({ ...scenario.input, attemptPick: attemptPick || scenario.input.attemptPick }),
    [scenario, attemptPick]
  );
  const r = useMemo(() => runDraft(input), [input]);

  return (
    <main className="c9">
      <header className="hero">
        <p className="kicker">Cloud9 × JetBrains · Sky&apos;s The Limit · Category 2 (LoL)</p>
        <h1>Verifi Draft Memory</h1>
        <p className="sub">Scout, Draft and Audit agents. One governed memory. Every ban explained.</p>
        <p className="lede">
          A <b>Modular Draft Organizer (Fearless-ready)</b> for League of Legends coaches: Scout publishes opponent
          tendencies, Draft scores bans/picks from that cited memory, and Audit blocks illegal Fearless repeats and
          flags comp holes — no spreadsheet chaos, and every recommendation answers <i>why?</i>
        </p>
        <div className="banner fallback" role="status">
          <b>Honest data status:</b> {r.scouting.note} Sample n={r.scouting.sampleGames} games.
        </div>
      </header>

      <section className="card" aria-label="Draft scenario">
        <h2>1 · Pick a series scenario</h2>
        <div className="chips">
          {DRAFT_SCENARIOS.map((s) => (
            <button key={s.id} className="chip" aria-pressed={scenario.id === s.id}
              onClick={() => { setScenario(s); setAttemptPick(""); }}>{s.label}</button>
          ))}
        </div>
        <label>Try locking a champion for Blue (Audit checks legality)
          <select value={attemptPick} onChange={(e) => setAttemptPick(e.target.value)}>
            <option value="">— scenario default —</option>
            {CHAMPIONS.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.roles.join("/")}</option>)}
          </select>
        </label>
        {r.attempt && (
          <p className="attempt" style={{ borderColor: r.attempt.legal ? riskColor.CLEAR : riskColor.BLOCKED }}>
            <b>{r.attempt.legal ? "✓ Legal:" : "⛔ Blocked:"} {r.attempt.name}</b> — {r.attempt.reason}
          </p>
        )}
      </section>

      <section className="kpis" aria-label="Draft state">
        <div className="kpi"><span>Game</span><b>{r.game} / 5</b><small>{r.fearlessLocked.length} Fearless-locked</small></div>
        <div className="kpi"><span>Pool left</span><b>{r.availableCount} / {r.poolSize}</b><small>tracked champions available</small></div>
        <div className="kpi"><span>Blue draft estimate</span><b>{r.winrateEstimate}%</b><small>{r.winrateNote}</small></div>
        <div className="kpi risk" style={{ borderColor: riskColor[r.risk] }}>
          <span>Audit verdict</span><b style={{ color: riskColor[r.risk] }}>{r.risk}</b>
          <small>{r.flags.length ? `${r.flags.length} flag(s) below` : "No rule breached"}</small>
        </div>
      </section>

      <section className="card" aria-label="Draft board">
        <h2>2 · The board</h2>
        <div className="board">
          <div><h3 className="blue">Blue picks</h3><p>{r.bluePicks.join(" · ") || "—"}</p><p className="hint">Open roles: {r.openRoles.join(", ") || "none"}</p></div>
          <div><h3 className="red">Red picks</h3><p>{r.redPicks.join(" · ") || "—"}</p><p className="hint">Bans: {r.bans.join(" · ") || "—"}</p></div>
        </div>
        {r.fearlessLocked.length > 0 && <p className="hint"><b>Fearless-locked (picked earlier, unavailable to both teams):</b> {r.fearlessLocked.join(" · ")}</p>}
        {r.flags.map((f, i) => (
          <p key={i} className="flag"><b style={{ color: f.level === "high" ? riskColor.BLOCKED : f.level === "medium" ? riskColor.REVIEW : "#65a30d" }}>
            {f.level.toUpperCase()}</b> · {f.text} <code>{f.rule}</code></p>
        ))}
      </section>

      <section className="card" aria-label="Recommendations">
        <h2>3 · What Draft recommends — and the maths</h2>
        <h3>Ban priority (deny opponent comfort)</h3>
        {r.banRecs.map((x) => (
          <div key={x.id} className="rec"><div className="rec-head"><b>{x.name}</b><span>{x.roles.join("/")} · score {x.score}</span></div>
            <div className="bar"><i style={{ width: `${Math.min(100, x.score)}%` }} /></div><p className="hint">{x.why}</p></div>
        ))}
        <h3>Pick priority for Blue (power + role + comp need)</h3>
        {r.pickRecs.map((x) => (
          <div key={x.id} className="rec"><div className="rec-head"><b>{x.name}</b><span>{x.roles.join("/")} · score {x.score}</span></div>
            <div className="bar pick"><i style={{ width: `${Math.min(100, x.score)}%` }} /></div><p className="hint">{x.why}</p></div>
        ))}
        <p className="hint"><b>Macro context from Scout:</b> {r.scouting.macro.join(" ")}</p>
      </section>

      <section className="card" aria-label="Decision trace">
        <h2>4 · Why did each agent do that?</h2>
        {r.trace.map((t, i) => (
          <article key={i} className="step">
            <h3><span className="agent">{t.agent}</span> {t.action}</h3>
            <p>{t.why}</p>
            <p className="evidence">Evidence from shared memory: {t.evidence.map((e) => <code key={e}>{e}</code>)}</p>
            <p className="rejected">Rejected: {t.rejected.join(" · ")}</p>
          </article>
        ))}
      </section>

      <section className="card" aria-label="Shared memory and governance">
        <h2>5 · Shared governed memory</h2>
        <ol className="memory">
          {r.memory.map((m) => (
            <li key={m.id}><code>{m.id}</code> <b>{m.agent}</b> <span className="tag">{m.kind}</span><br />{m.text}</li>
          ))}
        </ol>
        <div className="gov">
          {r.governance.map((g) => (
            <div key={g.agent}><h3>{g.agent}</h3>
              <p><b>Reads:</b> {g.reads.join(", ")}</p><p><b>Writes:</b> {g.writes.join(", ")}</p>
              <p className="cannot"><b>Cannot:</b> {g.cannot.join(", ")}</p></div>
          ))}
        </div>
      </section>

      <footer>
        <p>Built by Naajih Siraj, Kaduna, Nigeria, for Cloud9 × JetBrains: Sky&apos;s The Limit (Category 2).
        Same governed-memory engine as <a href="/">Verifi Memory for SMEs</a>. Champion names used nominatively for
        draft planning; no Riot artwork or assets; not affiliated with Riot Games or Cloud9. Synthetic scouting sample.</p>
      </footer>
    </main>
  );
}
