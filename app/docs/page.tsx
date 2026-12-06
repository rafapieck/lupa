import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentos — Lupa 🔍",
  description: "Packet, bitácora de construcción, personas, sesiones con usuarios reales y biblioteca de prompts de Lupa.",
};

const REPO = "https://github.com/rafapieck/lupa/blob/main/";

const DOCS = [
  { file: "docs/PACKET.md", title: "PACKET", body: "El plan del producto: problema, usuario, flujos, seguridad, pruebas y guion del demo." },
  { file: "DECISIONS.md", title: "Bitácora de construcción (build log)", body: "Cada decisión, bug y arreglo, con fecha y por qué." },
  { file: "docs/CHARTER.md", title: "Charter", body: "Para qué existe Lupa y sus reglas de fondo." },
  { file: "docs/USER_SESSIONS.md", title: "Sesiones con usuarios reales", body: "Lo que hicieron y dijeron personas reales, anónimas, sin el texto de sus ofertas." },
  { file: "docs/PERSONAS.md", title: "Personas (SIMULACIÓN)", body: "Las personas sintéticas usadas en las pruebas." },
  { file: "docs/PERSONA_TEST_WEEK13.md", title: "Prueba con personas, semana 13 (SIMULACIÓN)", body: "Prueba sintética, no reemplaza a usuarios reales." },
  { file: "docs/PERSONA_TEST_WEEK14.md", title: "Prueba con personas, semana 14 (SIMULACIÓN)", body: "Precios: prueba sintética, etiquetada." },
  { file: "docs/PERSONA_TEST_WEEK15.md", title: "Prueba con personas, semana 15 (SIMULACIÓN)", body: "Distribución: prueba sintética, etiquetada." },
  { file: "docs/PERSONA_TEST_WEEK16.md", title: "Prueba con personas, semana 16 (SIMULACIÓN)", body: "Hardening: prueba sintética, etiquetada." },
  { file: "docs/IMPLEMENTATION_PROMPT.md", title: "Biblioteca de prompts: implementación", body: "El prompt con el que se construyó Lupa con el agente de código." },
  { file: "docs/content/METHOD.md", title: "Biblioteca de prompts: método de contenido", body: "El proceso creativo para hacer el contenido de distribución." },
] as const;

export default function DocsPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-6 pb-4">
      <h1 className="text-4xl font-bold tracking-tight">Documentos</h1>
      <p className="text-lg leading-snug text-gray-800">
        Todo el trabajo detrás de Lupa, abierto en GitHub. Lo marcado como SIMULACIÓN es evidencia sintética y no
        reemplaza a usuarios reales.
      </p>
      <ul className="flex flex-col gap-3">
        {DOCS.map((d) => (
          <li key={d.file} className="rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5">
            <a
              href={REPO + d.file}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-blue-700 underline underline-offset-4"
            >
              {d.title}
            </a>
            <p className="mt-1 text-base leading-snug text-gray-700">{d.body}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
