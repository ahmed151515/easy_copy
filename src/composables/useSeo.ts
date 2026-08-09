/**
 * useSeo — per-page SEO composable for Easy Copy
 *
 * Call this once at the top of each view's <script setup> block.
 * It reactively updates <title>, <meta>, OG, Twitter, canonical,
 * noindex, and the JSON-LD <script> block in <head>.
 */

const BASE_URL = 'https://easy-copy.pages.dev';
const SITE_NAME = 'Easy Copy';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.png`;
const DEFAULT_OG_IMAGE_ALT = 'Easy Copy — Zero-Login Ephemeral File & Note Transfers';

export interface SeoOptions {
  /** Page <title>. Will be suffixed with " — Easy Copy" unless suppressSuffix is true. */
  title: string;
  /** Short suffix override. Set to empty string to use a custom full title. */
  suppressSuffix?: boolean;
  /** Meta description (150–160 chars recommended). */
  description: string;
  /** Canonical path, e.g. "/sessions/create". Defaults to current pathname. */
  canonicalPath?: string;
  /** OG/Twitter image URL. Defaults to the global og-image.png. */
  ogImage?: string;
  /** Alt text for OG image. */
  ogImageAlt?: string;
  /** If true, adds <meta name="robots" content="noindex, nofollow">. */
  noindex?: boolean;
  /** Optional JSON-LD object(s) to inject into <head>. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeMeta(name: string, attr: 'name' | 'property' = 'name') {
  const el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (el) el.remove();
}

function setJsonLd(data: Record<string, unknown> | Record<string, unknown>[]) {
  // Remove any existing injected LD+JSON block (identified by our data-seo attr)
  const existing = document.head.querySelector('script[type="application/ld+json"][data-seo]');
  if (existing) existing.remove();

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-seo', 'true');
  script.textContent = JSON.stringify(Array.isArray(data) ? data : data);
  document.head.appendChild(script);
}

// ─── Main composable ──────────────────────────────────────────────────────────

export function useSeo(options: SeoOptions): void {
  const {
    title,
    suppressSuffix = false,
    description,
    canonicalPath,
    ogImage = DEFAULT_OG_IMAGE,
    ogImageAlt = DEFAULT_OG_IMAGE_ALT,
    noindex = false,
    jsonLd,
  } = options;

  const fullTitle = suppressSuffix ? title : `${title} — ${SITE_NAME}`;
  const canonical = `${BASE_URL}${canonicalPath ?? window.location.pathname}`;

  // ── Title ──────────────────────────────────────────────────────────────────
  document.title = fullTitle;

  // ── Meta description ───────────────────────────────────────────────────────
  setMeta('description', description);

  // ── Robots ─────────────────────────────────────────────────────────────────
  if (noindex) {
    setMeta('robots', 'noindex, nofollow');
  } else {
    setMeta('robots', 'index, follow');
  }

  // ── Canonical ──────────────────────────────────────────────────────────────
  setLink('canonical', canonical);

  // ── Open Graph ─────────────────────────────────────────────────────────────
  setMeta('og:title', fullTitle, 'property');
  setMeta('og:description', description, 'property');
  setMeta('og:url', canonical, 'property');
  setMeta('og:image', ogImage, 'property');
  setMeta('og:image:type', ogImage.endsWith('.png') ? 'image/png' : 'image/jpeg', 'property');
  setMeta('og:image:width', '1200', 'property');
  setMeta('og:image:height', '630', 'property');
  setMeta('og:image:alt', ogImageAlt, 'property');
  setMeta('og:site_name', SITE_NAME, 'property');
  setMeta('og:type', 'website', 'property');

  // ── Twitter / X ────────────────────────────────────────────────────────────
  setMeta('twitter:title', fullTitle);
  setMeta('twitter:description', description);
  setMeta('twitter:image', ogImage);
  setMeta('twitter:image:alt', ogImageAlt);
  setMeta('twitter:card', 'summary_large_image');

  // ── JSON-LD ────────────────────────────────────────────────────────────────
  if (jsonLd) {
    setJsonLd(jsonLd);
  }
}

// ─── Pre-built JSON-LD schemas ────────────────────────────────────────────────

/** Base WebApplication schema shared across all pages. */
export const webApplicationSchema: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: BASE_URL,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'All',
  browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  description:
    'Zero-login, zero-install temporary file and note transfers between devices with automatic session expungement.',
};

/** FAQ schema for the home page. */
export const homeFaqSchema: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Do I need to create an account to use Easy Copy?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Easy Copy requires no email, no account, and no sign-up. You create a temporary session with a name and password, then join it from another device.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long does a session last?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sessions last 15, 30, or 60 minutes — your choice when creating the session. Once expired, all files, notes, and database records are automatically and permanently deleted.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is Easy Copy free to use?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, Easy Copy is completely free. No subscriptions, no paid tiers.',
      },
    },
    {
      '@type': 'Question',
      name: 'What are the file and note limits?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Each session can hold up to 100 MB of files (50 MB each) and up to 5 text notes.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is my data private?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. No personal data is collected, and session credentials are never stored in persistent cookies. Data lives only in the session window and is fully purged on expiry.',
      },
    },
  ],
};

/** BreadcrumbList helper. */
export function breadcrumbSchema(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${BASE_URL}${item.path}`,
    })),
  };
}
