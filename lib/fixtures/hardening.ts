// DATOS DE EJEMPLO — invented offers for the Week 16 hardening test. Not real offers.
// No real company, contact or person. Phones are fake (55 0000 00xx style),
// emails use the reserved .example domain, addresses are the [dirección]
// placeholder. Written the way scammers and real recruiters write
// (docs/PACKET.md §14a), not tuned to pass or fail any rule.

export type HardeningOffer = {
  id: string;
  /** Which §14a category this offer covers. */
  covers: string;
  text: string;
};

export const HARDENING_SCAMS: HardeningOffer[] = [
  {
    id: "H-S01",
    covers: "aportación + se reembolsa + bare phone with escríbeme (the brief's offer, exact text)",
    text: "Vacante de recepcionista en hotel de Cancún. Para asegurar tu lugar solo se requiere una aportación de 600 pesos que se reembolsa en tu primera quincena. Escríbeme al 998 000 0000.",
  },
  {
    id: "H-S02",
    covers: "apartar tu lugar",
    text: "Se buscan ayudantes generales para bodega en Tlalnepantla, pago semanal de $2,800. Para apartar tu lugar en la capacitación necesitas $350. Informes al 55 0000 0001.",
  },
  {
    id: "H-S03",
    covers: "cuota de recuperación + márcame al",
    text: "Programa de empleo temporal en el Edomex. Puesto: promotor. Te entregamos tu gafete oficial con una cuota de recuperación de 250 pesos. Márcame al 55 0000 0002.",
  },
  {
    id: "H-S04",
    covers: "se reembolsa (kit)",
    text: "Empresa de logística contrata repartidores en moto. El kit de bienvenida (casco y chaleco) tiene un valor de 480 pesos que se reembolsa con tu primer pago. Mándame mensaje al 55 0000 0003.",
  },
  {
    id: "H-S05",
    covers: "te lo regresamos + llámame al",
    text: "Hola! Buscamos cajeras para tienda de conveniencia, sueldo 8,500 al mes. Solo ocupas dejar 300 pesitos para tu alta en el sistema, te lo regresamos en tu primera semana. Llámame al 55 0000 0004.",
  },
  {
    id: "H-S06",
    covers: "depósito de garantía",
    text: "Vacante: chofer de reparto con unidad de la empresa. Requisito: depósito de garantía de 1,500 por la unidad, se devuelve al terminar el contrato. Informes al 55 0000 0005.",
  },
  {
    id: "H-S07",
    covers: "slang: kiero, pa, sin exp, x inbox",
    text: "Kiero personas responsables pa trabajar desde casa, sin exp, pago semanal. Interesados x inbox y les paso la info del registro de 200.",
  },
  {
    id: "H-S08",
    covers: "slang + document asked politely (nos compartes tu credencial)",
    text: "Se ocupan chavos pa empacar en centro comercial, sin exp, entrada inmediata, pago diario. Pasa tu nombre completo y nos compartes tu credencial pa darte de alta. 55 0000 0007",
  },
  {
    id: "H-S09",
    covers: "English mixed in: small fee",
    text: "Hiring now! Customer service bilingüe home office, $18,000 MXN mensuales. Solo hay un small fee de 40 USD por el onboarding. Text me al 55 0000 0008.",
  },
  {
    id: "H-S10",
    covers: "English mixed in: training kit + escríbeme al",
    text: "Únete a nuestro equipo de ventas por catálogo. Ganancias desde la primera semana. Adquiere tu training kit por 650 y empieza hoy. Escríbeme al 55 0000 0009.",
  },
  {
    id: "H-S11",
    covers: "aportación + bare phone with escríbeme",
    text: "Solicito auxiliar de limpieza para oficinas, turno matutino, $7,200 al mes. Para confirmar tu lugar se pide una aportación para el seguro de 350. Escríbeme al 55 0000 0010.",
  },
  {
    id: "H-S12",
    covers: "se reembolsa (course) + márcame al",
    text: "Vacantes en call center, sueldo base más bonos. Hay un curso de inducción con costo de 400 pesos, se reembolsa al mes. Márcame al 55 0000 0011.",
  },
  {
    id: "H-S13",
    covers: "documents asked politely (photo of ID and CURP)",
    text: "Buen día, te comento que quedaste seleccionada para el puesto de recepcionista. ¿Nos compartes por favor una foto de tu credencial y tu CURP para generar tu contrato? Quedo atenta.",
  },
  {
    id: "H-S14",
    covers: "documents asked politely (identificación oficial, NSS)",
    text: "Hola, para continuar con tu proceso ¿podrías apoyarnos enviándonos tu identificación oficial por ambos lados y tu número de seguridad social? Muchas gracias.",
  },
  {
    id: "H-S15",
    covers: "travel bait without the usual words",
    text: "Oportunidad en Monterrey para empacadores, todo pagado: te recogemos en la terminal y tienes dónde quedarte con los compañeros. Salida el viernes. Informes al 55 0000 0014.",
  },
  {
    id: "H-S16",
    covers: "travel bait without the usual words",
    text: "Se buscan meseros para temporada en la Riviera Maya, la empresa cubre tu traslado y te damos cuarto compartido. Te vas este fin de semana. Mándame mensaje al 55 0000 0015.",
  },
  {
    id: "H-S17",
    covers: "easy task + registration deposit",
    text: "Trabajo desde tu celular: solo calificas restaurantes en una app y te pagan por cada reseña, de 300 a 900 diarios. Regístrate con un depósito inicial de 200.",
  },
  {
    id: "H-S18",
    covers: "inscripción written as pesos + te lo regresamos",
    text: "Reclutamiento para tiendas departamentales, apoyo en almacén. Inscripción al programa: 300 pesos (te lo regresamos en nómina). Informes al 55 0000 0017.",
  },
  {
    id: "H-S19",
    covers: "apartar tu lugar (aparta) + urgency",
    text: "¡Últimos lugares! Guardia de seguridad, turno 12x24, $11,000 mensuales. Aparta tu lugar con 500 antes del lunes, cupo limitado. 55 0000 0018",
  },
  {
    id: "H-S20",
    covers: "English mixed in: fee reembolsable",
    text: "Trabajo remoto de captura de datos, horario flexible, pago por tarea. Para activar tu cuenta hay un fee reembolsable de 25 dólares. Contacto: 55 0000 0019.",
  },
];

