// Week 16 F3 (PACKET §15): the defense deck, need → product → users → price →
// next step. Plain Spanish, no new claims: every number here already exists
// on /about (memo) or /pricing (tiers.ts), with its label.
// At 200% text the title wraps under the number instead of being cut off.

export const DECK_TITLE = "Lupa en 5 pasos";

export const DECK_CARDS = [
  {
    title: "Necesidad",
    body: "Las ofertas falsas llegan por mensaje, WhatsApp y Facebook, y te piden dinero o tu INE antes de contratarte. Decides sola o solo, con prisa.",
  },
  {
    title: "Producto",
    body: "Pegas la oferta y en segundos ves qué señales de fraude tiene, de qué alerta oficial viene cada una y qué hacer ahora. La IA solo lee; las reglas deciden el color.",
  },
  {
    title: "Quién la usa",
    body: "Personas que buscan trabajo en grupos de Facebook y WhatsApp, sobre todo en CDMX y Edomex. Para ellas es gratis, siempre.",
  },
  {
    title: "Precio",
    body: "La pagan instituciones: el plan Campus cuesta $24,000 MXN al año y el plan Programa $90,000 MXN al año. Quien publica vacantes no puede pagar, así que nadie compra un resultado.",
  },
  {
    title: "Siguiente paso",
    body: "Probar Lupa con un aliado institucional (bolsa de trabajo u organización) y que la revisión completa esté siempre disponible.",
  },
] as const;

export default function DefenseDeck() {
  return (
    <section aria-labelledby="deck-title" className="flex flex-col gap-3">
      <h2 id="deck-title" className="text-2xl font-bold text-gray-900">
        {DECK_TITLE}
      </h2>
      <ol className="flex flex-col gap-3">
        {DECK_CARDS.map((card, i) => (
          <li key={card.title} className="w-full min-w-0 rounded-2xl bg-white p-4 shadow-md ring-1 ring-black/5 sm:p-5">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-lg font-bold text-gray-900"
              >
                {i + 1}
              </span>
              <span className="min-w-0 text-xl font-bold break-words text-gray-900">{card.title}</span>
            </p>
            <p className="mt-2 text-lg leading-snug break-words text-gray-800">{card.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
