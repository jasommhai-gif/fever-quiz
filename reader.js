'use strict';
// Lecture slides for a phone: one coloured block of the lecture slide = one page, swiped sideways.
// The PDF files are on the author's Google Drive (shared: anyone with the link can view)
// swipe: topics from slides.js with the same d; pdf: the file to download
const DECKS = [
  { year: '4th year', name: 'CNS infection', pdf: '1nAQBuwfIy55y282dtLQePAOSG5Tk5Adj', file: 'Lecture slides, update 2022' },
  { year: '4th year', name: 'Flipped fever', pdf: '1JNx9-N_kRTx0TDaIAROFbipIVXs3Zp3F', file: 'Lecture slides, update 2022' },
  { year: '4th year', name: 'Skill: staining procedure', pdf: '1y88A4TH8bNtatfUGdzE8DzyctzFkcAVU', file: 'Lecture slides, update 2022' },
  { year: '5th year', name: 'CNS infection', pdf: '1GTKmDbqLHCuCO52QOebJmKIfwZgvwJMO', file: 'Full lecture slides' },
  { year: '5th year', d: 'cns', name: 'CNS infection: 4 slides', pdf: '1-lYpMI4uSnVPh7J6ji5Mcx4zK9K-Qvwr', file: 'Lecture slides, short version' },
  { year: '5th year', d: 'fever', name: 'Management of fever: content', pdf: '1uCeGZfdSuGfhf0zS4b9PFCT-mXO-7fxc', file: 'Lecture slides, update 2026 (7 MB)' },
  { year: '5th year', name: 'Management of fever: Q&amp;A', pdf: '1K1KDrPFXLmODruu0LnZ8hR61TP15GAe5', file: 'Questions and answers' },
  { year: 'General ID', name: 'Management of fever: General ID', pdf: '1xy0lUPm3o1slm44ZVp9OhhotyiXSGb9i', file: 'Questions and answers, update 2026' },
];
const drive = g => `target="_blank" rel="noopener" href="https://drive.google.com/file/d/${g.pdf}/view?usp=sharing"`;
const CONT = '<span class="cont"> (continued)</span>';
let repage = null;

