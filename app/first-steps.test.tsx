import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { scoreSignals } from "@/lib/score";
import ResultView, { type CheckResult } from "./result-view";
import { FIRST_STEPS_QUESTION, stepsFor } from "./first-steps";

const red: CheckResult = { ...scoreSignals({ asks_for_payment: true, unrealistic_pay: true, immediate_hiring: true }), simulated: false };
const green: CheckResult = { ...scoreSignals({}), simulated: false };

describe("first steps after sharing data (capstone combined test, P1–P3)", () => {
  it("gives nothing until the person marks what they shared", () => {
    expect(stepsFor([])).toEqual({ first: [], later: [] });
  });

  it("gives exactly 3 first steps, bank steps first when money was sent", () => {
    const { first } = stepsFor(["payment", "id"]);
    expect(first).toHaveLength(3);
    expect(first[0]).toContain("banco");
  });

  it("shows the question on red, never on green", () => {
    const html = (r: CheckResult) => renderToStaticMarkup(<ResultView result={r} isExample={false} onReset={() => {}} />);
    expect(html(red)).toContain(FIRST_STEPS_QUESTION);
    expect(html(green)).not.toContain(FIRST_STEPS_QUESTION);
  });
});
