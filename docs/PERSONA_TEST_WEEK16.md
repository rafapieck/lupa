# Persona test · Week 16 · Karla (SIMULATION)

Full walkthrough and findings table: `docs/evidence/PERSONA_RafaelPieck.pdf` (pages 1–5). Run by Rafael, 2026-11-29, in a fresh chat.


**SIMULATION.** Synthetic persona test, not real users. Full original conversation: https://claude.ai/share/89c3dcb5-2021-4c06-94ef-38fc3a07ebaf

## Worst confusion
The result screen showed **"Precaución — no encontramos señales conocidas"** for the hotel offer (H-S01), which asks for a 600-peso "aportación" up front. Karla leaned toward paying.

## Does it reproduce?
- **Code check (2026-11-29, 18:10):** the keyword fallback in the deployed commit (`f096c63`, F2, production deploy 15:34 local) flags this exact text as **asks_for_payment** and **chat_only_contact**. On this code, H-S01 should no longer show "no encontramos señales".
- **Live retest on the phone:** **not done yet.** The screenshots given to the persona may be from before F2 was deployed. Until the live retest is done, this stays an **open, unverified finding**. It is not recorded as fixed, and no bug is claimed.
- **Next step:** paste H-S01 on lupaempleo.xyz in a fresh private window. If the result still says "no encontramos señales", that is the most consequential reproducible failure and it is fixed before anything else on the list.

## Other findings and decisions
| Finding | Decision |
|---|---|
| Top nav overlaps the phone status bar (Home, About) | Same issue seen in Check 1. Logged as Medium; single-row mobile header queued in DECISIONS.md |
| "Precios" in the nav reads as "Lupa will charge me" | Agreed (also seen with Jorge in Week 15). Queued: hide from the seeker nav, add "Gratis, sin registro" |
| "Antes de una entrevista en persona" leaves a loophole | Agreed. Queued copy change: "Un trabajo real nunca te cobra, ni 'reembolsable'." |
| "Revisiones esta semana: 7" on /about hurts trust | Agreed. Queued: hide the counter until it is meaningful |
| "Precaución" is neither yes nor no; circle pushes the reason below the fold | Logged. Depends on the live retest above |
| Main task (paste, button, no sign-up) is clear | No change |

No new features were built from this test (Week 16 rule).
