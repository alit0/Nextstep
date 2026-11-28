// Page content that is not a business fact: pains, study steps, footwear, plans and reviews.
// Quotes in “…” are Marcos' own words from his WhatsApp answers.

export const pains = [
  { key: 'heel', title: 'Talón al levantarte', text: '“Ese es el síntoma clásico de la fascitis plantar.” Si ya tenés espolón, la plantilla trata la causa que lo originó.' },
  { key: 'kids', title: 'Pie plano en chicos', text: '“Los pies de un niño son como arcilla fresca”: se forman hasta los 10 años. Evaluamos desde los 4.' },
  { key: 'body', title: 'Rodilla o espalda baja', text: '“Tus pies son los cimientos de tu cuerpo.” Si no apoyan bien, el cuerpo compensa hasta la columna.' },
  { key: 'run', title: 'Corrés o entrenás', text: 'Distribuye el peso, equilibra los apoyos y ayuda a prevenir lesiones.' },
  { key: 'hours', title: 'Muchas horas de pie', text: 'La plantilla reparte tu peso en toda la planta del pie y baja el cansancio del día.' },
];

export const steps = [
  { title: 'Evaluación postural', text: 'Un kinesiólogo mira cómo se conectan tus pies con las rodillas, la cadera y la columna.' },
  { title: 'Caminás sobre la plataforma', text: 'Descalzo, ida y vuelta. Registra tus apoyos quieto y en movimiento.' },
  { title: 'Te explicamos tu pisada', text: 'Ves en la pantalla dónde cargás de más y por qué. Decidís sin apuro.' },
  { title: 'Tu plantilla en 7 a 10 días', text: 'La hacemos en nuestro taller y te acompañamos un mes para ajustarla.' },
];

export const footwear = [
  { label: 'Zapatillas', text: '“En la mayoría de los zapatos que tienen una plantilla extraíble, como casi todas las zapatillas, nuestras plantillas encajan perfectamente.”' },
  { label: 'Botines de seguridad', text: '“Se adaptan perfectamente al interior de los botines de seguridad.” Goma eva y resina aguantan el uso rudo.' },
  { label: 'Zapato de vestir', text: '“Nuestras plantillas están diseñadas para ser efectivas sin ser excesivamente voluminosas.” Traé ese calzado a la evaluación.' },
];

export const insoleFacts = [
  { value: '7 a 10 días', label: 'de entrega' },
  { value: '15 días', label: 'de garantía con ajuste sin costo' },
  { value: '1 año', label: 'de vida útil' },
];

// Prices in ARS. `amount` feeds the structured data; `price` is what the page shows.
export const plans = [
  {
    name: 'Estudio de la pisada', price: '$20.000', amount: 20000, unit: 'por turno', note: 'Para saber qué le pasa a tu pie.',
    items: ['Evaluación postural', 'Estudio de la marcha en la plataforma', 'Te explicamos tu pisada en pantalla', 'Decidís sin apuro, sin obligación'],
  },
  {
    name: 'Plantillas a medida', price: '$100.000', amount: 100000, unit: 'un par', note: 'Diseñadas a partir de tu estudio.',
    items: ['Goma eva y resina termomoldeable', 'Lista en 7 a 10 días hábiles', '15 días de garantía con ajuste sin costo', 'Un mes de seguimiento'],
  },
  {
    name: 'Dos pares', price: '$180.000', amount: 180000, unit: 'dos pares', note: 'Para usar en dos calzados distintos.', highlight: true, badge: 'Conviene',
    items: ['Todo lo del par a medida', 'Uno para cada calzado', 'Ahorrás $20.000'],
  },
];

export const conditions = [
  { title: 'Factura para reintegro', text: 'No trabajamos directo con obras sociales.' },
  { title: 'Transferencia o efectivo', text: 'Tarjeta con 10 % de recargo.' },
  { title: 'Reevaluación anual', text: '30 % menos para pacientes.' },
];

// Real Google reviews, checked against screenshots in research/resenas/ (2026-11-27).
// Only spelling and typos were corrected; the meaning is the reviewer's.
export const reviews = [
  { by: 'Ivan G.', text: 'Marcos te explica todo el estudio que realiza y lo que encuentra en tu pisada al detalle.' },
  { by: 'Silvia T.', text: 'Tuve en 7 días mis nuevas plantillas y me resultan súper cómodas. Creo que mejoró mucho y para bien la pisada, mitigando dolores.' },
  { by: 'Yohana S.', text: 'Muy claro y explicativo a todas las dudas que como mamá tengo. Hace 4 años atiende a mi hija.' },
  { by: 'Agustina S.', text: 'Tercer año usando sus plantillas y nunca tuve un problema. Súper profesionales y responsables, un lujo.' },
  { by: 'Evangelina R.', text: 'Empresa seria y la atención de Marcos con mi hija, ¡súper empática!' },
  { by: 'Andrea L.', text: 'Excelente explicación del porqué se necesitan las plantillas en mi caso.' },
  { by: 'Karin V.', text: 'Tantas cosas del cuerpo que pasan tienen que ver con la pisada, y atender a los hijos a tiempo es reimportante para su desarrollo.' },
  { by: 'Cristian C.', text: 'Súper detallista: te explica todo sobre cómo estás pisando y, de ahí hacia arriba, cómo se está comportando el esqueleto.' },
  { by: 'Natalia C.', text: 'Llevé a mi hija para realizar el estudio de pisada. Se tomó el tiempo de explicarnos todo con claridad, fue muy amable y paciente.' },
  { by: 'Maxi', text: 'Marcos explica todo al detalle, con tiempo y paciencia, escuchando al paciente. El material de las plantillas me sorprendió: buena calidad, a diferencia de otras que usé.' },
  { by: 'Daniel B.', text: 'Te explica y te muestra cómo se comporta tu pisada, todo al detalle.' },
  { by: 'Rocío L.', text: 'Hace varios años uso las plantillas de este lugar y las recomiendo.' },
  { by: 'Analía M.', text: 'Es mi segundo par de plantillas: son muy buenas y el precio, acorde también.' },
  { by: 'Fabiana M.', text: 'La atención, un lujo. Te explican todo y despejan dudas.' },
  { by: 'Marilú M.', text: 'Muy buena atención y te sacan todas las dudas. Rapidez de entrega.' },
  { by: 'Alfredo C.', text: 'Muy buena calidad en los materiales de las plantillas.' },
];

// The eight questions shown on the home page; the full list lives in faq.js.
export const homeFaqIds = ['precio-estudio', 'chicos-edad', 'demora', 'calzado', 'obra-social', 'molestan', 'duracion', 'donde'];
