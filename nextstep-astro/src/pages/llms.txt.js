// /llms.txt (llmstxt.org): a plain-text summary for AI assistants and agents.
// Built from the same data as the pages, so it never drifts from what the site says.
import { SITE_URL, business, whatsappUrl } from '../data/site.js';
import { plans, conditions } from '../data/content.js';
import { FAQ } from '../data/faq.js';

export function GET() {
  const a = business.address;
  const text = `# ${business.name}

> Estudio de la pisada y plantillas a medida en ${a.city}, Buenos Aires, Argentina. ${business.professional}, con ${business.yearsOfExperience} años de experiencia: estudia cómo pisás en una plataforma digital (baropodometría) y diseña la plantilla para tu pie.

## Datos de contacto
- Dirección: ${a.street}, ${a.city}. ${a.entrance}
- ${business.days}
- ${business.otherDays}
- Turnos por WhatsApp: ${business.phoneDisplay} (${whatsappUrl()})
- Email: ${business.email}
- Atiende pacientes de ${business.areaServed.join(', ')}.

## Precios (ARS)
${plans.map((p) => `- ${p.name}: ${p.price} ${p.unit}. ${p.items.join('; ')}.`).join('\n')}
${conditions.map((c) => `- ${c.title}: ${c.text}`).join('\n')}

## Páginas
- [Inicio](${SITE_URL}/): cómo es el estudio, qué dolores tratamos, la plantilla, precios, reseñas y turnos.
- [Preguntas frecuentes](${SITE_URL}/preguntas/): las ${FAQ.length} preguntas que más nos hacen, con su respuesta.
- [Política de privacidad](${SITE_URL}/politicas/)

## Preguntas frecuentes
${FAQ.map((f) => `- ${f.q} ${f.a}`).join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
