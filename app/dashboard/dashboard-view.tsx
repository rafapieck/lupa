import type React from "react";
import type { DashboardStats } from "@/lib/dashboard-stats";

export const DASHBOARD_TITLE = "Actividad registrada";
export const DASHBOARD_NOTE =
  "Anónima, sin texto de ofertas. Solo conteos. No incluye las revisiones con la oferta de ejemplo. Un conteo de revisiones no es un conteo de personas: una persona puede revisar varias ofertas.";
export const UNAVAILABLE = "No disponible en este momento.";

const VERDICT_LABEL: Record<string, string> = { red: "🔴 Riesgo alto", yellow: "🟡 Precaución", green: "🟢 Sin señales" };
const EVENT_LABEL: Record<string, string> = {
  reply_copied: "Copiaron la respuesta sugerida",
  intent: "Dijeron qué van a hacer",
  shared: "Compartieron el resultado",
};
const SOURCE_LABEL: Record<string, string> = {
  fb_group: "Grupo de Facebook",
  wa_status: "Estado de WhatsApp",
  wa_share: "Compartido por WhatsApp",
  contenido: "Página de contenido",
  direct: "Directo",
  sin_dato: "Sin dato",
};

function Rows({ title, data, labels }: { title: string; data: Record<string, number>; labels: Record<string, string> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  return (
    <section className="rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5">
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      {entries.length === 0 ? (
        <p className="mt-2 text-base text-gray-600">Sin registros todavía.</p>
      ) : (
        <dl className="mt-2 flex flex-col gap-1">
          {entries.map(([k, n]) => (
            <div key={k} className="flex justify-between gap-4 text-lg text-gray-800">
              <dt>{labels[k] ?? k}</dt>
              <dd className="font-semibold">{n.toLocaleString("es-MX")}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export const LOADING = "Cargando conteos…";

/** Static frame (title + honesty note). Prerendered; the numbers stream in. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-6 pb-4">
      <h1 className="text-4xl font-bold tracking-tight">{DASHBOARD_TITLE}</h1>
      <p className="text-base leading-snug text-gray-700">{DASHBOARD_NOTE}</p>
      {children}
    </main>
  );
}

/** The numbers, or "No disponible" when they can't be read. */
export function DashboardStatsView({ stats }: { stats: DashboardStats | null }) {
  return (
    <>
      {stats === null ? (
        <p className="rounded-2xl bg-gray-100 p-5 text-lg text-gray-700">{UNAVAILABLE}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Revisiones reales", stats.checks_total],
              ["Últimos 7 días", stats.checks_7d],
              ["De un navegador que ya había revisado", stats.checks_repeat],
              ["Sin IA (resultado limitado)", stats.checks_simulated],
            ].map(([label, n]) => (
              <div key={label as string} className="rounded-2xl bg-blue-50 p-4 ring-1 ring-blue-100">
                <p className="text-3xl font-bold text-blue-800">{(n as number).toLocaleString("es-MX")}</p>
                <p className="mt-1 text-base leading-snug text-gray-800">{label}</p>
              </div>
            ))}
          </div>
          <Rows title="Resultados" data={stats.by_verdict} labels={VERDICT_LABEL} />
          <Rows title="Qué hicieron después" data={stats.events_by_kind} labels={EVENT_LABEL} />
          <Rows title="De dónde llegaron" data={stats.by_source} labels={SOURCE_LABEL} />
          <p className="text-base text-gray-600">
            Revisiones de ejemplo (demo), no contadas arriba: {stats.checks_example.toLocaleString("es-MX")}
            {stats.first_check_at ? ` · Primera revisión real: ${stats.first_check_at}` : ""}
          </p>
        </>
      )}
    </>
  );
}

export function DashboardView({ stats }: { stats: DashboardStats | null }) {
  return (
    <DashboardShell>
      <DashboardStatsView stats={stats} />
    </DashboardShell>
  );
}
