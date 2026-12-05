import { SIMULATED_REASONS, type SimulatedReason } from "@/lib/simulated-reason";
import type { ScoreResult, Verdict } from "@/lib/score";
import CopyReply from "./copy-reply";
import IntentCard from "./intent-card";
import ShareWhatsApp from "./share-whatsapp";
import { shareLinkFor } from "@/lib/share";
import VerifySteps from "./verify-steps";
import FirstSteps from "./first-steps";

export const TOP_FLAG_TAG = "Lo más importante";

// checkId is null when the check could not be saved: then no events are sent.
export type CheckResult = ScoreResult & {
  simulated: boolean;
  checkId?: string | null;
  simulatedReason?: SimulatedReason;
};

/**
 * The fallback reason for diagnosis only (Week 15 persona test, Jorge):
 * never shown on screen, only as a data- attribute. Unknown values → null,
 * so nothing outside the fixed list is ever echoed.
 */
export function reasonAttr(reason: unknown): SimulatedReason | null {
  return typeof reason === "string" && (SIMULATED_REASONS as readonly string[]).includes(reason)
    ? (reason as SimulatedReason)
    : null;
}

const THEME: Record<Verdict, { band: string; circle: string; icon: string; title: string }> = {
  red: { band: "bg-red-500", circle: "bg-red-700", icon: "text-red-700", title: "text-red-800" },
  yellow: { band: "bg-amber-300", circle: "bg-amber-700", icon: "text-amber-600", title: "text-amber-800" },
  green: { band: "bg-green-500", circle: "bg-green-700", icon: "text-green-700", title: "text-green-800" },
};

// Persona test Week 15 (Jorge): "simulado" read as "falso" and "auth" was
// jargon, so he doubted the red verdict. Still says honestly that no AI was
// used this time, without either word.
export const SIMULATED_NOTE =
  "Esta vez la revisión se hizo sin IA, solo con nuestras señales de alerta oficiales. El resultado siempre lo deciden estas señales.";

// A green verdict can still carry low-weight matches (score 1–2). Calling them
// "señales de alerta encontradas" under the green label
// contradicted the label, so on green they are shown as minor details.
export const GREEN_DETAILS_TITLE = "Detalles menores a revisar";

// Week 16 F1: the rules found nothing, but the AI didn't run (capped result).
export const CAPPED_TITLE = "No pudimos revisar todo esta vez";
export const CAPPED_BODY =
  "No encontramos señales conocidas, pero sin la revisión completa podemos pasar por alto señales escritas de otra forma.";

const EMOJI: Record<Verdict, string> = { red: "🔴", yellow: "🟡", green: "🟢" };

export default function ResultView({
  result,
  isExample,
  onReset,
}: {
  result: CheckResult;
  isExample: boolean;
  onReset: () => void;
}) {
  const theme = THEME[result.verdict];
  // Never on green (shareLinkFor returns null) and never on the example offer.
  const sharePath = isExample ? null : shareLinkFor(result);

  return (
    <div className="flex flex-1 flex-col">
      <section className={`${theme.band} px-5 pt-6 pb-14`} aria-live="polite">
        <div
          className={`${theme.circle} mx-auto flex size-44 flex-col items-center justify-center rounded-full text-center text-white shadow-lg`}
        >
          <h2
            className={`px-3 leading-tight font-bold ${
              result.verdictLabel.length > 14 ? "text-xl" : "text-[1.8rem]"
            }`}
          >
            <span className="sr-only">{EMOJI[result.verdict]} </span>
            {result.verdictLabel}
          </h2>
        </div>
      </section>

      <div className="-mt-10 flex flex-col gap-4 px-5 pb-6">
        <section className="rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5">
          <h3 className={`text-xl font-bold ${theme.title}`}>
            {result.capped
              ? CAPPED_TITLE
              : result.verdict === "green"
                ? GREEN_DETAILS_TITLE
                : "Señales de alerta encontradas"}
          </h3>
          {result.capped ? (
            <p className="mt-3 text-lg text-gray-800">{CAPPED_BODY}</p>
          ) : result.matches.length === 0 ? (
            <p className="mt-3 text-lg text-gray-800">No encontramos señales de alerta.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {result.matches.map((m, i) => (
                <li key={m.id} className="flex gap-3">
                  <span className={`${theme.icon} text-xl leading-7`} aria-hidden>
                    ⚠
                  </span>
                  <div>
                    {/* Capstone test (P1): highlight the most important flags.
                        Matches come sorted by weight, so the first 2 weigh most. */}
                    {result.verdict !== "green" && i < 2 && result.matches.length > 2 && (
                      <p className={`text-sm font-bold uppercase ${theme.title}`}>{TOP_FLAG_TAG}</p>
                    )}
                    <p className={`text-lg leading-snug text-gray-900 ${result.verdict !== "green" && i < 2 ? "font-bold" : ""}`}>
                      {m.label}
                    </p>
                    <p className="mt-0.5 text-sm text-gray-500">Fuente: {m.source}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-amber-100 p-5 ring-1 ring-amber-200">
          <h3 className="text-lg font-semibold text-gray-900">Qué hacer ahora</h3>
          <p className="mt-1 text-xl leading-snug font-bold text-gray-900">{result.nextStep}</p>
        </section>

        {/* Week 15 F2: send the warning, not the offer, back into WhatsApp. */}
        {sharePath && <ShareWhatsApp path={sharePath} checkId={result.checkId} />}

        {/* Week 13 real users #1 and #3 didn't know how to check the company. */}
        {result.verdict !== "green" && <VerifySteps />}

        {/* Capstone combined test (P1–P3): ordered, specific first steps
            for what the person already shared. Never on green. */}
        {result.verdict !== "green" && <FirstSteps />}

        {/* Persona test (Jorge): after a red verdict he didn't know what to answer
            the recruiter. Fixed template from the rules; never on green. */}
        {result.verdict !== "green" && result.reply && <CopyReply reply={result.reply} checkId={result.checkId} />}

        {result.simulated && (
          // Required label for simulated AI output. Kept small and below the
          // advice: the verdict itself always comes from the rules, so it must
          // not read as "fake result" (persona test, confusion #1).
          <p
            role="status"
            data-testid="no-ai-note"
            data-simulated-reason={reasonAttr(result.simulatedReason) ?? undefined}
            className="px-1 text-sm leading-snug text-gray-500"
          >
            {SIMULATED_NOTE}
          </p>
        )}

        {/* Week 13 event log: one optional, anonymous tap. Hidden when the
            check wasn't saved, so no event points to a missing check. */}
        {result.checkId && <IntentCard key={result.checkId} checkId={result.checkId} />}

        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-full bg-blue-700 py-4 text-xl font-semibold text-white active:bg-blue-800"
        >
          Revisar otra oferta
        </button>

        {isExample && <p className="text-center text-base text-gray-600">Datos de ejemplo</p>}
      </div>
    </div>
  );
}
