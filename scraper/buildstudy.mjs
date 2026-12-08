// scraper/study.txt -> site/study-data.js (window.STUDY). Run checkstudy.mjs first.
import fs from 'node:fs';
const cats = [];
let cat = null, grp = null;
for (const l of fs.readFileSync('scraper/study.txt', 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('# ')) continue;
  if (l.startsWith('## ')) { const [id, title, blurb] = l.slice(3).split('|').map(s => s.trim()); cat = { id, title, blurb, groups: [] }; grp = null; cats.push(cat); continue; }
  if (l.startsWith('### ')) { grp = { name: l.slice(4).trim(), words: [] }; cat.groups.push(grp); continue; }
  if (!grp) { grp = { name: '', words: [] }; cat.groups.push(grp); }
  const [w, ...h] = l.split('|');
  grp.words.push(h.length ? [w.trim(), h.join('|').trim()] : [w.trim()]);
}
fs.writeFileSync('site/study-data.js', 'window.STUDY=' + JSON.stringify(cats) + ';\n');
console.log(cats.length, 'categories,', cats.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.words.length, 0), 0), 'words');
