// Jednostavan render teksta iz CMS-a: **bold** i [tekst](url) -> HTML, uz escape.
// Poveznice: dopušteni samo http(s), mailto:, tel: i interne (/...) adrese —
// sve ostalo (npr. javascript:) ostaje običan tekst. Navodnici se escapaju
// da se iz URL-a ne može "iskočiti" u HTML atribut.
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/)/i;

export const fmtInline = (t) => (t || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) =>
    SAFE_URL.test(url) ? `<a href="${url}" target="_blank" rel="noopener">${text}</a>` : text);

// Tekst s praznim redovima -> niz HTML odlomaka.
export const paras = (t) => (t || '')
  .split(/\n\n+/)
  .map((p) => fmtInline(p.trim()))
  .filter(Boolean);
