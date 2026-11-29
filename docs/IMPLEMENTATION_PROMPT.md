# Implementation prompt: Lupa · Week 16 · Hardening

You are my coding agent, working in Claude Code on the web on `rafapieck/lupa`. Build exactly what `docs/PACKET.md` (Week 16) describes. Read the whole packet before writing any code.

**This week is hardening, not building.** No new features, pages or channels. The job is to reproduce one failure, fix it, and rerun the same test. If a check passes, we record the pass. Never create a defect to have something to fix.

**Working rhythm:**
- Do one fix at a time.
- After each fix: run it, run the tests, check every acceptance criterion (✅), update `DECISIONS.md`, make **one commit** with the message shown, and push to `main`.
- Every push to `main` deploys on Vercel.
- Don't start the next fix until the current one passes. If a criterion can't pass, stop and tell me why. Don't work around it.

**About me:** I'm on an iPad. I have no local terminal and I verify everything in Safari.
- When you need me to do something, give me numbered steps I can follow in a browser. Each step names the dashboard, the exact menu path and the exact text to type or paste.
- Never ask me to run a command.
- Never ask me to paste a key or secret into this chat.

---

## Hard rules (security floor + packet §12)

1. **No secrets in the repo, ever.** Keys live in Vercel environment variables or the Supabase dashboard. Before every push, search the diff for `service_role`, `secret`, `sk-`, `AIza` and long base64 strings. Stop if you find anything.
2. **Lupa never says "safe".** No user-facing text may say "segura", "seguro", "confiable" or "legítima". Green reads "No encontramos señales de alerta".
3. **Don't change weights, bands (0–2 / 3–5 / 6+), `fraud_patterns` content, pricing, auth or the share rules.** The fix lives only in `lib/keywords.ts` and in one cap on the no-AI path.
4. **Synthetic data only.** Every test offer is invented, uses fake phones like `55 0000 0000`, and lives in a file marked `DATOS DE EJEMPLO`. No real offer, company contact or person, anywhere.
5. **No new personal data.** No new columns, no SQL this week. Nothing the user pastes is stored or logged.
6. **Mask before the AI** stays as it is (Week 15 F5).
7. **RLS stays on** for `checks`, `check_events` and `scenarios`. No new select policies.
8. **No new npm dependencies.**
9. **UI text is in Spanish (Mexico).** Plain words, big tap targets, reads well at 390px wide and at 200% text size.
10. **No invented results.** Packet "Actual" cells that depend on me stay `[TO FILL]`. Only fill the ones your test runs produce.

## Stack

Keep everything as it is: Next.js 16 App Router, Tailwind 4, Vitest, Vercel, Supabase "semestre", Gemini via `GEMINI_MODEL`.

---

## Fixes, acceptance criteria and commits

### F0: Reproduce first, then STOP and report

1. Read the whole repo, `docs/PACKET.md` and `DECISIONS.md`.
2. Create `lib/fixtures/hardening.ts` with the 30 invented offers described in packet §14a: `HARDENING_SCAMS` (H-S01 to H-S20) and `HARDENING_LEGIT` (H-L01 to H-L10). Header comment: `// DATOS DE EJEMPLO — invented offers for the Week 16 hardening test. Not real offers.` H-S01 is the exact text in §14a. Cover every category listed there.
3. Create `lib/hardening.test.ts` that runs every offer through `keywordSignals()` + `scoreSignals()` (the no-AI path) and prints a table: id, score, verdict, matched signals. In F0 the test only reports; it doesn't assert the pass criteria yet (use `it.todo` or a report-only test so the suite stays green).
4. Report to me:
   - Every scam that comes back green, and why (which rule missed which words).
   - Every legitimate offer that comes back red, and why.
   - Whether the same set gives the same colors on a second run.
   - Where `/api/check` builds the result, where `simulated` is known, and where `shareLinkFor` and the copy-reply decide to show.
