// Reads the fagi.gr shop page HTML and returns the menu as plain data.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' };
const text = s => s.replace(/<[^>]*>/g, ' ')
  .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m))
  .replace(/\s+/g, ' ').trim();

export function parseMenu(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  const parts = html.split(/<div[^>]*class="panel menu-item"/).slice(1);
  const categories = [];
  for (const part of parts) {
    const name = text((part.match(/class="category-collapse-link"[^>]*>([\s\S]*?)<\/a>/) || [])[1] || '');
    if (!name) continue;
    const noteM = part.match(/class="products-category-description"[^>]*>([\s\S]*?)<\/div>/);
    const note = noteM ? text(noteM[1]) : '';
    const items = [];
    for (const cell of part.split(/class="col-xs-12 col-md-6 product-cell/).slice(1)) {
      const nm = text((cell.match(/class="product-name-span"[^>]*>([\s\S]*?)<\/span>/) || [])[1] || '');
      if (!nm) continue;
      const pr = (text((cell.match(/class="price[^"]*"[^>]*>([\s\S]*?)<\/span>/) || [])[1] || '').match(/[\d]+[.,]\d{2}/) || [''])[0].replace(',', '.');
      const img = (cell.match(/class="product-image"[^>]*>\s*<img[^>]*?(?:data-src|src)="(https:\/\/images\.fagi\.gr\/[^"]+)"/) || [])[1] || '';
      const unavailable = /ΜΗ ΔΙΑΘΕΣΙΜΟ/i.test(text(cell));
      items.push({ name: nm, price: pr, img, unavailable });
    }
    categories.push({ name, note, items });
  }
  return categories;
}
