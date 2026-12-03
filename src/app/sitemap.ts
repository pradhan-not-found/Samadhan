import type { MetadataRoute } from 'next';

const PUBLIC_ROUTES = ['', '/login', '/signup', '/contact', '/terms', '/privacy'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  return PUBLIC_ROUTES.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: 'monthly',
    priority: path === '' ? 1 : 0.5,
  }));
}
