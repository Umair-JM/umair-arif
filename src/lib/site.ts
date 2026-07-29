export const site = {
  name: 'Umair Arif',
  role: 'Luxury Menswear Consultant',
  location: 'Dubai, United Arab Emirates',
  locationShort: 'Dubai, UAE',
  // TODO: replace with a live address before launch
  email: 'hello@umairarif.com',
  linkedin: 'https://www.linkedin.com/in/umair-hussaini',
  instagram: 'https://www.instagram.com/',
  description:
    'Umair Arif is a luxury menswear consultant in Dubai. Nearly a decade advising executives and private clients on wardrobe strategy, fit, proportion and the craft behind well-made clothing.',
} as const;

/**
 * Prefixes a root-relative path with the configured base, so the same links
 * work whether the site is served from a domain root or a project subpath
 * (e.g. GitHub Pages at /umair-arif/). Collapses duplicate slashes.
 */
export const url = (path = '/') =>
  `/${import.meta.env.BASE_URL}/${path}`.replace(/\/{2,}/g, '/');

export const nav = [
  { label: 'Home',          href: '/' },
  { label: 'About',         href: '/about/' },
  { label: 'Case Studies',  href: '/case-studies/' },
  { label: 'Journal',       href: '/journal/' },
  { label: 'Consultation',  href: '/consultation/' },
  { label: 'Connect',       href: '/connect/' },
] as const;

/** ~200 wpm, rounded up, matching how the reading-time chips read on the cards. */
export const readingTime = (body: string) =>
  `${Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 200))} min read`;

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
