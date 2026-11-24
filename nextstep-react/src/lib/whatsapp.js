// Single source of truth for the WhatsApp contact link.
// The prefilled message tells Marcos the lead came from the website,
// so he can log the source in his sheet without asking.

export const WHATSAPP_NUMBER = '5491124011312';

const DEFAULT_MESSAGE =
  'Hola Marcos, te escribo desde la web next-step.com.ar. Quiero consultar por el estudio de la pisada.';

export function whatsappUrl(message = DEFAULT_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
