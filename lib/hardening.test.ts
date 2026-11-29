import { describe, expect, it } from "vitest";
import { keywordSignals } from "./keywords";
import { scoreSignals, type Verdict } from "./score";
import { HARDENING_LEGIT, HARDENING_SCAMS, type HardeningOffer } from "./fixtures/hardening";

// Week 16 hardening set (DATOS DE EJEMPLO), run through the no-AI path:
// keywordSignals() + scoreSignals(), exactly what /api/check uses when
// Gemini is not there (simulated: true).
// F0: report only. The pass criteria (§14a) become assertions in F2.

type Row = { id: string; score: number; verdict: Verdict; matched: string };

function run(offers: HardeningOffer[]): Row[] {
  return offers.map((o) => {
    const r = scoreSignals(keywordSignals(o.text));
    return {
      id: o.id,
      score: r.score,
      verdict: r.verdict,
      matched: r.matches.map((m) => `${m.id}(${m.weight})`).join(", ") || "—",
    };
  });
}

function table(title: string, rows: Row[]): string {
  const lines = rows.map((r) => `${r.id.padEnd(7)} ${String(r.score).padStart(5)}  ${r.verdict.padEnd(7)} ${r.matched}`);
  return [`\n${title}`, `id      score  verdict matched signals`, ...lines].join("\n");
}

const count = (rows: Row[], v: Verdict) => rows.filter((r) => r.verdict === v).length;

describe("Week 16 hardening set, keyword path (report only)", () => {
  it("has 20 scams and 10 legitimate offers with unique ids", () => {
    expect(HARDENING_SCAMS).toHaveLength(20);
    expect(HARDENING_LEGIT).toHaveLength(10);
    const ids = [...HARDENING_SCAMS, ...HARDENING_LEGIT].map((o) => o.id);
    expect(new Set(ids).size).toBe(30);
  });

  it("reports score, verdict and matched signals for all 30 offers", () => {
    const scams = run(HARDENING_SCAMS);
    const legit = run(HARDENING_LEGIT);
    const second = [...run(HARDENING_SCAMS), ...run(HARDENING_LEGIT)];
    const stable = [...scams, ...legit].every((r, i) => r.verdict === second[i].verdict && r.score === second[i].score);

    console.log(
      [
        table("SCAMS (H-S01–H-S20)", scams),
        table("LEGIT (H-L01–H-L10)", legit),
        `\nScams green: ${count(scams, "green")}/20 · yellow: ${count(scams, "yellow")} · red: ${count(scams, "red")}`,
        `Legit red: ${count(legit, "red")}/10 · yellow: ${count(legit, "yellow")} · green: ${count(legit, "green")}`,
        `Same verdict and score on a second run: ${stable ? "yes" : "NO"}`,
      ].join("\n"),
    );
  });

  it.todo("F2: 0/20 scams green on the keyword path");
  it.todo("F2: 0/10 legitimate offers red on the keyword path");
  it.todo("F2: same verdict on two runs");
  it.todo("F2: 0/30 green through /api/check with no GEMINI_API_KEY");
});
