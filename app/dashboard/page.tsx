import type { Metadata } from "next";
import { connection } from "next/server";
import { getDashboardStats } from "@/lib/dashboard-stats";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard — Lupa 🔍",
  description: "Actividad registrada de Lupa: anónima, solo conteos, sin el texto de las ofertas.",
};

export default async function DashboardPage() {
  await connection(); // fresh numbers on every visit, never prerendered
  const stats = await getDashboardStats();
  return <DashboardView stats={stats} />;
}
