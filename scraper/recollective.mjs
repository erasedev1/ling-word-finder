// Re-evaluate the "collective" tag on the shipped word list using the strict gloss check from build.mjs,
// without needing the full Merriam-Webster scrape. Needs data/wikt.jsonl (python3 scraper/wikt.py).
// A word keeps the tag if Wiktionary itself marks it collective, it's a term of venery, or a Wiktionary noun gloss
// names a group as its head noun. Plurals follow their base word.
import fs from 'node:fs';
const src = fs.readFileSync('scraper/build.mjs', 'utf8');
const GROUPGLOSS = new Function(src.match(/const GROUPHEAD[\s\S]*?const GROUPGLOSS = [^\n]*/)[0] + '\nreturn GROUPGLOSS;')();
const VENERY = new Set((fs.readFileSync('scraper/venery.js', 'utf8').split('`')[1] || '').split(/\s+/).filter(Boolean));
const keep = new Set();
const noun = new Set();
for (const l of fs.readFileSync('data/wikt.jsonl', 'utf8').split('\n').filter(Boolean)) {
  const d = JSON.parse(l);
  if (d.pos !== 'noun') continue;
  noun.add(d.w);
  if (d.tags.includes('collective') || d.cats.includes('Collectives') || (d.g || []).some(g => GROUPGLOSS.test(g))) keep.add(d.w);
}
const j = JSON.parse(fs.readFileSync('site/data/words.json', 'utf8'));
const ok = w => keep.has(w) || (VENERY.has(w) && noun.has(w));
const dropped = [];
for (const r of j.rows) {
  const t = r[6] ? r[6].split(',') : [];
  if (!t.includes('0')) continue;
  const w = r[4] && r[3] === 1 ? r[4] : r[0];
  if (ok(w)) continue;
  r[6] = t.filter(x => x !== '0').join(',');
  dropped.push(r[0]);
}
fs.writeFileSync('site/data/words.json', JSON.stringify(j));
fs.writeFileSync('site/data/words.js', 'window.WORDS=' + fs.readFileSync('site/data/words.json', 'utf8') + ';');
console.log('dropped', dropped.length, dropped.slice(0, 60).join(' '));
console.log('zooid dropped:', dropped.includes('zooid'), 'remaining collective:', j.rows.filter(r => (r[6] || '').split(',').includes('0')).length);
