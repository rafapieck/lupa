import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { keywordSignals } from "./keywords";
import { scoreSignals, type Verdict } from "./score";
import { HARDENING_LEGIT, HARDENING_SCAMS, type HardeningOffer } from "./fixtures/hardening";
import { POST } from "@/app/api/check/route";

// Week 16 hardening set (DATOS DE EJEMPLO), run through the no-AI path:
// keywordSignals() + scoreSignals(), exactly what /api/check uses when
// Gemini is not there (simulated: true).
// F0 reported the false greens; F2 asserts the §14a pass criteria.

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

describe("Week 16 hardening set, keyword path", () => {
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

  it("F2: 0/20 scams green on the keyword path", () => {
    const green = run(HARDENING_SCAMS).filter((r) => r.verdict === "green");
    expect(green.map((r) => r.id)).toEqual([]);
  });

  it("F2: 0/10 legitimate offers red on the keyword path", () => {
    const red = run(HARDENING_LEGIT).filter((r) => r.verdict === "red");
    expect(red.map((r) => r.id)).toEqual([]);
  });

  it("F2: same verdict and score on two runs", () => {
    const all = [...HARDENING_SCAMS, ...HARDENING_LEGIT];
    expect(run(all)).toEqual(run(all));
  });
});

describe("Week 16 hardening set, full /api/check with no GEMINI_API_KEY", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("F2: 0/30 green (simulated, so the cap applies)", async () => {
    const out: { id: string; verdict: Verdict; simulated: boolean }[] = [];
    for (const o of [...HARDENING_SCAMS, ...HARDENING_LEGIT]) {
      const res = await POST(
        new Request("http://localhost/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: o.text }),
        }),
      );
      const json = await res.json();
      out.push({ id: o.id, verdict: json.verdict, simulated: json.simulated });
    }
    expect(out).toHaveLength(30);
    expect(out.every((r) => r.simulated)).toBe(true);
    expect(out.filter((r) => r.verdict === "green").map((r) => r.id)).toEqual([]);
    // Legitimate offers are capped to yellow, never red.
    expect(out.filter((r) => r.id.startsWith("H-L") && r.verdict === "red")).toEqual([]);
  });
});
