import katex from 'katex';
// Small formatter for questions kept in a lesson's header: **bold**, $maths$, lists and paragraphs.
export const inline = (s: string) =>
  s.split(/(\$[^$]+\$)/).map((p) =>
    p.startsWith('$') && p.length > 2
      ? katex.renderToString(p.slice(1, -1), { throwOnError: true })
      : p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>'),
  ).join('');
export const md = (s: string) =>
  s.trim().split(/\n\s*\n/).map((b) => {
    const rows = b.split('\n').map((r) => r.trim());
    if (rows.every((r) => r.startsWith('- '))) return `<ul>${rows.map((r) => `<li>${inline(r.slice(2))}</li>`).join('')}</ul>`;
    if (/^\$\$.*\$\$$/s.test(b.trim())) return katex.renderToString(b.trim().slice(2, -2), { displayMode: true, throwOnError: true });
    return `<p>${inline(rows.join(' '))}</p>`;
  }).join('');
