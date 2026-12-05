import site from '../data/site.json';
import team from '../data/team.json';

export const orgId = (origin) => `${origin}/#organization`;
export const siteId = (origin) => `${origin}/#website`;
export const personId = (origin, id) => `${origin}/editorial-team/#${id}`;

export function personNode(origin, m) {
  return {
    '@type': 'Person',
    '@id': personId(origin, m.id),
    name: m.name,
    jobTitle: m.role,
    description: m.shortBio,
    url: personId(origin, m.id),
    ...(m.expertise ? { knowsAbout: m.expertise } : {}),
    worksFor: { '@id': orgId(origin) }
  };
}

export function orgNode(origin) {
  const founder = team.find((m) => m.id === 'niraj-sidar');
  const c = site.contact;
  return {
    '@type': 'Organization',
    '@id': orgId(origin),
    name: site.name,
    url: `${origin}/`,
    logo: { '@type': 'ImageObject', url: `${origin}/logo-512.png`, width: 512, height: 512 },
    email: c.email,
    telephone: c.phoneTel,
    address: {
      '@type': 'PostalAddress',
      addressLocality: c.city,
      addressRegion: c.region,
      addressCountry: c.country
    },
    founder: { '@type': 'Person', name: founder.name, jobTitle: founder.role },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: c.email,
      telephone: c.phoneTel,
      areaServed: 'IN',
      availableLanguage: ['Hindi', 'English']
    }
  };
}

export function breadcrumbNode(origin, items) {
  const last = items[items.length - 1];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${origin}${last.path}#breadcrumb`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${origin}${it.path}`
    }))
  };
}