// lectures by year; in each year the slides to swipe are kept apart from the PDF files to download
function sList() {
  run = null; save();
  const count = g => SLIDES.filter(s => g.d && s.d === g.d).length;
  const year = y => { const all = DECKS.filter(g => g.year === y), read = all.filter(count);
    return `<section class="yr"><h2>${y}</h2>${read.length ? `<h3>Swipe to read here</h3>${read.map(g => `<button type="button" class="rd" data-d="${g.d}"><span><b>${g.name}</b><small>${count(g)} topics</small></span><i aria-hidden="true">›</i></button>`).join('')}` : ''}
    <h3>Download PDF</h3><ul class="pdfs">${all.map(g => `<li><a ${drive(g)}><span><b>${g.name}</b><small>${g.file}</small></span><i aria-hidden="true">↓</i></a></li>`).join('')}</ul></section>`; };
  show(`<div class="intro"><button type="button" class="main bk">‹ Back to the first page</button><h1 tabindex="-1">Lecture slides</h1>${[...new Set(DECKS.map(g => g.year))].map(year).join('')}
  <p class="sub">PDF files open in Google Drive.</p><button type="button" class="main bk">‹ Back to the first page</button></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  on('.rd', el => sDeck(el.dataset.d));
  on('.bk', home);
}

function sDeck(d) {
  const g = DECKS.find(x => x.d === d);
  show(`<div class="intro"><button type="button" class="main bk">‹ All lectures</button><h1 tabindex="-1">${g.name}</h1><p class="sub">Tap a topic, then swipe sideways.</p>
  <ul class="pdfs"><li><a ${drive(g)}><span><b>Download PDF</b><small>${g.file}</small></span><i aria-hidden="true">↓</i></a></li></ul>
  <ul class="list tops">${SLIDES.map((s, i) => s.d === d ? `<li><button type="button" data-i="${i}"><b>${s.n}</b><span>${esc(s.title)}</span></button></li>` : '').join('')}</ul>
  <button type="button" class="main bk">‹ All lectures</button></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  on('.tops button', el => sRead(+el.dataset.i));
  on('.bk', sList);
}

function sRead(k) {
  const s = SLIDES[k], more = d => SLIDES[k + d] && SLIDES[k + d].d === s.d;
  show(`<div class="deck"><div class="dh"><button type="button" id="list">Topics</button><i class="logo" role="img" aria-label="Hatyai Hospital"></i></div><h1 tabindex="-1">${esc(s.title)}</h1>
  <div class="sw" tabindex="0" aria-label="Slides, swipe sideways"></div>
  <div class="dn"><button type="button" class="plain" id="prev">Back</button><span role="status">1 / 1</span><button type="button" class="main" id="next">Next</button></div><p class="edu">For medical education only</p></div>`);
  const sw = app.querySelector('.sw'), at = () => Math.round(sw.scrollLeft / sw.clientWidth), prev = document.getElementById('prev'), next = document.getElementById('next');
  let shown = -1;
  const mark = () => {
    const i = at(), n = sw.children.length; if (i === shown) return; shown = i;
    app.querySelector('.dn span').textContent = `${i + 1} / ${n}`;
    prev.textContent = 'Back'; prev.disabled = !i && !more(-1);
    next.textContent = i < n - 1 ? 'Next' : more(1) ? 'Next topic' : 'All topics';
  };
  const go = i => sw.scrollTo({ left: i * sw.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const fill = () => { const f = sw.children.length > 1 ? at() / (sw.children.length - 1) : 0; sPages(s, sw); shown = -1; sw.scrollLeft = Math.round(f * (sw.children.length - 1)) * sw.clientWidth; mark();
    sw.querySelectorAll('img').forEach(im => im.addEventListener('click', () => { const z = zoom.querySelector('img'); z.src = im.src; z.alt = im.alt; zoom.showModal(); })); };
  fill(); repage = () => { if (sw.isConnected) fill(); };
  sw.addEventListener('scroll', mark, { passive: true });
  prev.addEventListener('click', () => at() ? go(at() - 1) : sRead(k - 1));
  next.addEventListener('click', () => at() < sw.children.length - 1 ? go(at() + 1) : more(1) ? sRead(k + 1) : sDeck(s.d));
  document.getElementById('list').addEventListener('click', () => sDeck(s.d));
  app.querySelector('h1').focus({ preventScroll: true });
}

// Fill the pages. A block that is too tall for the screen first gets smaller text, then is cut at a heading, list item or table row.
function sPages(s, sw) {
  sw.innerHTML = '';
  const page = (tone, size) => { const p = document.createElement('section'); p.className = 'pg ' + tone; p.style.fontSize = size + 'px'; sw.append(p); return p; };
  const Z = SIZES[fs], width = sw.clientWidth - 56, tall = sw.clientHeight * .4;
  // sizes are set before the photo loads; a table too wide for the screen becomes one small block per row
  const ready = root => {
    root.querySelectorAll('img').forEach(i => { const w = +i.getAttribute('width'), h = +i.getAttribute('height'); i.style.width = Math.floor(Math.min(w, width, tall * w / h)) + 'px'; });
    const box = page('', 17 * Z);
    root.querySelectorAll('table').forEach(t => {
      const c = t.cloneNode(true), fits = () => c.offsetWidth <= width + 1 && box.scrollWidth <= box.clientWidth + 1; box.replaceChildren(c);
      if (fits()) return;
      // five columns or more are there to be compared: try a tighter table first
      if (t.rows[0].cells.length > 4) { c.className = 'tight'; if (fits()) { t.className = 'tight'; return; } }
      // a cell that spans rows is repeated in each of them
      [...t.rows].forEach((x, y) => [...x.cells].forEach((d, i) => { for (let n = d.rowSpan - 1; n > 0; n--) { const e = d.cloneNode(true); e.removeAttribute('rowspan'); t.rows[y + n].insertBefore(e, t.rows[y + n].cells[i] || null); } d.removeAttribute('rowspan'); }));
      const rows = [...t.rows], heads = [...rows[0].cells].map(x => x.textContent);
      // the text of a cell is put in one box, because the cell is a grid
      t.className = 'stack'; rows.slice(1).forEach(x => [...x.cells].forEach((d, i) => { if (i) { d.dataset.l = heads[i] || ''; const w = document.createElement('span'); w.append(...d.childNodes); d.append(w); } }));
    });
    box.remove(); return root;
  };
  const over = p => p.scrollHeight > p.clientHeight + 1;
  s.cols.forEach(([tone, html], c) => {
    if (c === s.cols.length - 1) html += `<div class="end"><p class="tk">${s.key}</p><p class="ct">Source: ${s.cite}</p></div>`;
    const src = document.createElement('div'); src.innerHTML = html; ready(src);
    for (const size of [19, 18, 17, 16]) { const p = page(tone, size * Z); p.innerHTML = src.innerHTML; if (!over(p)) return; p.remove(); }
    // a photo stays with its caption and credit; other wrappers are opened
    const flat = e => [...e.childNodes].flatMap(n => n.nodeType !== 1 ? (n.textContent.trim() ? [n] : []) : n.tagName === 'DIV' && !n.className ? flat(n) : [n]);
    const parts = [];
    for (const n of flat(src)) {
      const last = parts[parts.length - 1], note = n.tagName === 'P' && /\b(vt|cr)\b/.test(n.className);
      if (n.tagName === 'IMG' && last && last.className === 'ph' && !last.querySelector('p')) { last.classList.add('two'); last.append(n); }
      else if (n.tagName === 'IMG') { const f = document.createElement('div'); f.className = 'ph'; f.append(n); parts.push(f); }
      else if (note && last && last.classList && last.classList.contains('ph')) last.append(n);
      else parts.push(n);
    }
    let p = page(tone, 17 * Z), h2 = null, h3 = null;
    const fresh = () => { p = page(tone, 17 * Z); const h = h3 || h2; if (h) { const t = h.cloneNode(true); if (!t.querySelector('.cont')) t.insertAdjacentHTML('beforeend', CONT); p.append(t); } };
    // a heading must not stay alone at the bottom of a page
    const loose = () => { const t = []; while (p.lastElementChild && /^H[23]$/.test(p.lastElementChild.tagName)) { t.unshift(p.lastElementChild); p.lastElementChild.remove(); } return t; };
    const put = el => {
      p.append(el);
      if (!over(p)) return;
      el.remove();
      const body = el.tagName === 'UL' ? el : el.tagName === 'TABLE' ? el.tBodies[0] : null, rows = body ? [...body.children] : [], head = el.tagName === 'TABLE' && rows[0] && rows[0].querySelector('th') ? rows.shift() : null;
      if (rows.length > 1) {
        const shell = () => { const e = el.cloneNode(false), b = body === el ? e : e.appendChild(document.createElement('tbody')); if (head) b.append(head.cloneNode(true)); p.append(e); return b; };
        let b = shell(), n = 0;
        for (const r of rows) { b.append(r); if (over(p)) { r.remove(); const holder = b === p.lastElementChild ? b : p.lastElementChild; if (!n) { holder.remove(); const t = loose(); if (p.children.length) { fresh(); if (t.length) { p.innerHTML = ''; p.append(...t); } } else p.append(...t); } else fresh(); b = shell(); b.append(r); n = 0; } n++; }
        return;
      }
      const t = loose();
      if (p.children.length) { fresh(); if (t.length) { p.innerHTML = ''; if (t[0].tagName === 'H3' && h2) { const x = h2.cloneNode(true); x.insertAdjacentHTML('beforeend', CONT); p.append(x); } p.append(...t); } } else p.append(...t);
      p.append(el);
    };
    for (const el of parts) { if (el.tagName === 'H2') { h2 = el.cloneNode(true); h3 = null; } if (el.tagName === 'H3') h3 = el.cloneNode(true); put(el); }
  });
  // very small screens: one last step down
  for (const p of sw.children) for (let f = 16 * Z; f >= 13 && over(p); f--) p.style.fontSize = f + 'px';
}
let rw = innerWidth, rh = innerHeight, rt = 0;
addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 40) return; rw = innerWidth; rh = innerHeight; clearTimeout(rt); rt = setTimeout(() => repage && repage(), 150); });
