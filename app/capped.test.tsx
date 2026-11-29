import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Week 16 F1 (PACKET §14b, §14c): no confident green when the AI didn't run.

const generateContent = vi.fn();
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

const insert = vi.fn();
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (table: string) =>
      table === "checks"
        ? { insert }
        : { select: () => ({ abortSignal: () => Promise.resolve({ data: null, error: new Error("down") }) }) },
  }),
}));

import { CAPPED_NEXT_STEP, DEFAULT_SAFE_TIP, VERDICT_LABELS, capWithoutAI, scoreSignals } from "@/lib/score";
import { shareLinkFor } from "@/lib/share";
import { OFFER_4 } from "@/lib/fixtures/offers";
import { HARDENING_SCAMS } from "@/lib/fixtures/hardening";
import { POST } from "./api/check/route";
import ResultView, { CAPPED_BODY, CAPPED_TITLE, SIMULATED_NOTE, type CheckResult } from "./result-view";
import { COPY_LABEL, REPLY_TITLE } from "./copy-reply";
import { VERIFY_TITLE } from "./verify-steps";
import { WA_BUTTON } from "@/lib/share";

const H_S01 = HARDENING_SCAMS[0].text;
const FORBIDDEN = /segur[ao]s?|es real|confiable|leg[ií]tim/i;

