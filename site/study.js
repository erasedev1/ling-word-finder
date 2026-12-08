// Study lists: hand-picked niche words per category (data in study-data.js, source in scraper/study.txt).
(function () {
  const $ = id => document.getElementById(id);
  const nav = $('studyNav'), body = $('studyBody');
  if (!nav || !window.STUDY) return;
  let cur = window.STUDY[0].id, hide = false, filter = '';
  const total = c => c.groups.reduce((n, g) => n + g.words.length, 0);
  function render() {
    nav.innerHTML = '';
    for (const c of window.STUDY) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (c.id === cur ? ' on' : '');
      b.textContent = c.title.replace(/^Must contain /, 'Must contain ').replace(/ \(.*\)$/, '');
      b.onclick = () => { cur = c.id; render(); };
      nav.append(b);
    }
    const c = window.STUDY.find(x => x.id === cur);
    body.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = c.title + ' (' + total(c) + ')'; body.append(h);
    const p = document.createElement('p'); p.className = 'note'; p.textContent = c.blurb; body.append(p);
    for (const g of c.groups) {
      if (g.name) { const h3 = document.createElement('h3'); h3.textContent = g.name; body.append(h3); }
      const box = document.createElement('div'); box.className = 'study-words';
      for (const [w, hint] of g.words) {
        const a = document.createElement('a'); a.className = 'w'; a.target = '_blank'; a.rel = 'noopener';
        a.href = 'https://unabridged.merriam-webster.com/unabridged/' + encodeURIComponent(w);
        a.innerHTML = '<b></b>' + (hint ? '<small></small>' : '');
        a.firstChild.textContent = w;
        if (hint) { const s = a.querySelector('small'); s.textContent = hint; s.className = 'hint-txt' + (hide ? ' hid' : ''); }
        box.append(a);
      }
      body.append(box);
    }
  }
  $('studyHide').onchange = e => { hide = e.target.checked; render(); };
  render();
})();
