import { createClient } from "@supabase/supabase-js";

/** Aggregates from dashboard_stats() (supabase/dashboard.sql). Counts only, never rows. */
export type DashboardStats = {
  checks_total: number;
  checks_7d: number;
  checks_repeat: number;
  checks_simulated: number;
  checks_example: number;
  by_verdict: Record<string, number>;
  by_source: Record<string, number>;
  events_by_kind: Record<string, number>;
  first_check_at: string | null;
};

const COUNT_KEYS = ["checks_total", "checks_7d", "checks_repeat", "checks_simulated", "checks_example"] as const;
const MAP_KEYS = ["by_verdict", "by_source", "events_by_kind"] as const;

const isCount = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

/** Accepts only the expected shape; anything else is null (the page shows "No disponible"). */
export function parseDashboardStats(data: unknown): DashboardStats | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  for (const k of COUNT_KEYS) if (!isCount(d[k])) return null;
  for (const k of MAP_KEYS) {
    const m = d[k];
    if (!m || typeof m !== "object" || Array.isArray(m)) return null;
    if (!Object.values(m).every(isCount)) return null;
  }
  const first = d.first_check_at;
  if (first !== null && first !== undefined && typeof first !== "string") return null;
  return { ...(d as unknown as DashboardStats), first_check_at: typeof first === "string" ? first : null };
}

export async function getDashboardStats(): Promise<DashboardStats | null> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await supabase.rpc("dashboard_stats").abortSignal(AbortSignal.timeout(3000));
    if (error) throw error;
    return parseDashboardStats(data);
  } catch {
    console.warn("dashboard_stats failed");
    return null;
  }
}
