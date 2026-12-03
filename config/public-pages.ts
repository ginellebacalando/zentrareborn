import { eventPackagePages, type EventPackageMediaKey } from './event-package-pages';

/**
 * The public pages that search engines and link previews should know: each has its own title,
 * description and share image (lib/page-metadata.ts), and app/sitemap.ts lists them. Private
 * pages opened from emailed links (payment, visit and photo pages) and the panels are left out.
 */
export type PublicPage = {
  path: string;
  /** Shown before " | Zion Events Place"; the home page uses the site title alone. */
  title: string | null;
  description: string;
  image?: { url: string; alt: string };
};

/**
 * What crawlers are asked to stay out of (app/robots.ts): the staff and developer panels, the API,
 * and the private pages opened from emailed links. This is a crawler rule, not navigation, so it
 * lives here with the page list instead of in the public route files (scripts/check-client-boundary.mjs).
 */
export const CRAWLER_PRIVATE_PATHS = [
  '/admin',
  '/developer',
  '/api/',
  '/booking/pay/',
  '/visit/manage/',
  '/photo/',
] as const;

/** Used when a page has no photo of its own: the venue's pool at sunset (home slideshow). */
export const DEFAULT_SHARE_IMAGE = {
  url: '/images/venue/zion-pool-sunset.webp',
  alt: 'The pool at Zion Events Place at sunset',
} as const;

const EVENT_PATHS: Record<EventPackageMediaKey, string> = {
  weddings: '/events/weddings',
  debuts: '/events/debuts',
  birthdays: '/events/birthdays',
  christening: '/events/christening',
  genderReveal: '/events/gender-reveal',
  christmasParty: '/events/christmas-party',
};

function eventPage(key: EventPackageMediaKey): PublicPage {
  const page = eventPackagePages[key];
  const [slide] = page.heroSlides;
  return {
    path: EVENT_PATHS[key],
    title: page.heroEyebrow,
    description: page.heroSubtitle,
    image: { url: slide.imageSrc, alt: slide.imageAlt },
  };
}

export const PUBLIC_PAGES = {
  home: {
    path: '/',
    title: null,
    description:
      'Weddings, debuts, christenings, birthdays and parties at Zion Events Place in San Pedro, Laguna: packages, open dates, online booking and ocular visits.',
  },
  weddings: eventPage('weddings'),
  debuts: eventPage('debuts'),
  birthdays: eventPage('birthdays'),
  christening: eventPage('christening'),
  genderReveal: eventPage('genderReveal'),
  christmasParty: eventPage('christmasParty'),
  gallery: {
    path: '/gallery',
    title: 'Gallery',
    description:
      'Photos of weddings, debuts, christenings and other celebrations held at Zion Events Place.',
  },
  about: {
    path: '/about',
    title: 'About Us',
    description:
      'The story of Zion Events Place, an events venue in San Pedro, Laguna, and the team behind your celebration.',
  },
  facilities: {
    path: '/facilities',
    title: 'Facilities',
    description:
      'Explore the indoor and outdoor event spaces available at Zion Events Place in San Pedro, Laguna.',
  },
  testimonies: {
    path: '/testimonies',
    title: 'Client Testimonies',
    description:
      'Read real experiences from clients who celebrated their special events with Zion Events Place.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Us',
    description:
      'Visit, call or message Zion Events Place in San Pedro, Laguna. Send an inquiry and our team will get back to you.',
  },
  faq: {
    path: '/faq',
    title: 'FAQ',
    description:
      'Answers to common questions about booking, payments, food, setup and policies at Zion Events Place.',
  },
  booking: {
    path: '/booking',
    title: 'Book Your Event',
    description:
      'Send a booking request to Zion Events Place: choose your event, date and package, and our team will confirm the details with you.',
  },
  visit: {
    path: '/visit',
    title: 'Schedule an Ocular Visit',
    description:
      'Choose a day and time to see Zion Events Place in person. You get a confirmation email with a calendar invitation right away.',
  },
  findPayment: {
    path: '/booking/pay',
    title: 'Find My Payment Page',
    description:
      'Get the link to your private Zion Events Place payment page by email: enter your booking reference and the email you used.',
  },
  terms: {
    path: '/terms',
    title: 'Terms & Conditions',
    description: 'The terms and conditions for booking and holding an event at Zion Events Place.',
  },
  policies: {
    path: '/policies',
    title: 'Event Policies',
    description: 'The event and venue policies that apply to every booking at Zion Events Place.',
  },
  rules: {
    path: '/rules',
    title: 'House Rules',
    description:
      'House rules for guests and suppliers at Zion Events Place, including venue care, safety and pool use.',
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy Policy',
    description: 'How Zion Events Place collects, uses and protects your personal data.',
  },
} as const satisfies Record<string, PublicPage>;

export type PublicPageKey = keyof typeof PUBLIC_PAGES;
