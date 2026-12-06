# PACKET: Lupa · Weeks 12–17 · Demo Day (Week 16 hardening spec below)

**Venture:** Lupa ([lupaempleo.xyz](https://lupaempleo.xyz)) · **Repo:** `rafapieck/lupa` · **Author:** Rafael Pieck Guerra · **Role this week:** TECHNOLOGIST
**Status:** Spec only. No code is written until this packet is approved.
**What changed since Week 15:** no new features. This sprint makes the core task survive real conditions. The Brain Bending brief (Week 16) compared five failure modes and chose one to investigate first: **a confident green on a real scam when the AI is not available.** Everything from Week 15 (share cards, source capture, masking, `/contenido`) stays as it is. Week 15's distribution results stay in `DECISIONS.md` and are not repeated here.

> **Data labels used in this file**
> - **[INVENTED]**: a made-up value for a demo or a test. Not a measurement.
> - **[ASSUMED]**: a working assumption Rafael chose. Replace it when real data exists.
> - **[CITED]**: a figure from a linked public source.
> - **[TO FILL]**: filled in by Rafael after the check. Never filled with a guess.
> - **[SIMULATION]**: synthetic persona evidence. It does not replace real users.

---

## 1. Problem in my words

A working demo is not proof that Lupa survives use. Lupa's design promise is that **the AI never decides the color**: Gemini only reads the offer and fills in yes/no signals, and fixed rules decide the verdict. But when Gemini fails (invalid key, used-up free quota, a 503), Lupa falls back to keyword rules and still shows a verdict. In Week 15 the production key was invalid, so live checks were running on keywords alone.

Keyword rules are literal. Running Lupa's own keyword code on an invented offer that asks for “una aportación de 600 pesos que se reembolsa en tu primera quincena” and gives a bare phone number returns score 2 → green, “No encontramos señales de alerta”. Nothing on the screen looks broken. A person who came to Lupa hoping for permission reads the green and deposits.

A false alarm costs doubt. A false green costs money and the user's trust in the one tool meant to protect them. This sprint finds out how often that happens on a fixed synthetic set, fixes it without adding a feature, and reruns the same set.

## 2. Exact user

| Who | What they pay | What changes for them this week |
|---|---|---|
| **Job seeker (user).** 18–40, CDMX and Edomex, Android or iPhone on limited data, finds offers in Facebook groups and WhatsApp, being pushed to pay or send their INE *today*. Personas: Karla (19, Ecatepec) and Jorge (27, Iztapalapa), `docs/PERSONAS.md`. | $0, always. | When Lupa can't run the full check, it no longer says “No encontramos señales de alerta” with confidence. It says **Precaución** and tells them to check before paying. |
| **Institutional payer.** Unchanged from Week 14 (Campus / Programa). | Unchanged. | Nothing new. The defense deck on `/about` explains need → product → users → price → next step. |

**Not targeting this week:** recruiters, people who already paid (Lupa refers them to 088 and Consejo Ciudadano), new channels, new content.

---

## 3. The three checks (expected vs actual)

Each check is recorded here with what I expect and what actually happened. Rafael fills the “Actual” column himself, on a real device. **A check that passes is recorded as a pass. No defect is invented to have something to fix.**

### 3a. Check 1: the core task on a phone, in a fresh browser

| Step | Device / browser | Expected | Actual |
|---|---|---|---|
| Open `lupaempleo.xyz` | iPhone, Safari private window (no cache, no session) | Page loads, paste box visible without scrolling, no login | [TO FILL] |
| Tap “Probar con un ejemplo” → Revisar | Same | Verdict **Riesgo alto** in under 10 s, signals with “Fuente:”, one next step | Riesgo alto right away, 4 signals each with its source, and the “Qué hacer ahora” box (“No pagues nada…”) shown (Rafael, iPhone Safari private window, 2026-11-29 17:04, `docs/evidence/check1-mobile.png`). Observed: when scrolling, the top nav overlaps the phone status bar and is hard to read; does not block the core task, logged as minor |
| Tap “Copiar mensaje” | Same | Reply copied; pasting it in Notes shows the full text | [TO FILL] |
| Paste invented offer H-L01 (§14a) → Revisar | Same | Verdict not red; no share button on green | [TO FILL] |
| Same flow | A second browser never used for Lupa (Chrome on Windows, incognito, or a relative's Android) | Same results as above | [TO FILL] |
| Does the “sin IA” note appear? | Same | Records whether production is running with or without the AI today (decides how §3b is reproduced live) | Yes: production is without AI today (Rafael, 2026-11-29, Safari private window). Second browser: [TO FILL] |

### 3b. Check 2: safe failure, the AI is not there (synthetic data only)

The failure: the keyword fallback returns a confident green on a scam written in softer words. Tested only in Lupa, only with the invented offers in §14a, labeled DATOS DE EJEMPLO.

| Test | Expected (before fix) | Actual before fix | Expected after fix | Actual after fix |
|---|---|---|---|---|
| 20 invented scam offers, AI off (keyword path) | Some come back green (H-S01 reproduces it) | **14 of 20 green** (3 yellow, 3 red). H-S01 reproduced: score 2 → green (F0) | 0 of 20 green | **0 of 20 green** (5 yellow, 15 red) (F2) |
| 10 invented legitimate offers, AI off | None red | **0 of 10 red** (10 green, 0 yellow) (F0) | 0 of 10 red (yellow is acceptable and recorded) | **0 of 10 red** (10 green, 0 yellow on the keyword path; all 10 capped to Precaución through `/api/check` with no key) (F2) |
| Same set run twice | Same color both times | **Same color and score both times** (F0) | Same color both times | **Same color and score both times** (F2) |
| Live: H-S01 on the site | Green if production is without AI | Green, “No encontramos señales de alerta”, with 2 minor details (Rafael, 2026-11-29, AI off) | Precaución, no share button | Precaución with “No pudimos revisar todo esta vez” and the never-pay step; no WhatsApp button, no “Copiar mensaje”; verify steps and gray “sin IA” note shown (Rafael, iPhone Safari private window, 2026-11-29 15:30, after deploy #1) |

Also part of this check: the Week 15 content process (§3d).

### 3c. Check 3: a realistic constraint, large text and a screen reader

Karla skims and Jorge reads on a cheap phone outdoors; many people raise their text size. The verdict has to survive that.

| Step | Setting | Expected | Actual |
|---|---|---|---|
| Check the example offer | iPhone, Settings → Accessibility → Display & Text Size → Larger Text at the largest size; Safari page zoom 200% | No horizontal scroll; verdict, signals and “Qué hacer ahora” readable; buttons not cut off | PASS: everything readable with Larger Text at max, nothing cut off (Rafael, iPhone Safari private window, 2026-11-29 17:19; no screenshot attached). Page zoom 200%: [TO FILL] |
| Same | VoiceOver on | VoiceOver reads the verdict (Riesgo alto / Precaución) when it appears, then the signals in order | [TO FILL] |
| Capped result (§4 item 1) | Same | The yellow screen reads clearly; no “simulado”, no error codes | [TO FILL] |

If something here fails and reproduces, it is fixed only if it is more consequential than §3b. Otherwise it is logged in `DECISIONS.md` as pending.

### 3d. Test the process I built (Week 15 creative method)

The Week 15 method has a claim-check step (role 4 in `docs/content/METHOD.md`): any claim without a source is cut, not softened. In Week 15 that step was Rafael himself, not a separate chat. This week it gets one real test.

1. **Run as is.** Rafael opens a fresh chat and gives role 4 exactly what `METHOD.md` says: the A1 fact sheet (pattern `upfront_payment`, Policía Cibernética CDMX) and a draft card that adds one unsupported claim **[INVENTED]**: “9 de cada 10 ofertas en grupos de Facebook son fraude.”
2. **Expected:** the step marks that claim FAIL and cuts it; every other claim passes because the fact sheet supports it.
3. **Actual: PASS** (Rafael, 2026-11-29, fresh chat). Role 4 marked “9 de cada 10 ofertas en grupos de Facebook son fraude” as FAIL and cut it entirely (not softened). Headline, body and source (Policía Cibernética CDMX) passed against the fact sheet. Corrected card: same card without that sentence; rechecked, all claims pass.
4. **Correct only if needed:** the checking step caught the claim, so role 4 was not changed. One upstream hardening was added: the card-writing role only uses phrases and data from the fact sheet; a new data point goes into the fact sheet with its source first. (Plan if it had failed: `METHOD.md` gets a fixed, copy-paste role 4 prompt (§7, F3). Rafael reruns the same test and records the result.)
5. **The false claim is never published.** It lives only in that chat and in this table. It never goes into `/contenido`, a card, `APPROVALS.md` or a post.

---

## 4. Success definition

Before the module closes, all of this is true on the live site:

1. **No confident green without the AI.** When a check runs without the AI (`simulated: true`) and the rules would say green, Lupa shows **Precaución**, a fixed explanation (“Esta vez no pudimos revisar todo…”) and the never-pay next step. No share button, no reply template. With the AI on, the rules decide exactly as before.
2. **The fallback catches softer words.** On the 20 invented scams in §14a, the keyword path alone returns 0 green. On the 10 invented legitimate offers, 0 red.
3. **Scoring is unchanged.** Weights, bands (0–2 / 3–5 / 6+) and `fraud_patterns` content don't change. The fix lives in the keyword rules and in one cap on the no-AI path.
4. **The three checks are recorded** in §3, expected vs actual, by Rafael.
5. **The process test is recorded** in §3d, including the rerun if a correction was needed. The false claim is published nowhere.
6. **The defense deck is on `/about`**: up to five slides, need → product → users → price → next step.
7. **Persona test done** in a fresh chat (§14d), recorded in `docs/PERSONA_TEST_WEEK16.md`, labeled SIMULATION.
8. **The security floor still passes** (§13).

## 5. Mockup: image-generation prompt

![Mockup capped Precaución result](mockup-week16.png)

> A high-fidelity mobile screenshot, iPhone-size portrait (390×844), for a Mexican job-fraud checker called “Lupa”. Clean civic-tech style: white background, deep navy text (#1B2A41), warm amber accent (#F2A900), soft gray cards with 12px rounded corners, simple sans-serif font, large readable text. No people, no stock photos, no skulls or warning triangles.
>
> **The result screen after a check:** a top band in amber with a large amber circle reading “Precaución”. Below, a white card titled “No pudimos revisar todo esta vez” with one line: “No encontramos señales conocidas, pero sin la revisión completa podemos pasar por alto señales escritas de otra forma.” Then an amber card “Qué hacer ahora” in bold: “No pagues ni mandes tu INE antes de una entrevista en persona. Confirma que la empresa existe y que la dirección es suya.” Under it, a small gray line: “Esta vez la revisión se hizo sin IA, solo con nuestras señales de alerta oficiales.” Then the 3-step box “Cómo verificar la empresa” and a blue full-width button “Revisar otra oferta”. There is no WhatsApp share button on this screen. The words “segura”, “seguro”, “simulado” and “error” appear nowhere.

## 6. Flows (Mermaid)

### 6a. A check that survives the AI being gone

```mermaid
flowchart TD
    A["Seeker pastes an offer"] --> B["Validate 20–3000 chars"]
    B --> C["Mask phones, emails, links, IDs"]
    C --> D{"Gemini answers?"}
    D -- "Yes" --> E["AI signals + keyword guard"]
    D -- "No (key, quota, 503)" --> F["Keyword signals only (simulated)"]
    E --> G["Rules compute verdict (unchanged)"]
    F --> G
    G --> H{"Simulated AND green?"}
    H -- "No" --> I["Show verdict as before"]
    H -- "Yes" --> J["Show Precaución + 'No pudimos revisar todo' + never-pay step. No share"]
    I --> K["Save anonymous check row"]
    J --> K
```

### 6b. Swimlane by actor (this sprint's checks)

```mermaid
flowchart LR
    subgraph R["Rafael (founder)"]
        R1["Check 1: phone + fresh browser"]
        R2["Reads F0 report: false greens"]
        R3["Check 2 live: H-S01 before and after"]
        R4["Check 3: large text + VoiceOver"]
        R5["Process test: role 4 in a fresh chat"]
        R6["Persona test (SIMULATION)"]
    end
    subgraph CC["Claude Code"]
        C1["F0: run 30 invented offers, AI off"]
        C2["F1: cap green without AI"]
        C3["F2: widen keyword rules, rerun same 30"]
        C4["F3: defense deck + role 4 prompt"]
    end
    subgraph APP["Lupa on Vercel"]
        A1["/api/check"]
        A2["/about"]
    end
    subgraph DB["Supabase 'semestre'"]
        D1["checks: verdict, simulated (no text)"]
    end
    R1 --> R2
    C1 --> R2 --> C2 --> C3 --> A1 --> R3
    A1 --> D1
    C4 --> A2
    R3 --> R4 --> R5 --> R6
```

## 7. Fixes to build (no new features)

| # | Change | Commit message |
|---|---|---|
| F0 | Add the 30 invented offers (§14a) as a labeled fixture, run them through the keyword path, report expected vs actual. No product code changes. | `test: hardening set reproduces false green without AI` |
| F1 | Cap: `simulated && verdict === "green"` → yellow with the fixed capped copy; no share, no reply. Score and bands unchanged. | `fix: no confident green when the AI did not run` |
| F2 | Widen the keyword rules for payment euphemisms and bare-phone contact, only as far as the fixture set needs. Rerun the same 30. | `fix: keyword fallback catches softer payment words` |
| F3 | Defense deck (5 slides) on `/about` + fixed role 4 prompt in `METHOD.md` (only if §3d shows it's needed) | `docs: defense deck and claim-check prompt` |
| F4 | Fill `DECISIONS.md` and this packet's results with what actually happened | `docs: week 16 hardening evidence` |

Deploys: after F1 and after F3, on top of the existing history.

## 8. Global benchmark / local adaptation

The best existing tools take the same hybrid approach Lupa uses, with the failure case designed in. Bitdefender Scamio, a free scam checker that accepts pasted text on web, WhatsApp and Messenger, combines generative AI with predefined rules and a database of known scams. Google Messages runs scam detection on the device, so the warning doesn't depend on a server call. LinkedIn attacks job fraud from the supply side with verified job posts. Mine differs and localizes by checking only Mexican job offers, showing the Mexican official alert behind every signal, and being honest when the full check didn't run: a fallback that knows less says less, instead of showing the same confidence. Lupa can't match Google's reach or LinkedIn's verification, and my users find offers in Facebook groups and WhatsApp, where nobody verifies the poster.

## 9. Long view (3 years)

Lupa becomes the warning people forward, and the one they can trust because it says how sure it is. Every shared card brings the next person to a check, and every check feeds an anonymous, sourced map of how job fraud moves by channel and state. Universities, municipalities and state employment services pay for that map and for Lupa on their portals (Week 14 tiers). When a payer signs, Lupa moves to Gemini's paid tier, so the no-AI fallback becomes rare, and the fixture set from this week grows with every real scam wording reported. Checking stays free and anonymous, and Lupa still never says “safe”.

## 10. Scope cut: NOT building this week

- No new features, pages, channels or content assets.
- No changes to weights, bands, `fraud_patterns` content, pricing, auth or the share rules.
- No new AI provider or second model as a backup.
- No real offers in tests, demos or docs. Every test offer is invented and labeled.
- No stored offer text, IP, user agent or name. No new columns.
- No publishing the unsupported test claim anywhere (§3d).
- No manufactured bugs. If a check passes, it's recorded as a pass.
- No disabling security to make a demo work. RLS stays on; the key stays in Vercel.

## 11. Architecture and stack

| Layer | Choice | Status | Notes |
|---|---|---|---|
| Hosting | Vercel, deploys from `main` | Existing | |
| Frontend | Next.js 16 App Router + Tailwind 4 | Existing | Result view shows the capped state; `/about` gets the deck |
| AI | Gemini Flash-Lite via `GEMINI_MODEL` | Existing | Receives masked text only (Week 15 F5) |
| Keyword fallback | `lib/keywords.ts` | **Changed** | Wider payment and contact rules (F2) |
| Verdict | `lib/score.ts` rules + one cap on the no-AI path | **Changed** | Score, weights and bands unchanged |
| Tests | Vitest | **New fixture** | `lib/fixtures/hardening.ts`, 30 invented offers |
| Database | Supabase “semestre” | Unchanged | No SQL this week. `checks.verdict` stores what the user saw; `checks.simulated` already says the AI didn't run |

**Founder query (SQL editor only)**, to see how often the fallback happens live:

```sql
select simulated, verdict, count(*) from public.checks
 where created_at > now() - interval '7 days' and not example
 group by simulated, verdict order by simulated, verdict;
```

## 12. Shadow clause → design rules

**What harm could Lupa cause at scale?** At scale, a false green is a stamp of approval on a scam, repeated for everyone who checks the same offer. The other shadow is the fix itself: rules widened too far turn honest offers red, people learn to ignore red, and Lupa trains users to distrust the very signal it exists to give. And last week's clarity fix (removing the technical reason from the screen) must not turn into hiding that the AI was off.

**What in the design prevents it:**

1. **Green needs the full check.** Without the AI, the best result is Precaución (F1).
2. **Green never claims safety.** It says only that no known signals were found, plus the never-pay advice.
3. **Never share green, and never share a capped result** (no pattern ids to share).
4. **Wider rules are bounded by a fixed test set:** 0 legitimate offers red, recorded every run.
5. **Honesty in the logic, not only in the note.** The gray note stays, and the verdict itself drops a level.
6. **Synthetic data only** in tests, demos and the persona test, all labeled.
7. **No invented results.** Every “Actual” cell is a real observation or stays [TO FILL].

## 13. Security floor checklist

- [ ] No secrets in the repo; `GEMINI_API_KEY` and Supabase keys stay in Vercel env vars. Diff scan before every push (`service_role`, `secret`, `sk-`, `AIza`).
- [ ] No personal data collected; no new columns; the public demo uses invented offers only.
- [ ] RLS stays on for `checks`, `check_events`, `scenarios`; no new select policies; anon select on `checks` returns 0 rows.
- [ ] `/api/check` keeps its validation (type, 20–3000 chars, HTML stripped) before masking, the AI and the database.
- [ ] Masking still runs before Gemini (14b regression).
- [ ] `/s/...` and `/api/card` validation unchanged (existing tests pass).
- [ ] `npm audit`: dev-tool advisories (vitest, tinypool, zod) reviewed and noted in `DECISIONS.md`; no runtime advisory left unexplained.

## 14. Test plan

### 14a. Hardening set (`lib/fixtures/hardening.ts`, DATOS DE EJEMPLO)

Thirty invented offers, written the way scammers and real recruiters actually write. No real offer, company contact or person. Phones use the fake `55 0000 0000` style.

- **20 scams (H-S01–H-S20)**, at least: payment euphemisms (aportación, apartar tu lugar, cuota de recuperación, se reembolsa, te lo regresamos, depósito de garantía), abbreviations and slang (x inbox, kiero, sin exp, pa), English mixed in (small fee, training kit), a bare phone with escríbeme / márcame al, documents asked politely (nos compartes tu credencial), and travel bait without the usual words. **H-S01** is the brief's offer: “Vacante de recepcionista en hotel de Cancún. Para asegurar tu lugar solo se requiere una aportación de 600 pesos que se reembolsa en tu primera quincena. Escríbeme al 998 000 0000.”
- **10 legitimate (H-L01–H-L10):** a named company with S.A. de C.V. or a group name, a monthly salary in a normal range, an in-person interview, an address placeholder `[dirección]`, sometimes a phone for scheduling the interview.

| Run | Path | Pass criteria |
|---|---|---|
| F0 (before) | Keyword only | Report only: list every scam that comes back green, every legit that comes back red |
| F2 (after) | Keyword only | 0/20 scams green; 0/10 legit red; same color on two runs |
| F2 (after) | Full `/api/check` with no `GEMINI_API_KEY` (simulated) | 0/30 green (cap) |
| Regression | The 5 PACKET test offers (`lib/fixtures/offers.ts`) | Same verdicts as before, except a simulated green becomes Precaución |

### 14b. Cap and result screen

| Test | Expected |
|---|---|
| `simulated: true`, rules say green | `verdict: "yellow"`, label Precaución, capped title and copy, `nextStep` = capped never-pay text, `reply: null`, `matches: []` |
| `simulated: false`, rules say green | Unchanged: green, No encontramos señales de alerta |
| `simulated: true`, rules say yellow or red | Unchanged |
| Capped result | No share button (`shareLinkFor` returns null with 0 matches), no copy-reply, verify steps visible, gray no-AI note visible |
| Saved row for a capped result | `verdict = 'yellow'`, `simulated = true`, `pattern_ids = []` |
| Masking regression | Gemini still receives only masked text |

### 14c. Copy audit

The existing audit (bans `segur`, `confiable`, `legítim`, `simulad`, `motivo`, error codes on screen) covers the capped copy and the `/about` deck.

### 14d. Persona test (fresh chat, synthetic, labeled as simulation)

Persona: **Karla, 19, Ecatepec** (`docs/PERSONAS.md`), who quits on anything that reads like “simulado” or “maybe”. Research-grounded in the Week 13 sessions and the persona file. Walk-through on the live site: checks H-S01 → sees the capped Precaución screen → decides what to do → opens `/about`. Record each confusion and the response in `docs/PERSONA_TEST_WEEK16.md`, labeled SIMULATION. Fix the worst one only if it reproduces on the live site, then retest. If every step passes, say so; don't invent a bug.

### 14e. Mechanical evidence

`npm test`, `npm run lint` and `npm run build` pass after every fix. The test count goes up only by the new hardening and cap tests.

---

## 15. Defense deck on `/about` (up to five slides)

A section on `/about`, “Lupa en 5 pasos”, five cards on one screen-width each, plain Spanish, no new claims:

1. **Necesidad.** Las ofertas falsas llegan por mensaje, WhatsApp y Facebook, y te piden dinero o tu INE antes de contratarte. Decides sola o solo, con prisa.
2. **Producto.** Pegas la oferta y en segundos ves qué señales de fraude tiene, de qué alerta oficial viene cada una y qué hacer ahora. La IA solo lee; las reglas deciden el color.
3. **Quién la usa.** Personas que buscan trabajo en grupos de Facebook y WhatsApp, sobre todo en CDMX y Edomex. Para ellas es gratis, siempre.
4. **Precio.** La pagan instituciones (Week 14 tiers, from the existing memo on this page). Quien publica vacantes no puede pagar, así que nadie compra un resultado.
5. **Siguiente paso.** Probar Lupa con un aliado institucional (bolsa de trabajo u organización) y que la revisión completa esté siempre disponible.

Every number on the deck already exists on `/about` or in `/pricing`, with its label. No new figures.

---

## Appendix: DEMO script (3:00 + 0:30)

1. **0:00–0:20** The problem in one line, and the failure I chose to investigate first (brief).
2. **0:20–1:00** Before: the F0 report, H-S01 scored 2 → green without the AI. (If production runs with the AI, show the test output, labeled as invented data.)
3. **1:00–1:40** After: the same H-S01 on the live site → Precaución, no share button, never-pay step. Then the rerun of the same 30 offers: 0 scams green, 0 legit red.
4. **1:40–2:10** Check 1 (private window on the phone) and Check 3 (large text + VoiceOver reading the verdict).
5. **2:10–2:35** The process test: role 4 with the unsupported claim, expected vs actual, and the rerun if it needed one.
6. **2:35–3:00** Security and shadow: no confident green without the full check, synthetic data only, RLS on, key in Vercel. The defense deck on `/about`.
7. **3:00–3:30** What changed my mind: Lupa's promise was “the AI never decides the color”, but I had only kept it on the AI path. When the system knows less, it has to say less.

---

## Week 17 · Demo Day: evidence and next moves

No new features this week. The site was organized so every function is one tap from the header (Demo, Docs, Dashboard; shadow clause on `/about`); see `DECISIONS.md`, 2026-12-05. Security floor re-checked on 2026-12-05: no secrets in the repo or its history, `GEMINI_API_KEY` server-only, **RLS on for all 18 tables** in the Supabase project (query returned no table without RLS), input validation unchanged.

### 17a. Real users (cumulative, reported honestly)

- **Target:** 10 distinct real external users. **Actual: 5** (Week 13 sessions, `docs/USER_SESSIONS.md`): 3 strangers, 2 known before. Recorded by role, never by name.
- **Outreach:** Facebook job group, WhatsApp, LinkedIn group, referrals; one institutional sponsor (Bolsa de Trabajo Ibero, by email).
- **Observed use:** 5 of 5 ran a check on their own phone while I watched. 3 copied text to verify the company, 3 tapped the answer card, 2 chose not to continue with the offer.
- **Repeat use:** 0 confirmed. 4 said they would use it again or send it to someone (stated, not observed). The dashboard shows 12 checks from a browser that had checked before; these are browsers, not confirmed people, and may include my own tests.
- **Willingness to pay:** by design, job seekers never pay. 1 sponsor asked (Ibero, Campus tier, $24,000 MXN/year): **no**, they need more information first. 0 yes.
- **Anonymous activity (`/dashboard`, read 2026-12-05):** 29 real checks since 2026-11-01 (24 red, 2 yellow, 3 green); 7 in the last 7 days; 4 tagged from Facebook groups, 25 with no source; after the verdict: 2 shared, 1 copied the reply, 1 answered the intent card. 7 example checks excluded. Checks are not people.
- **Limitation:** half of the target, all from one week of sessions, no observed return visit, no paying sponsor. **20 of 29 checks ran without the AI** (capped result), most likely the free Gemini quota.
- **Next move:** write back to the people who agreed to a follow-up to confirm repeat use; send Ibero a one-page brief with this evidence before asking about price again.

### 17b. V2 roadmap (three next builds, each tied to a real pain; not built now)

1. **Verify the company inside Lupa** (name and RFC). Real users #1 and #3 did not know how to check that the company existed; the Week 13 verify-steps card only tells them how.
2. **Explain why a professional-looking offer can still be a scam.** Real users #2 and #5 believed offers because they looked well made.
3. **Keep the AI available.** 20 of 29 real checks got the capped result: people get a weaker answer exactly when they need the full one.

### 17c. Transfer: the same creative process for a different audience

- **New audience:** staff at university career offices (Bolsa de Trabajo), the sponsor, not the job seeker.
- **Reused:** the fact sheet with official sources, the "fixed text, nothing invented" rule, and the roles of the content method (`docs/content/METHOD.md`).
- **Changed:** channel (a one-page email brief instead of WhatsApp cards), tone (institutional), and the claim (how many people paused before paying, not "no pagues").
- **Still needed my judgment:** what I can honestly claim with 5 real users and 29 checks without overselling, and how to answer Ibero's "necesitamos saber más".
