import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const SITE_URL = 'https://about-aarizshadman.vercel.app';

/**
 * Public, indexable routes for the site.
 * Add new public routes here as the application grows; private/noindex routes are excluded.
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    changefreq: 'weekly',
    priority: '1.0',
  },
];

function getLastModDate() {
  try {
    const gitDate = execSync('git log -1 --format=%cs', { encoding: 'utf8' }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(gitDate)) {
      return gitDate;
    }
  } catch {
    // Fallback to current date if git metadata is unavailable (e.g. shallow CI)
  }
  return new Date().toISOString().slice(0, 10);
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const lastmod = getLastModDate();

const urlEntries = PUBLIC_ROUTES.map((route) => {
  const loc = `${SITE_URL}${route.path}`;
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${route.changefreq}</changefreq>`,
    `    <priority>${route.priority}</priority>`,
    '  </url>',
  ].join('\n');
}).join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

const outPath = path.resolve('public', 'sitemap.xml');
fs.writeFileSync(outPath, sitemapXml, 'utf8');
console.log(`Generated sitemap.xml with ${PUBLIC_ROUTES.length} URL(s) (lastmod: ${lastmod})`);
