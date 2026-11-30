import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: () => Promise.resolve() }));
const getChecksThisWeek = vi.fn();
vi.mock("@/lib/checks-this-week", () => ({ getChecksThisWeek: () => getChecksThisWeek() }));

import AboutPage from "./about/page";
import ChecksThisWeek, { CHECKS_LABEL } from "./about/checks-this-week";
import DefenseDeck, { DECK_CARDS, DECK_TITLE } from "./about/deck";
import TenToOneMemo, { MEMO_TITLE } from "./about/memo";
import { TIERS } from "./pricing/tiers";
import ProductPage from "./product/page";
import SiteHeader from "./site-header";

afterEach(() => getChecksThisWeek.mockReset());

describe("site header", () => {
  it("links to the checker, Cómo funciona, Precios and Nosotros", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    for (const text of ["Lupa", "Revisar oferta", "Cómo funciona", "Contenido", "Precios", "Nosotros"]) expect(html).toContain(text);
    expect(html).toContain('href="/pricing"');
    expect(html).toContain('href="/contenido"');
    expect(html).toContain('href="/product"');
    expect(html).toContain('href="/about"');
  });
});

describe("/product", () => {
  it("shows the 3 steps and says the AI only reads", () => {
    const html = renderToStaticMarkup(<ProductPage />);
    expect(html).toContain("Pegas la oferta");
    expect(html).toContain("Buscamos señales de fraude verificadas");
    expect(html).toContain("Te decimos el riesgo, la fuente y qué hacer");
    expect(html).toContain("La IA solo lee");
    expect(html).toContain("alertas oficiales");
  });
});

describe("/about", () => {
  it("states the need, who pays and the 10:1 case", () => {
    const html = renderToStaticMarkup(<AboutPage />);
    expect(html).toContain("Por qué existe Lupa");
    expect(html).toContain("Quien busca trabajo nunca paga");
    expect(html).toContain("nadie puede comprar un resultado");
    expect(html).toContain("decides por corazonada");
    expect(html).toContain("en menos de 30 segundos, gratis");
  });

  it("shows the live North Star number", async () => {
    getChecksThisWeek.mockResolvedValue(1234);
    const html = renderToStaticMarkup(await ChecksThisWeek());
    expect(html).toContain(CHECKS_LABEL);
    expect(html).toContain("1,234");
  });

  it("hides the number (and shows no error) when the call fails", async () => {
    getChecksThisWeek.mockResolvedValue(null);
    expect(await ChecksThisWeek()).toBeNull();
  });
});

describe("/about defense deck (Week 16 F3, PACKET §15)", () => {
  const visible = (html: string) => html.replace(/<[^>]*>/g, " ").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

  it("shows 'Lupa en 5 pasos' with the five cards in order, before the memo", () => {
    expect(DECK_TITLE).toBe("Lupa en 5 pasos");
    expect(DECK_CARDS.map((c) => c.title)).toEqual(["Necesidad", "Producto", "Quién la usa", "Precio", "Siguiente paso"]);
    const html = renderToStaticMarkup(<AboutPage />);
    const deckAt = html.indexOf(DECK_TITLE);
    expect(deckAt).toBeGreaterThan(-1);
    expect(deckAt).toBeLessThan(html.indexOf(MEMO_TITLE));
    let last = deckAt;
    for (const c of DECK_CARDS) {
      const at = html.indexOf(c.body.slice(0, 30), last);
      expect(at, c.title).toBeGreaterThan(last);
      last = at;
    }
  });

  it("copy audit (§14c): no 'segura', 'es real', 'confiable', 'legítima', 'simulado', 'motivo' or error codes", () => {
    const text = visible(renderToStaticMarkup(<DefenseDeck />));
    expect(text).not.toMatch(/segur[ao]s?|es real|confiable|leg[ií]tim/i);
    expect(text).not.toMatch(/simulad|motivo|error|\b[45]\d\d\b/i);
  });

  it("uses no new figures: every number already exists on /about or /pricing", () => {
    const existing = visible(renderToStaticMarkup(<TenToOneMemo />)) + JSON.stringify(TIERS);
    const numbers = DECK_CARDS.flatMap((c) => c.body.match(/\d[\d,.]*/g) ?? []);
    expect(numbers.length).toBeGreaterThan(0);
    for (const n of numbers) expect(existing, n).toContain(n);
  });
});
