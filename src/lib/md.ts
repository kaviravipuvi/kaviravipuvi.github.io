import katex from 'katex';
// Small formatter for questions kept in a lesson's header: **bold**, *italic*, `code`, $maths$, \$ for a dollar sign, lists and paragraphs.
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const inline = (s: string) => {
  // Set maths and code aside first, so that bold text can contain them.
  const kept: string[] = [];
  const keep = (html: string) => `\uE000${kept.push(html) - 1}\uE001`;
  const text = s.replace(/\\\$|`([^`]+)`|\$((?:\\.|[^$\\])+)\$/g, (all, code, maths) => keep(all === '\\$' ? '$' : code !== undefined ? `<code>${escape(code)}</code>` : katex.renderToString(maths, { throwOnError: true })));
  return escape(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\uE000(\d+)\uE001/g, (_, i) => kept[+i]);
};
export const md = (s: string) =>
  s.trim().split(/\n\s*\n/).map((b) => {
    if (/^\$\$.*\$\$$/s.test(b.trim())) return katex.renderToString(b.trim().slice(2, -2), { displayMode: true, throwOnError: true });
    // Neighbouring rows of the same kind belong together: a paragraph, a list or a numbered list.
    const groups: { tag: string; rows: string[] }[] = [];
    for (const row of b.split('\n').map((r) => r.trim())) {
      const tag = row.startsWith('- ') ? 'ul' : /^\d+\. /.test(row) ? 'ol' : 'p';
      if (groups.at(-1)?.tag !== tag) groups.push({ tag, rows: [] });
      groups.at(-1)!.rows.push(row.replace(tag === 'ul' ? /^- / : tag === 'ol' ? /^\d+\. / : /^/, ''));
    }
    return groups.map(({ tag, rows }) => tag === 'p' ? `<p>${inline(rows.join(' '))}</p>` : `<${tag}>${rows.map((r) => `<li>${inline(r)}</li>`).join('')}</${tag}>`).join('');
  }).join('');
