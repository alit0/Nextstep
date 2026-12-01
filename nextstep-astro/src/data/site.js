// Business facts used across the site: one place to change an address, a price or a day.
// Source: Marcos' answers (relevamiento 2026-11-24) and Ale's confirmations (2026-11-27).

export const SITE_URL = 'https://next-step.com.ar';

export const business = {
  name: 'Next Step',
  legalName: 'Next Step – Plantillas a medida y estudio de la pisada',
  // Marcos holds two degrees (Lic. en Kinesiología y Fisiatría, Lic. en Terapia Física);
  // he chose the shorter, better-known one for the site (2026-11-28).
  professional: 'Marcos Villarreal, licenciado en kinesiología',
  yearsOfExperience: 14,
  email: 'plantillasnextstep@gmail.com',
  phoneDisplay: '+54 11 2401-1312',
  phoneE164: '+5491124011312',
  whatsappNumber: '5491124011312',
  address: {
    street: 'Colón 365, planta alta',
    city: 'Belén de Escobar',
    region: 'Buenos Aires',
    postalCode: 'B1625',
    country: 'AR',
    entrance: 'Entrás por la puerta de vidrio de AZ Odontología, al lado de Gastroenterología Norte.',
  },
  // Coordinates of Colón 365 as Google Maps shows them.
  geo: { lat: -34.350036, lng: -58.7927953 },
  days: 'Días de atención: jueves, mañana y tarde.',
  // Same hours as the Google Business Profile (Saturday removed 2026-11-28, Marcos' request).
  openingHours: { dayOfWeek: 'Thursday', opens: '09:00', closes: '18:30' },
  otherDays: '¿No podés ese día? Escribinos: nos podemos organizar para otro día o ir a tu domicilio con el escáner.',
  areaServed: ['Escobar', 'Garín', 'Maschwitz', 'Pilar', 'Campana', 'CABA'],
  social: {
    instagram: 'https://www.instagram.com/nextsteep',
    facebook: 'https://www.facebook.com/nextstep.arg',
  },
  rating: { value: '4,7', countLabel: 'más de 80 reseñas' },
  // Official Google Business Profile links, taken from the profile manager (2026-11-28).
  // Profile: opens the listing in Maps. Review: opens the "write a review" dialog.
  googleReviewsUrl: 'https://g.page/r/CfqO54unxBOyEBM',
  googleWriteReviewUrl: 'https://g.page/r/CfqO54unxBOyEBM/review',
  mapEmbedUrl: 'https://maps.google.com/maps?q=Col%C3%B3n%20365%2C%20Bel%C3%A9n%20de%20Escobar&z=16&output=embed',
};

// "vi la web" lets Marcos tell web leads apart from Instagram ones in WhatsApp.
export const BOOKING_MESSAGE = 'Hola Marcos, vi la web y quiero pedir un turno';

export function whatsappUrl(message = BOOKING_MESSAGE) {
  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const nav = [
  { href: '#dolores', label: 'Qué te duele' },
  { href: '#estudio', label: 'El estudio' },
  { href: '#plantilla', label: 'La plantilla', mobileOnly: true },
  { href: '#precios', label: 'Precios' },
  { href: '#preguntas', label: 'Preguntas' },
  { href: '#turnos', label: 'Turnos' },
];