function post(text: string) {
  return POST(
    new Request("http://localhost/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }),
  );
}

// Green with two minor matches (score 2), like H-S01 on the keyword path.
const green = scoreSignals({ vague_job_description: true, no_company_name: true });

describe("capWithoutAI (§14b)", () => {
  it("simulated + rules say green → Precaución with the capped step, no matches, no reply", () => {
    expect(green.verdict).toBe("green");
    const capped = capWithoutAI(green, true);
    expect(capped).toMatchObject({
      verdict: "yellow",
      verdictLabel: "Precaución",
      matches: [],
      reply: null,
      capped: true,
      nextStep: CAPPED_NEXT_STEP,
    });
    expect(CAPPED_NEXT_STEP).toBe(
      "No pagues ni mandes tu INE antes de una entrevista en persona. Confirma que la empresa existe y que la dirección es suya.",
    );
  });

  it("never changes the score", () => {
    expect(capWithoutAI(green, true).score).toBe(green.score);
    const empty = scoreSignals({});
    expect(capWithoutAI(empty, true).score).toBe(0);
  });

  it("not simulated + green → unchanged", () => {
    const out = capWithoutAI(green, false);
    expect(out).toEqual(green);
    expect(out.verdictLabel).toBe("No encontramos señales de alerta");
    expect(out.nextStep).toBe(DEFAULT_SAFE_TIP);
    expect(out.capped).toBeUndefined();
  });

  it("simulated + yellow or red → unchanged", () => {
    const yellow = scoreSignals({ asks_for_payment: true });
    const red = scoreSignals({ asks_for_payment: true, asks_for_personal_documents: true });
    expect(yellow.verdict).toBe("yellow");
    expect(red.verdict).toBe("red");
    expect(capWithoutAI(yellow, true)).toEqual(yellow);
    expect(capWithoutAI(red, true)).toEqual(red);
  });

  it("a capped result can't be shared (shareLinkFor → null with 0 matches)", () => {
    expect(shareLinkFor(capWithoutAI(green, true))).toBeNull();
  });
});

describe("capped result screen (§14b)", () => {
  const capped: CheckResult = { ...capWithoutAI(green, true), simulated: true, checkId: null };
  const html = renderToStaticMarkup(<ResultView result={capped} isExample={false} onReset={() => {}} />);
  const visible = html.replace(/<[^>]*>/g, " ");

  it("shows Precaución, the capped title and body, and the never-pay step", () => {
    expect(visible).toContain("Precaución");
    expect(visible).toContain(CAPPED_TITLE);
    expect(visible).toContain(CAPPED_BODY);
    expect(visible).toContain(CAPPED_NEXT_STEP);
    expect(CAPPED_TITLE).toBe("No pudimos revisar todo esta vez");
    expect(CAPPED_BODY).toBe(
      "No encontramos señales conocidas, pero sin la revisión completa podemos pasar por alto señales escritas de otra forma.",
    );
    expect(visible).not.toContain("Señales de alerta encontradas");
    expect(visible).not.toContain(VERDICT_LABELS.green);
  });

  it("has no share button and no copy-reply", () => {
    expect(html).not.toContain('data-testid="share-whatsapp"');
    expect(visible).not.toContain(WA_BUTTON);
    expect(visible).not.toContain(REPLY_TITLE);
    expect(visible).not.toContain(COPY_LABEL);
  });

  it("keeps the verify steps and the gray no-AI note", () => {
    expect(visible).toContain(VERIFY_TITLE);
    expect(html).toContain('data-testid="no-ai-note"');
    expect(visible).toContain(SIMULATED_NOTE);
  });

  it("announces Precaución: the verdict stays inside the aria-live region", () => {
    const live = html.match(/<section[^>]*aria-live="polite"[^>]*>([\s\S]*?)<\/section>/);
    expect(live).not.toBeNull();
    expect(live![1]).toContain("Precaución");
  });
});

describe("copy audit: the capped screen (§14c)", () => {
  it("has no 'segura', 'confiable', 'legítima', 'simulado', 'motivo' or error codes", () => {
    const capped: CheckResult = {
      ...capWithoutAI(green, true),
      simulated: true,
      simulatedReason: "auth",
      checkId: null,
    };
    const visible = renderToStaticMarkup(<ResultView result={capped} isExample={false} onReset={() => {}} />).replace(
      /<[^>]*>/g,
      " ",
    );
    const copy = [CAPPED_TITLE, CAPPED_BODY, CAPPED_NEXT_STEP, visible].join("\n");
    expect(copy).not.toMatch(FORBIDDEN);
    expect(copy).not.toMatch(/simulad|motivo|error|\bauth\b|quota|timeout|\b[45]\d\d\b/i);
  });
});

describe("POST /api/check with the cap (§14b)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    insert.mockReset();
    insert.mockReturnValue({ abortSignal: () => Promise.resolve({ error: null }) });
    generateContent.mockReset();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  // F1 used H-S01 here; since F2 the keywords score H-S01 red, so OFFER_4
  // (rules say green, score 1) is the offer that still reaches the cap.
  it("no AI: a rules-green offer returns Precaución, capped, and the row saves what the user saw", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const json = await (await post(OFFER_4)).json();
    expect(json).toMatchObject({
      verdict: "yellow",
      verdictLabel: "Precaución",
      matches: [],
      reply: null,
      capped: true,
      simulated: true,
      nextStep: CAPPED_NEXT_STEP,
    });
    expect(json.score).toBe(1); // unchanged: the rules still scored 1
    const row = insert.mock.calls[0][0];
    expect(row).toMatchObject({ verdict: "yellow", simulated: true, pattern_ids: [], score: 1 });
    expect(Object.keys(row).sort()).toEqual(
      ["example", "id", "pattern_ids", "repeat_visit", "score", "simulated", "source", "verdict"],
    );
  });

  it("AI on: a green stays green, uncapped", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    generateContent.mockResolvedValue({ text: "{}" });
    const json = await (await post(OFFER_4)).json();
    expect(json.simulated).toBe(false);
    expect(json.verdict).toBe("green");
    expect(json.verdictLabel).toBe("No encontramos señales de alerta");
    expect(json.nextStep).toBe(DEFAULT_SAFE_TIP);
    expect(json.capped).toBeUndefined();
    expect(insert.mock.calls[0][0]).toMatchObject({ verdict: "green", simulated: false });
  });

  it("masking regression: Gemini still receives only masked text", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    generateContent.mockResolvedValue({ text: "{}" });
    await post(H_S01);
    const sent = generateContent.mock.calls[0][0].contents as string;
    expect(sent).toContain("[teléfono]");
    expect(sent).not.toContain("998 000 0000");
  });
});
