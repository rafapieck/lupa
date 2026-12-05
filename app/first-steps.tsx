"use client";

import { useState } from "react";

// Capstone combined test, December 5, 2026 (3 outside users):
// P1 found the advice hard to follow, P2 didn't know what to do first after
// sharing data, P3 found it too generic. So: the person says what they shared,
// and Lupa gives 3 numbered steps for that case first, ordered by urgency.
// This brings the Día Uno (Week 8) recovery checklist into the Lupa flow.
// Fixed text, never written by the AI, and nothing typed is sent anywhere.

export type Shared = "payment" | "bank" | "password" | "id";

export const FIRST_STEPS_QUESTION = "¿Ya pagaste o mandaste algo?";
export const FIRST_STEPS_HINT = "Marca lo que hayas compartido. No se guarda ni se envía.";
export const FIRST_STEPS_TITLE = "Haz estas 3 cosas primero";
export const LATER_TITLE = "Después:";

export const SHARED_OPTIONS: { key: Shared; label: string }[] = [
  { key: "payment", label: "Hice un pago o transferencia" },
  { key: "bank", label: "Mandé datos de mi tarjeta o cuenta" },
  { key: "password", label: "Di una contraseña o un código" },
  { key: "id", label: "Mandé mi INE u otro documento" },
];

// Ordered by urgency: the first matching steps are the "do these first" ones.
const STEPS: { for: Shared | "all"; text: string }[] = [
  { for: "bank", text: "Llama a tu banco (el número está atrás de tu tarjeta) y pide bloquear la tarjeta o la cuenta." },
  { for: "payment", text: "Llama hoy a tu banco y reporta el pago como fraude. Pide un número de folio y guárdalo." },
  { for: "password", text: "Cambia esa contraseña ahora, y también en cualquier cuenta donde uses la misma." },
  { for: "id", text: "Bloquea al reclutador y reporta la oferta en la página o red social donde la viste." },
  { for: "all", text: "Toma capturas del chat, la oferta y cualquier comprobante antes de que las borren." },
  { for: "all", text: "Repórtalo al 088 o a la Policía Cibernética de tu estado, con tus capturas." },
  { for: "password", text: "Activa la verificación en dos pasos en tu correo y tu app del banco." },
  { for: "id", text: "Revisa tu Buró de Crédito (un reporte gratis al año) para ver si alguien pidió un crédito a tu nombre." },
  { for: "id", text: "Avisa a tus contactos que alguien podría usar tu nombre o tu INE." },
];

// Manual handoff to La Suma (Week 10): the amount is typed there by the
// person, never passed in the link.
export const LA_SUMA_URL = "https://la-suma-jet.vercel.app/";
export const LA_SUMA_LINE = "¿Perdiste dinero? Planea cómo cubrirlo en tus próximas quincenas con La Suma.";

export function stepsFor(shared: Shared[]): { first: string[]; later: string[] } {
  if (shared.length === 0) return { first: [], later: [] };
  const all = STEPS.filter((s) => s.for === "all" || shared.includes(s.for)).map((s) => s.text);
  return { first: all.slice(0, 3), later: all.slice(3) };
}

export default function FirstSteps() {
  const [shared, setShared] = useState<Shared[]>([]);
  const { first, later } = stepsFor(shared);

  function toggle(key: Shared) {
    setShared((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5" aria-live="polite">
      <h3 className="text-lg font-semibold text-gray-900">{FIRST_STEPS_QUESTION}</h3>
      <p className="mt-1 text-base text-gray-600">{FIRST_STEPS_HINT}</p>
      <div className="mt-3 flex flex-col gap-2">
        {SHARED_OPTIONS.map((o) => (
          <label
            key={o.key}
            className="flex items-center gap-3 rounded-xl border-2 border-gray-300 px-4 py-3 text-lg leading-snug text-gray-900"
          >
            <input
              type="checkbox"
              checked={shared.includes(o.key)}
              onChange={() => toggle(o.key)}
              className="size-5 shrink-0"
            />
            {o.label}
          </label>
        ))}
      </div>

      {first.length > 0 && (
        <div className="mt-5">
          <h4 className="text-xl font-bold text-red-800">{FIRST_STEPS_TITLE}</h4>
          <ol className="mt-3 flex flex-col gap-3">
            {first.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-red-700 text-base font-bold text-white"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <p className="text-lg leading-snug text-gray-900">{step}</p>
              </li>
            ))}
          </ol>
          {later.length > 0 && (
            <>
              <h4 className="mt-4 text-base font-semibold text-gray-900">{LATER_TITLE}</h4>
              <ul className="mt-2 flex list-disc flex-col gap-2 pl-5">
                {later.map((step) => (
                  <li key={step} className="text-base leading-snug text-gray-800">
                    {step}
                  </li>
                ))}
              </ul>
            </>
          )}
          {shared.includes("payment") && (
            <p className="mt-4 text-base leading-snug text-gray-900">
              {LA_SUMA_LINE}{" "}
              <a href={LA_SUMA_URL} className="font-semibold text-blue-700 underline underline-offset-4">
                Abrir La Suma
              </a>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
