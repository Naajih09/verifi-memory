# Cloud9 × JetBrains submission pack — Verifi Draft Memory (paste-ready for Devpost)

**Event:** Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 (Devpost, cloud9.devpost.com)
**Deadline: 12 Jan 2027, 11:00 Pacific Time = 20:00 WAT.** Judging 27 Jan–3 Feb 2027; winners ~8 Feb 2027.
**Category: 2 (LoL) — Macro Scouting & Draft Management System** (Modular Draft Organizer, Fearless-ready blueprint).
**Prizes:** Best of Category 2 $6,000 + GDC trip/ticket etc.; Runner-up $2,000; Bonus Best AI-Powered Workflow Story $1,000. One category prize + at most one bonus per project.
**Eligibility (official rules, checked 28 Dec 2026):** individuals at/above age of majority where they reside, teams, orgs; excluded: Brazil, Quebec, Russia, Crimea, Cuba, Iran, North Korea + comprehensively sanctioned countries. **Nigeria is not excluded.** Confirm you are 18+ at entry.
**Hard requirements:** built/significantly updated after 17 Nov 2026 **using at least one JetBrains tool** (IDE / JetBrains Air / Junie) — Stage One pass/fail checks category fit + reasonable JetBrains use; public GitHub/GitLab/Bitbucket repo with **open-source LICENSE at root** (done: MIT); working demo link; text description incl. which JetBrains tools and what each did; methodology write-up; **public YouTube demo video < 3 minutes**; keep project free/accessible until judging ends 3 Feb 2027 PT. GRID data optional (not used — synthetic sample, labelled).
**Why not the SME app as-is:** Verifi Memory for shops fits none of Categories 1–3 and would fail Stage One. `/cloud9` reuses its governed-memory engine for draft prep; the SME app stays at `/` for ContextCon.

---

## Devpost fields (paste)

**Project name:** Verifi Draft Memory

**Tagline:** Scout, Draft and Audit agents share one governed memory — every ban explained, every Fearless repeat blocked.

**Category:** Category 2 (LoL): Macro Scouting & Draft Management System

**Description (What it does / Inspiration / How we built it / Challenges / Accomplishments / What we learned / What's next):**

> Pre-match draft prep for League of Legends coaches still lives in spreadsheets: opponent comfort picks in one tab, Fearless locks in another, comp logic in someone's head. By Game 3 of a Fearless series the pool has shrunk by 20 champions and one illegal repeat or one forgotten comfort pick can cost the series.
>
> Verifi Draft Memory is a Modular Draft Organizer built on a governed shared-memory engine. Three agents never talk directly — they read and write one shared memory, and every call records why, the evidence memory IDs, and the alternatives rejected:
> - **Scout** publishes opponent tendencies (comfort pick rates with sample size) and macro context (jungle pathing, roam and objective setups). It cannot touch the board.
> - **Draft** retrieves Scout's cited memory and scores every available champion with a published formula: bans = opponent comfort × 0.7 + patch power × 0.3; picks = patch power + open-role, engage, frontline and damage-profile needs. Fearless-locked, banned and picked champions can never be recommended.
> - **Audit** checks Fearless legality, duplicates, engage/frontline and AD/AP balance. It blocks an illegal repeat pick without changing the board, and flags comp holes. It cannot change picks.
>
> Try the three presets: Game 1 comfort ban (Sejuani, 70% opponent pick rate in the sample), Game 3 Fearless squeeze (20 champions locked, pool visibly shrinking), and Game 5 illegal repeat — Audit blocks re-locking Sejuani and shows the rule. A transparent heuristic draft-strength estimate updates with the board (labelled: not a trained model).
>
> Built with Next.js 15 / React 19, mobile-first, deterministic engine in `lib/draft.mjs`, 9 automated tests. Honest data status: scouting numbers are a clearly labelled synthetic sample (n=20 games) because GRID data is optional for this category; the scouting object has the same shape a GRID export would fill, so real data drops in without changing the agents. Champion names are used nominatively; no Riot artwork/assets; not affiliated with Riot Games or Cloud9.
>
> What's next: GRID import, full 5-game series board with pick/ban phase order, patch-versioned pools, and exporting the why-trace as the coach's post-series review.

**Methodology write-up (separate field):**

> Approach: model draft prep as governed memory, not a chatbot. Scout writes tendencies with sample sizes; Draft may only recommend from champions that survive Fearless/ban/pick exclusion, scoring with formulas shown next to every recommendation so a coach can disagree with the weights, not just the answer; Audit independently re-checks legality and comp structure from the same memory and can block but never edit. This answers the category's coaching questions directly: repeated pick/ban tendencies are Scout's comfort table, and Game 3/4/5 Fearless shifts are the locked-pool board plus Audit's squeeze flag. Deterministic rules were chosen over an LLM for legality — an illegal pick must be blocked every time, with a citable rule.

**Tooling explanation (fill ONLY after real use — see checklist):**

> [FILL TRUTHFULLY, e.g.: "WebStorm (via the hackathon All Products Pack code) was my IDE for the draft engine and UI; I ran the test suite and Next.js build from its integrated terminal and used its inspections to clean up the React components. Junie / JetBrains Air: <what it actually did, or delete>. The committed .idea/.junie folder is the evidence."]

**Built with:** Next.js, React, JavaScript, Vercel, WebStorm [adjust to actual JetBrains tool used], Meko (shared-memory contract from the sibling SME app)

**Try it out links:**
- Live demo: https://verifi-memory.vercel.app/cloud9  *(verify after deploy)*
- Code: https://github.com/Naajih09/verifi-memory
- Bonus AI workflow story: https://github.com/Naajih09/verifi-memory/blob/main/AI_SHOWCASE.md *(only if filled truthfully)*

**Demo video:** <FILL public YouTube URL, < 3:00 — script in docs/CLOUD9-DEMO-SCRIPT.md>

---

## Checklist before submitting (parent/Naajih — browser steps, not done by subagent)

1. **JetBrains evidence (Stage One gate — do first):** find the trial-code email (sent within 5 business days of registering, while supplies last; student licences don't activate AI Ultimate). Install/open **WebStorm** (fits JS/Next.js), activate with the All Products Pack code, open this repo folder, run `npm test` + `npm run build` in its terminal, make at least one real edit/commit from the IDE. Optionally run **Junie or JetBrains Air** on a real small task (e.g. "add a test for X") and review its diff. Let the IDE create `.idea/` (and `.junie/`/`.air/` if used) and **commit those folders** — rules encourage this as evidence. Screenshot the IDE with the project open for the video. Do NOT hand-fabricate these folders or claim tools not used.
2. **Push + deploy:** push repo (public) incl. `LICENSE`, `lib/draft.mjs`, `app/cloud9/`, docs, `AI_SHOWCASE.md`; confirm GitHub About shows MIT licence; deploy to Vercel; open https://verifi-memory.vercel.app/cloud9 on phone; run all 3 presets + one manual illegal pick.
3. **Fill truthfully:** tooling explanation above + `AI_SHOWCASE.md` (bonus $1k) with what JetBrains/Junie/Air actually did; delete any line that isn't true.
4. **Video:** record docs/CLOUD9-DEMO-SCRIPT.md (<3:00, public YouTube, no copyrighted music/trademarks beyond nominative names).
5. **Devpost submit** at cloud9.devpost.com → Enter a Submission: name/tagline/description/methodology/tooling/category 2/repo/demo/video/bonus link. Submit well before **12 Jan 2027 20:00 WAT**; keep demo + repo public and free until 3 Feb 2027 PT.
6. Confirm 18+ eligibility; solo entrant (or add teammates on Devpost if any).
