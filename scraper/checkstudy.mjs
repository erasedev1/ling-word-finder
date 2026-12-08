// Validate scraper/study.txt against site/data/words.json: every word must exist, be 4-10 letters and not be flagged
// obsolete/slang/vulgar/abbreviation. Also prints duplicates within a group. Exits 1 on problems.
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('site/data/words.json', 'utf8'));
const byW = new Map(j.rows.map(r => [r[0], r]));
let bad = 0, cat = '';
const seen = new Set();
for (const l of fs.readFileSync('scraper/study.txt', 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('# ')) continue;
  if (l.startsWith('## ')) { cat = l.slice(3).split('|')[0].trim(); seen.clear(); continue; }
  if (l.startsWith('### ')) { seen.clear(); continue; }
  const w = l.split('|')[0].trim();
  const r = byW.get(w); const why = [];
  if (!r) why.push('not in word list');
  else { if (r[2] & (1 | 4 | 8 | 32)) why.push('flagged obsolete/slang/vulgar/abbr'); }
  if (w.length < 4 || w.length > 10) why.push('length ' + w.length);
  if (seen.has(w)) why.push('duplicate');
  seen.add(w);
  if (why.length) { bad++; console.log(cat.padEnd(14), w.padEnd(14), why.join(', ')); }
}
console.log(bad ? bad + ' problems' : 'all study words valid');
process.exit(bad ? 1 : 0);
