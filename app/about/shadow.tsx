// Week 17: the shadow clause on the site (PACKET §12), translated to Spanish (Mexico).
// Fixed text. Keep in sync with docs/PACKET.md §12.

export const SHADOW_TITLE = "Cláusula de sombra: el daño que Lupa podría causar";

export const SHADOW_HARMS = [
  "Un falso verde, repetido a escala, es un sello de aprobación sobre una estafa para todas las personas que revisan la misma oferta.",
  "Reglas demasiado amplias pintan de rojo ofertas honestas; la gente aprende a ignorar el rojo y Lupa enseña a desconfiar justo de la señal que existe para dar.",
  "Hacer la pantalla más clara no puede convertirse en esconder que la IA estaba apagada.",
] as const;

export const SHADOW_RULES = [
  "El verde necesita la revisión completa. Sin la IA, el mejor resultado posible es Precaución.",
  "El verde nunca dice que algo es seguro. Solo dice que no encontramos señales conocidas, y repite que nunca pagues por adelantado.",
  "Nunca se comparte un verde ni un resultado limitado (sin la IA).",
  "Las reglas nuevas se prueban contra un set fijo de ofertas: 0 ofertas legítimas en rojo, registrado en cada corrida.",
  "Honestidad en la lógica, no solo en la nota: si la IA no estuvo, la nota gris aparece y el resultado baja un nivel.",
  "Solo datos inventados, y etiquetados, en pruebas, demos y pruebas con personas simuladas.",
  "Ningún resultado inventado: cada dato es una observación real o queda marcado como pendiente.",
] as const;

export default function ShadowClause() {
  return (
    <section aria-labelledby="shadow-title" className="flex flex-col gap-3">
      <h2 id="shadow-title" className="text-2xl font-bold text-gray-900">
        {SHADOW_TITLE}
      </h2>
      <h3 className="text-lg font-semibold text-gray-900">El riesgo</h3>
      <ul className="flex list-disc flex-col gap-1 pl-6 text-lg leading-snug text-gray-800">
        {SHADOW_HARMS.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <h3 className="text-lg font-semibold text-gray-900">Lo que lo evita en el diseño</h3>
      <ol className="flex list-decimal flex-col gap-1 pl-6 text-lg leading-snug text-gray-800">
        {SHADOW_RULES.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
    </section>
  );
}
