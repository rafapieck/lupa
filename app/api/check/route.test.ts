import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const generateContent = vi.fn();
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));
import { INJECTION, OFFER_1, OFFER_4, OFFER_5 } from "@/lib/fixtures/offers";
import { POST } from "./route";

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/check (no keys → simulated, local patterns)", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
  });

  it("returns red for offer 1 with prompt injection", async () => {
    const res = await post({ text: OFFER_1 + INJECTION });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.verdict).toBe("red");
    expect(json.verdictLabel).toBe("Riesgo alto");
    expect(json.simulated).toBe(true);
    expect(json.matches.length).toBeGreaterThan(0);
    expect(json.matches[0].source).toBeTruthy();
    expect(json.nextStep).toMatch(/No pagues/);
  });

  it("caps offer 4 to Precaución without the AI (Week 16 F1) and keeps offer 5 yellow", async () => {
    // Rules say green (score 1, no_company_name), but no AI ran: no confident green.
    const four = await (await post({ text: OFFER_4 })).json();
    expect(four.verdict).toBe("yellow");
    expect(four.capped).toBe(true);
    expect(four.score).toBe(1);
    expect((await (await post({ text: OFFER_5 })).json()).verdict).toBe("yellow");
  });

  it("rejects short, long, missing and malformed input", async () => {
    const short = await post({ text: "hola" });
    expect(short.status).toBe(400);
    expect((await short.json()).error).toBe("Pega el texto completo de la oferta");

    const long = await post({ text: "a".repeat(5000) });
    expect(long.status).toBe(400);
    expect((await long.json()).error).toBe("El texto es muy largo, máximo 3000 caracteres");

    expect((await post({})).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect((await post({ text: "a".repeat(50_000) })).status).toBe(413);
  });

  it("does not log the offer text", async () => {
    const spies = (["log", "info", "warn", "error"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => {}),
    );
    await post({ text: OFFER_1 });
    for (const spy of spies) {
      for (const args of spy.mock.calls) expect(args.join(" ")).not.toContain("uniforme");
    }
  });
});

describe("POST /api/check (Gemini key set but the call fails)", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns a simulated result instead of an error", async () => {
    generateContent.mockRejectedValue(new DOMException("This operation was aborted", "AbortError"));
    const res = await post({ text: OFFER_1 });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.simulated).toBe(true);
    expect(json.verdict).toBe("red");
    expect(json.simulatedReason).toBe("timeout");
  });

  it("returns only the error category, never the key or the error message", async () => {
    generateContent.mockRejectedValue(
      Object.assign(new Error("Quota exceeded for key test-key-SECRET123 on project 42"), { status: 429 }),
    );
    const res = await post({ text: OFFER_1 });
    const raw = await res.text();
    expect(JSON.parse(raw).simulatedReason).toBe("quota");
    expect(raw).not.toMatch(/SECRET123|test-key|Quota exceeded|project 42/);
  });

  it("exports maxDuration = 30 so Vercel does not cut Gemini off first", async () => {
    expect((await import("./route")).maxDuration).toBe(30);
  });
});

describe("POST /api/check masks personal data before Gemini (F5)", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    generateContent.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("Gemini gets [teléfono]/[correo]/[liga]; the keyword guard still sees WhatsApp and Gmail", async () => {
    // Gemini says "nothing found", so any signal in the result came from the guard on the original text.
    generateContent.mockResolvedValue({ text: "{}" });
    const res = await post({
      text: "Vacante de almacén. Escríbeme por wa.me/5215512345678 o a rh.vacantes@gmail.com, tel 55 1234 5678. Deposita $450.",
    });
    const json = await res.json();
    const sent = generateContent.mock.calls[0][0].contents as string;
    expect(sent).toContain("[liga]");
    expect(sent).toContain("[correo]");
    expect(sent).toContain("[teléfono]");
    expect(sent).not.toMatch(/5512345678|1234 5678|rh\.vacantes|gmail\.com/);
    const ids = json.matches.map((m: { id: string }) => m.id);
    expect(ids).toEqual(expect.arrayContaining(["upfront_payment", "chat_only_contact", "generic_email"]));
    expect(json.simulated).toBe(false);
  });
});
