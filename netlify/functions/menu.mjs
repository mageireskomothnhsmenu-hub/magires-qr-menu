
// Live menu: reads the shop's page on fagi.gr and returns it as JSON at /api/menu.
// The result is cached by Netlify for 5 minutes, so fagi.gr is not asked on every visit.
import { parseMenu } from './parse.mjs';

const FAGI = 'https://www.fagi.gr/komotini/eshops/mageireskomotinis/';

export default async () => {
  try {
    const res = await fetch(FAGI, { headers: { 'User-Agent': 'Mozilla/5.0 (QR menu Οι Μάγειρες της Κομοτηνής)', 'Accept-Language': 'el' } });
    if (!res.ok) throw new Error('fagi.gr answered ' + res.status);
    const categories = parseMenu(await res.text())
      .map(c => ({ ...c, items: c.items.filter(i => !i.unavailable) }))
      .filter(c => c.items.length);
    if (!categories.length) throw new Error('no products found on fagi.gr');
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens' }).format(new Date());
    return Response.json({ date, live: true, categories }, {
      headers: {
        'Cache-Control': 'public, max-age=60',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600'
      }
    });
  } catch (e) {
    return Response.json({ error: String(e.message || e) }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
};

export const config = { path: '/api/menu' };