5. Write the before table into packet §3b "Actual before fix" (counts only) and into `DECISIONS.md`.
6. Save the Week 16 mockup image I upload as `docs/mockup-week16.png` (it's already embedded in packet §5).

✅ The suite passes. H-S01 is reproduced (or, if it isn't, say so plainly and stop: the plan changes).
**Commit:** `test: hardening set reproduces false green without AI`
**STOP.** Post the report and wait for my "go" before F1.

### F1: No confident green when the AI didn't run

- Add one small pure function (e.g. `capWithoutAI(result, simulated)` in `lib/score.ts`) and call it in `/api/check` after scoring:
  - If `simulated === true` and `verdict === "green"` → return `verdict: "yellow"`, `verdictLabel: "Precaución"`, `matches: []`, `reply: null`, `capped: true`, and `nextStep`:
    "No pagues ni mandes tu INE antes de una entrevista en persona. Confirma que la empresa existe y que la dirección es suya."
  - Otherwise return the result unchanged (`capped: false` or absent). Score is never changed.
- Result screen, when `capped`:
  - Card title "No pudimos revisar todo esta vez", body "No encontramos señales conocidas, pero sin la revisión completa podemos pasar por alto señales escritas de otra forma."
  - No share button (`shareLinkFor` must return `null` with 0 matches), no copy-reply, verify steps visible, the existing gray "sin IA" note visible.
  - VoiceOver: the verdict circle stays inside the existing `aria-live` region, so "Precaución" is announced.
- The saved row stores what the user saw: `verdict = 'yellow'`, `simulated = true`, `pattern_ids = []`. No new column.
- Tests: every row of packet §14b. Extend the copy audit (§14c) to the capped copy.

✅ Tests pass. With the AI on, green is unchanged.
**Commit:** `fix: no confident green when the AI did not run`
**Push (deploy #1).**

### F2: The keyword fallback catches softer words

- Widen the rules in `lib/keywords.ts` only as far as the F0 report shows is needed: payment euphemisms (aportación, apartar tu lugar, cuota de recuperación, se reembolsa / reembolsable, te lo regresamos, depósito de garantía, small fee, training kit…), bare 10-digit phone with escríbeme / márcame / llámame al, polite document requests, travel bait without the current words. Keep each new regex readable, with a comment saying which hardening offer it was added for.
- Turn `lib/hardening.test.ts` into real assertions: 0/20 scams green, 0/10 legit red, same verdict on two runs, and through the full `/api/check` with no `GEMINI_API_KEY`: 0/30 green.
- The 5 PACKET offers in `lib/fixtures/offers.ts` keep their verdicts (a simulated green becoming Precaución is expected and noted).
- If a legitimate offer turns red because of a wider rule, narrow the rule. Don't change weights to hide it.
- Write the after table into packet §3b "Actual after fix" and `DECISIONS.md`.

✅ Tests, lint and build pass.
**Commit:** `fix: keyword fallback catches softer payment words`

### F3: Defense deck on /about + claim-check prompt

- On `/about`, add a section "Lupa en 5 pasos" with the five cards from packet §15 (Necesidad, Producto, Quién la usa, Precio, Siguiente paso), in that order, before the memo. Reuse existing numbers only; no new figures.
- In `docs/content/METHOD.md`, add a "Role 4 prompt (copy-paste)" block, so the claim check can run in a fresh chat:

  > Eres el revisor de evidencia de Lupa. Te doy una ficha de hechos (con ligas) y un borrador de tarjeta. 1) Haz una lista numerada de cada afirmación del borrador. 2) Para cada una escribe PASA si la ficha la respalda con una liga, o FALLA si no. 3) Toda afirmación que FALLA se elimina; no la suavices ni la reescribas con otras palabras. 4) Devuelve el borrador sin las afirmaciones que fallan.

- Add only this block if my §3d result shows the step needed a correction. If the first run passed, add it anyway as the documented prompt and say in `DECISIONS.md` that the process test passed before the change. (Tell me which case applied.)
- Never put the unsupported test claim in any repo file except packet §3d's test row.

✅ Copy audit covers the deck; `/about` reads at 390px and 200% text size.
**Commit:** `docs: defense deck and claim-check prompt`
**Push (deploy #2).**

### F4: Evidence and final checks

- Walk through packet §4, §12 and §13; mark each ✅ or ❌ with a one-line reason in `DECISIONS.md`.
- Review `npm audit`; note dev-only vs runtime advisories in `DECISIONS.md`. Don't upgrade anything unless it's a runtime advisory and I say go.
- Paste the final test summary line into `DECISIONS.md`.
- Give me the founder SQL query from packet §11.
- Leave every `[TO FILL]` that depends on me as it is.

**Commit:** `docs: week 16 hardening evidence`

---

## MANUAL steps for Rafael (iPad, in this order)

### M0. Is the AI on in production? (before F0)

1. Open lupaempleo.xyz in a Safari private window → "Probar con un ejemplo" → Revisar.
2. If the small gray note "Esta vez la revisión se hizo sin IA…" appears, production is without AI. Tell the agent.
3. If it's without AI: Vercel → lupa → Settings → Environment Variables → `GEMINI_API_KEY` (Production) → renew it with a new key from Google AI Studio → Deployments → latest → Redeploy. Do this **after** you record the "before" for H-S01 live (M2).

### M1. Mockup (before F0 finishes)

1. Paste packet §5's prompt into your image generator, save the result, and upload it in this chat so the agent saves it as `docs/mockup-week16.png`.

### M2. Check 1 and Check 2 live (packet §3a, §3b)

1. iPhone, Safari private window: run every row of §3a. Then a second browser never used for Lupa. Write "Actual" in your own words.
2. H-S01 live: paste the exact text from packet §14a. Record the color before F1 ships and again after deploy #1.

### M3. Check 3: large text + VoiceOver (after deploy #1)

1. Settings → Accessibility → Display & Text Size → Larger Text → largest. Safari → aA → 200%.
2. Run the example and H-S01. Then Settings → Accessibility → VoiceOver → on, and repeat. Fill §3c.

### M4. Process test (packet §3d)

1. Open a fresh chat. Paste role 4 from `METHOD.md`, the A1 fact sheet and a draft card that includes "9 de cada 10 ofertas en grupos de Facebook son fraude."
2. Write in §3d whether the claim was cut, kept or softened. If it wasn't cut, tell the agent, wait for F3's prompt, and rerun the same test. Never publish that line.

### M5. Persona test (fresh chat, after deploy #2)

1. Run packet §14d with Karla. Save the full chat link. Bring me the worst confusion; I fix it only if it reproduces live, and retest.

---

## Session Close (end of every session, no exceptions)

1. Update `DECISIONS.md` → "Session log" with: the date; fixes done (F-numbers and commit hashes); decisions and why; what failed or was skipped; which M-steps are done or pending; "Tomorrow's first move:" one concrete action.
2. Commit: `docs: session close YYYY-MM-DD`
3. Push to `main` and confirm the push succeeded.
4. Tell me in 3 lines what shipped, what's next, and whether I owe you a manual step.