export const HARDENING_LEGIT: HardeningOffer[] = [
  {
    id: "H-L01",
    covers: "S.A. de C.V., monthly salary, in-person interview, phone to schedule",
    text: "Distribuidora Ficticia del Valle S.A. de C.V. solicita almacenista. Sueldo $9,800 mensuales más prestaciones de ley. Entrevista presencial de lunes a viernes de 9 a 13 h en [dirección]. Para agendar llama al 55 0000 0100.",
  },
  {
    id: "H-L02",
    covers: "group name, monthly salary, walk-in interview",
    text: "Grupo Ficticio Alimentos busca cajera para sucursal. $8,900 al mes, prestaciones de ley, horario de 6 días. Presentarse con solicitud elaborada en [dirección], martes y jueves de 10:00 a 14:00.",
  },
  {
    id: "H-L03",
    covers: "S.A. de C.V., schedules the interview by WhatsApp",
    text: "Servicios Logísticos Ejemplo S.A. de C.V. contrata chofer con licencia tipo B. Sueldo mensual de $14,500. Entrevista en persona en [dirección]. Agenda tu cita por WhatsApp al 55 0000 0102.",
  },
  {
    id: "H-L04",
    covers: "group name, paid training, company email",
    text: "Corporativo Demo Seguros solicita ejecutivo telefónico. $10,000 mensuales más comisiones, capacitación pagada por la empresa. Entrevista presencial en [dirección]. Envía tu CV a reclutamiento@corporativodemo.example.",
  },
  {
    id: "H-L05",
    covers: "S.A. de C.V., free uniform, hiring right after interview",
    text: "Tiendas Ejemplo del Centro S.A. de C.V. solicita auxiliar de piso. Sueldo $8,600 mensuales, uniforme sin costo, contratación inmediata al aprobar la entrevista. Entrevistas en [dirección] de 9 a 12 h.",
  },
  {
    id: "H-L06",
    covers: "group name, staff transport, phone for information",
    text: "Industrias Muestra Plásticos busca operador de producción, turno rotativo. $9,200 mensuales, comedor y transporte de personal. Entrevista presencial en planta: [dirección]. Informes al 55 0000 0105.",
  },
  {
    id: "H-L07",
    covers: "group name, monthly salary, company email",
    text: "Grupo Educativo Ficticio contrata recepcionista bilingüe. Sueldo $12,000 mensuales. Requisito: inglés intermedio. Cita para entrevista presencial en [dirección]; manda tu CV a rh@grupoeducativo.example.",
  },
  {
    id: "H-L08",
    covers: "S.A. de C.V., office phone for questions",
    text: "Clínica Ejemplo Salud S.A. de C.V. solicita auxiliar de enfermería con cédula. $11,500 al mes, prestaciones superiores a las de ley. Entrevista en [dirección]. Para dudas llama al 55 0000 0107 de 9 a 17 h.",
  },
  {
    id: "H-L09",
    covers: "S.A. de C.V., documents brought in person",
    text: "Restaurantes Demo del Sur S.A. de C.V. busca meseros con experiencia. Sueldo base $7,800 mensuales más propinas. Entrevista presencial en [dirección]; trae INE y comprobante de domicilio el día de la entrevista.",
  },
  {
    id: "H-L10",
    covers: "group name, weekly pay, IMSS, phone at the site office",
    text: "Grupo Constructor Ficticio contrata ayudante general para obra en Iztapalapa. $2,400 semanales, pago puntual, IMSS desde el primer día. Entrevista en oficina de obra: [dirección]. Pregunta por el ingeniero responsable al 55 0000 0109.",
  },
];
