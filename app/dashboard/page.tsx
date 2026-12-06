import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getDashboardStats } from "@/lib/dashboard-stats";
import { DashboardShell, DashboardStatsView, LOADING } from "./dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard — Lupa 🔍",
  description: "Actividad registrada de Lupa: anónima, solo conteos, sin el texto de las ofertas.",
};

// cacheComponents is on: live data must sit inside <Suspense> (same as the
// North Star counter on /about), or the build fails.
async function LiveStats() {
  await connection(); // fresh numbers on every visit, never prerendered
  const stats = await getDashboardStats();
  return <DashboardStatsView stats={stats} />;
}

export default function DashboardPage() {
  return (
    <DashboardShell>
      <Suspense fallback={<p className="text-lg text-gray-600">{LOADING}</p>}>
        <LiveStats />
      </Suspense>
    </DashboardShell>
  );
}
