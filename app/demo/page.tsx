import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Demo — Lupa 🔍",
  description: "Cómo usar Lupa en 30 segundos, con una oferta de ejemplo inventada.",
};

const DEMO_TITLE = "Cómo usar Lupa en 30 segundos";
const DEMO_DATA_NOTE = "Los datos del demo son inventados (DATOS DE EJEMPLO). Las revisiones de ejemplo no cuentan como usuarios reales.";

const DEMO_STEPS = [
  "Abre el revisor y toca “Probar con un ejemplo”. Se llena una oferta inventada.",
  "Toca “Revisar” y espera el semáforo: 🔴 Riesgo alto, 🟡 Precaución o 🟢 Sin señales conocidas.",
  "Lee las señales con su fuente, el siguiente paso y la respuesta que puedes copiar para contestarle al reclutador.",
] as const;

export default function DemoPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-6 pb-4">
      <h1 className="text-4xl font-bold tracking-tight">{DEMO_TITLE}</h1>

      <ol className="flex flex-col gap-4">
        {DEMO_STEPS.map((step, i) => (
          <li key={step} className="flex gap-4 rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5">
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xl font-bold text-white"
            >
              {i + 1}
            </span>
            <p className="text-lg leading-snug text-gray-800">{step}</p>
          </li>
        ))}
      </ol>

      <p className="rounded-2xl bg-gray-100 p-5 text-base leading-snug text-gray-700">{DEMO_DATA_NOTE}</p>

      <Link
        href="/"
        className="w-full rounded-full bg-blue-700 py-4 text-center text-xl font-semibold text-white active:bg-blue-800"
      >
        Abrir el revisor y probar con un ejemplo
      </Link>
    </main>
  );
}
