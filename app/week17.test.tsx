import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ShadowClause, { SHADOW_RULES, SHADOW_TITLE } from "./about/shadow";
import { DASHBOARD_NOTE, DASHBOARD_TITLE, DashboardView, UNAVAILABLE } from "./dashboard/dashboard-view";
import DemoPage from "./demo/page";
import DocsPage from "./docs/page";
import SiteHeader from "./site-header";
import { parseDashboardStats } from "@/lib/dashboard-stats";

const STATS = {
  checks_total: 12,
  checks_7d: 3,
  checks_repeat: 2,
  checks_simulated: 1,
  checks_example: 40,
  by_verdict: { red: 7, yellow: 4, green: 1 },
  by_source: { fb_group: 5, sin_dato: 7 },
  events_by_kind: { reply_copied: 3, intent: 4 },
  first_check_at: "2026-11-05",
};

describe("Week 17: everything is reachable from the menu", () => {
  it("header links to Demo, Docs and Dashboard as well as the existing pages", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    for (const href of ["/", "/product", "/demo", "/contenido", "/pricing", "/about", "/docs", "/dashboard"]) {
      expect(html).toContain(`href="${href}"`);
    }
  });
});

describe("/about shadow clause", () => {
  it("shows the harm and the design rules", () => {
    const html = renderToStaticMarkup(<ShadowClause />);
    expect(html).toContain(SHADOW_TITLE);
    expect(SHADOW_RULES.length).toBe(7);
    expect(html).toContain("Sin la IA, el mejor resultado posible es Precaución");
  });
});

describe("/demo", () => {
  it("labels the demo data as invented and links to the checker", () => {
    const html = renderToStaticMarkup(<DemoPage />);
    expect(html).toContain("DATOS DE EJEMPLO");
    expect(html).toContain("Probar con un ejemplo");
    expect(html).toContain('href="/"');
  });
});

describe("/docs", () => {
  it("links to the packet, build log, real sessions and prompt library, and labels simulations", () => {
    const html = renderToStaticMarkup(<DocsPage />);
    for (const f of ["docs/PACKET.md", "DECISIONS.md", "docs/USER_SESSIONS.md", "docs/IMPLEMENTATION_PROMPT.md"]) {
      expect(html).toContain(`https://github.com/rafapieck/lupa/blob/main/${f}`);
    }
    expect(html).toContain("SIMULACIÓN");
  });
});

describe("/dashboard", () => {
  it("shows aggregates and the honesty note", () => {
    const html = renderToStaticMarkup(<DashboardView stats={STATS} />);
    expect(html).toContain(DASHBOARD_TITLE);
    expect(html).toContain(DASHBOARD_NOTE);
    expect(html).toContain("Revisiones reales");
    expect(html).toContain("12");
    expect(html).toContain("Grupo de Facebook");
  });

  it("shows 'No disponible' instead of an error when stats can't be read", () => {
    const html = renderToStaticMarkup(<DashboardView stats={null} />);
    expect(html).toContain(UNAVAILABLE);
  });

  it("rejects any unexpected shape", () => {
    expect(parseDashboardStats(STATS)).not.toBeNull();
    expect(parseDashboardStats(null)).toBeNull();
    expect(parseDashboardStats([{ id: "row" }])).toBeNull();
    expect(parseDashboardStats({ ...STATS, checks_total: -1 })).toBeNull();
    expect(parseDashboardStats({ ...STATS, by_verdict: { red: "7" } })).toBeNull();
  });
});
