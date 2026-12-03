// Jednostavan sitemap.xml (bez dodatne ovisnosti): statične stranice + sve novosti.
import { getCollection } from 'astro:content';

const SITE = 'https://audio.hr';
const stranice = ['/', '/usluge/', '/ordinacije/', '/novosti/', '/tim/', '/o-nama/', '/pravila-privatnosti/'];

export async function GET() {
  const novosti = await getCollection('novosti');
  const urls = [
    ...stranice.map((p) => ({ loc: SITE + p })),
    ...novosti.map((n) => ({
      loc: `${SITE}/novosti/${n.id}/`,
      lastmod: n.data.date.toISOString().slice(0, 10),
    })),
  ];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
