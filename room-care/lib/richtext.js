// Keeps only simple formatting from the daily log editor: bold, italic, highlight, lists and line breaks.
// Every other tag and every attribute is removed, so nothing that runs code can be saved.
const KEEP = { b: 'b', strong: 'b', i: 'i', em: 'i', mark: 'mark', ul: 'ul', ol: 'ol', li: 'li', br: 'br', div: 'div', p: 'div' };

export function cleanHtml(input, max = 20000) {
  const s = String(input ?? '').replace(/\u0000/g, '').slice(0, max * 2);
  let out = '';
  for (const part of s.split(/(<[^>]*>)/)) {
    if (!part) continue;
    const m = part.match(/^<\s*(\/)?\s*([a-z]+)\b[^>]*>$/i);
    if (m) {
      const t = KEEP[m[2].toLowerCase()];
      if (t) out += t === 'br' ? (m[1] ? '' : '<br>') : `<${m[1] ? '/' : ''}${t}>`;
      continue;
    }
    if (part[0] === '<') continue;
    out += part.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&(?!(amp|lt|gt|quot|nbsp|#\d+|#x[0-9a-f]+);)/gi, '&amp;');
  }
  return out.slice(0, max);
}
