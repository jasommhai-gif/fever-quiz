'use strict';
const LIMIT = 120;            // seconds for each question
const FIRST = 50;             // General ID questions 1-50 are the year-5 set
const EXAMS = {
  // the 50 questions chosen for teaching, never shuffled: first choice in Live class, and a set inside General ID
  y5: { name: '5th year: Management of fever', about: 'Questions 1–50 in the same order as the slides', list: QUESTIONS.slice(0, FIRST), fix: true },
  gen: { name: 'General ID', about: 'Management of fever', list: QUESTIONS },
  ie: { name: 'Infective endocarditis', about: 'Prophylaxis, diagnosis, medical and surgical care', list: IE_QUESTIONS },   // numbered from 1001
};
const KEY = 'fever-quiz-v2';
const app = document.getElementById('app'), zoom = document.getElementById('zoom');
const byN = new Map([...QUESTIONS, ...IE_QUESTIONS].map(q => [q.n, q]));
const examOf = n => EXAMS[n > 1000 ? 'ie' : 'gen'];
let run = null;               // {items:[{n,perm,pick,res}], at, end, all: question numbers of the whole round}
let selected = null, ticker = 0;

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const save = () => { try { run ? localStorage.setItem(KEY, JSON.stringify(run)) : localStorage.removeItem(KEY); } catch (e) {} };
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const score = () => run.items.filter(i => i.res === 'ok').length;
const show = html => { clearInterval(ticker); app.innerHTML = html; sizer(); scrollTo(0, 0); };

// text size: A- and A+ on every page, kept for the next visit
const SIZES = [.88, 1, 1.15, 1.3, 1.5], FKEY = 'fever-quiz-text';
let fs = 1;
try { const v = parseInt(localStorage.getItem(FKEY), 10); if (SIZES[v]) fs = v; } catch (e) {}
function textSize(step) {
  fs = Math.min(SIZES.length - 1, Math.max(0, fs + step));
  if (step) try { localStorage.setItem(FKEY, fs); } catch (e) {}
  document.documentElement.style.setProperty('--fs', SIZES[fs]);
  document.documentElement.classList.toggle('big', SIZES[fs] >= 1.3 || (fs > 1 && innerWidth < 360));
  app.querySelectorAll('.ts button').forEach((b, i) => { b.disabled = fs === (i ? SIZES.length - 1 : 0); });
  fitTables();
  if (step && repage) repage();
}
// a table wider than the screen gets smaller text until it fits
function fitTables() {
  app.querySelectorAll('table').forEach(t => {
    if (t.closest('.wide,.sw') || !t.offsetWidth) return;
    t.style.fontSize = '';
    const box = getComputedStyle(t.parentElement), room = t.parentElement.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight) + 1;
    for (let f = parseFloat(getComputedStyle(t).fontSize); f > 12 && t.offsetWidth > room;) t.style.fontSize = (f -= .5) + 'px';
  });
}
app.addEventListener('toggle', fitTables, true);
addEventListener('resize', fitTables);
addEventListener('hashchange', () => cBoot());
function sizer() {
  const d = document.createElement('div'); d.className = 'ts'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Text size');
  d.innerHTML = '<button type="button" aria-label="Smaller text">A−</button><button type="button" aria-label="Larger text">A+</button>';
  d.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => textSize(i ? 1 : -1)));
  const track = app.querySelector('.track'), r = app.querySelector('.bar .r'), logo = app.querySelector('.dh .logo'), h1 = app.querySelector('h1');
  if (track) { const w = document.createElement('div'); w.className = 'tr'; track.replaceWith(w); w.append(track, d); }
  else if (r) r.append(d); else if (logo) logo.before(d); else if (h1) h1.after(d);
  textSize(0);
}
const on = (sel, fn) => app.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));

// fix: questions and choices stay in the order of the printed book
function start(ns, all = ns, fix = !!(run && run.fix)) {
  run = { all, fix, items: (fix ? ns : shuffle(ns)).map(n => ({ n, perm: fix ? [0, 1, 2, 3, 4] : shuffle([0, 1, 2, 3, 4]), pick: null, res: null })), at: 0, end: 0 };
  ask();
}

function home() {
  run = null; save();
  show(`<div class="intro"><h1 tabindex="-1">ID Clinic: Case Vignettes</h1><p class="sub">Choose an exam, or read the slides.</p><div class="exams">${Object.entries(EXAMS).filter(([k]) => k !== 'y5').map(([k, e]) => `<button type="button" class="exam" data-k="${k}"><b>${e.name}</b><span>${e.about}</span><small>${e.list.length} questions</small></button>`).join('')}<button type="button" class="exam" data-k="vac"><b>Vaccine self-test</b><span>Which vaccines does this patient need?</span><small>Random patients</small></button><button type="button" class="exam" data-k="sl"><b>Lecture slides</b><span>Key points, swipe to read</span><small>${SLIDES.length} topics</small></button><button type="button" class="exam" data-k="abx"><b>Empiric antibiotic</b><span>Chance of coverage from hospital cultures, and drug choices</span><small>Prototype</small></button>${cUrl() ? '<button type="button" class="exam" data-k="live"><b>Live class</b><span>Answer A–E together and see the class summary</span></button>' : ''}</div>
  <div class="notice"><p lang="th"><b>ใช้เพื่อการเรียนการสอนเท่านั้น</b></p><p>Images belong to their original authors and are used under the licence shown with each one. <button type="button" class="link" id="credits">Image credits</button></p></div></div>`);
  on('.exam', el => el.dataset.k === 'abx' ? location.assign('empiric/') : el.dataset.k === 'live' ? cHome() : el.dataset.k === 'vac' ? vMenu() : el.dataset.k === 'sl' ? sList() : setup(EXAMS[el.dataset.k]));
  document.getElementById('credits').addEventListener('click', credits);
}

// every image with its source; no diagnosis here, so the list gives no answers away
function credits() {
  const imgs = [...byN.values()].filter(q => q.img);
  show(`<div class="intro"><h1 tabindex="-1">Image credits</h1><p class="sub">${imgs.length} images, listed by question number. For teaching and learning only.</p>
  <ul class="cred">${imgs.map(q => `<li><b>${examOf(q.n).name}, question ${q.n}</b>${esc(q.cap)}<br>${credit(q.credit)}</li>`).join('')}</ul>
  <button type="button" class="plain" id="back">Back to the exam list</button></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  document.getElementById('back').addEventListener('click', home);
}

function setup(exam) {
  const total = exam.list.length, split = exam === EXAMS.gen, sizes = [10, 20, 50].filter(n => n < total);
  const radio = (name, v, label, small, on) => `<label><input type="radio" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${label}${small ? `<small>${small}</small>` : ''}</span></label>`;
  show(`<div class="intro"><h1 tabindex="-1">${exam.name}</h1><p class="sub">${exam.about}</p>
  <form>${split ? `<fieldset><legend>Question set</legend><div class="pick">${radio('set', 'all', 'All questions', `1–${total}, random order`, true)}${radio('set', 'first', '5th year', `1–${FIRST}, same order as the slides`)}</div></fieldset>` : ''}
  ${sizes.length ? `<fieldset><legend>How many?</legend><div class="pick row">${sizes.map((n, i) => radio('num', n, n, '', !i)).join('')}${radio('num', 0, split ? 'All' : `All ${total}`)}</div></fieldset>` : `<p class="sub">${total} questions</p>`}
  <ul class="rules"><li>${LIMIT} seconds for each question. When time runs out, the answer is shown and you get no point.</li><li>Questions and choices come in random order${split ? ', except in the 5th year set' : ''}.</li><li>Choose an answer, then tap Submit answer. You can change it until you submit.</li><li>One point for each correct answer.</li></ul>
  <button class="main">Start</button><button type="button" class="plain" id="back">Choose another exam</button></form></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  document.getElementById('back').addEventListener('click', home);
  app.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target), fix = f.get('set') === 'first', pool = (fix ? EXAMS.y5 : exam).list.map(q => q.n);
    const ns = (fix ? pool : shuffle(pool)).slice(0, +f.get('num') || pool.length);
    start(ns, ns, fix);
  });
}

const bar = timer => `<div class="bar"><div class="r"><span>Question ${run.at + 1} of ${run.items.length}</span>${timer ? '<span class="t" role="timer"></span>' : ''}<span class="s">Score ${score()} / ${run.items.length}</span></div>${timer ? '<div class="track"><i></i></div>' : ''}</div>`;
function caseHtml(q) {
  const ref = q.labs && q.cols[1] === 'Reference';
  return `<p>${esc(q.stem)}</p>` +
    (q.img ? `<figure><button type="button" class="pic" aria-label="Enlarge image: ${esc(q.cap)}"><img src="${q.img}" width="${q.w}" height="${q.h}" alt="${esc(q.cap)}"></button><figcaption>${esc(q.cap)}. Tap to enlarge. The image credit is shown with the answer.</figcaption></figure>` : '') +
    (q.labs ? `<table><thead><tr><th>Laboratory</th><th>${esc(q.cols[0])}</th><th>${esc(q.cols[1])}</th></tr></thead><tbody>${q.labs.map(([a, x, y]) => `<tr><td>${esc(a)}</td>${ref ? `<td><b>${esc(x)}</b></td><td>${esc(y)}</td>` : `<td>${esc(x)}</td><td><b>${esc(y)}</b></td>`}</tr>`).join('')}</tbody></table>` : '');
}
const zoomable = () => on('.pic', el => { const s = el.querySelector('img'), z = zoom.querySelector('img'); z.src = s.src; z.alt = s.alt; zoom.showModal(); });

function ask(resume) {
  const it = run.items[run.at], q = byN.get(it.n);
  selected = null;
  if (!resume) run.end = Date.now() + LIMIT * 1000;
  save();
  show(bar(true) + caseHtml(q) + `${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}<ul class="opts">${it.perm.map((o, i) => `<li><button type="button" class="opt" aria-pressed="false" data-o="${o}"><b>${'ABCDE'[i]}</b><span>${esc(q.opts[o][0])}</span></button></li>`).join('')}</ul>
  ${leave()}<div class="foot"><button type="button" class="main" id="go" disabled>Choose an answer</button></div>`);
  zoomable();
  // choose, then submit: a tap made while scrolling must not answer the question
  const go = document.getElementById('go');
  on('.opt', el => {
    selected = +el.dataset.o;
    app.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', b === el));
    go.disabled = false; go.textContent = 'Submit answer';
  });
  go.addEventListener('click', () => { if (selected !== null) finish(Date.now() >= run.end ? null : selected); });
  leaveTaps();
  const next = run.items[run.at + 1], ni = next && byN.get(next.n).img;
  if (ni) new Image().src = ni;
  clock(() => finish(null));
}

function clock(end, limit = LIMIT) {
  const box = app.querySelector('.bar'), t = box.querySelector('.t'), i = box.querySelector('i');
  const tick = () => {
    // a clock set back must not give extra time
    const left = Math.min(limit, Math.max(0, (run.end - Date.now()) / 1000)), s = Math.ceil(left);
    t.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    i.style.transform = `scaleX(${left / limit})`;
    box.classList.toggle('low', s <= 20);
    if (left <= 0) end();
  };
  ticker = setInterval(tick, 250); tick();
}

const two = (a, b) => `${a}<small>${b}</small>`;
const leave = () => `<div class="leave"><button type="button" class="plain" id="restart">${two('Restart', 'Score goes back to 0')}</button><button type="button" class="plain" id="quit">${run.items.some(i => i.res) ? two('Finish now', 'Stop and see my score') : two('Leave', 'Back to the exam list')}</button></div>`;
function leaveTaps(again = () => start(run.all || run.items.map(i => i.n)), end = result, out = home) {
  // the first tap asks, the second tap acts
  const sure = (id, html, fn) => { const el = document.getElementById(id); el.addEventListener('click', () => {
    if (el.classList.contains('sure')) return fn();
    el.classList.add('sure'); el.innerHTML = html;
  }); };
  const none = !run.items.some(i => i.res);
  sure('restart', two('Tap again', 'to restart from 0'), again);
  // finishes early: unanswered questions are left out of the score
  sure('quit', two('Tap again', none ? 'to leave' : 'to see my score'), () => { run.items = run.items.filter(i => i.res); run.items.length ? end() : out(); });
}

function finish(pick) {
  const it = run.items[run.at];
  if (it.res) return;
  if (zoom.open) zoom.close();
  it.pick = pick;
  it.res = pick === null ? 'time' : pick === byN.get(it.n).ans ? 'ok' : 'no';
  save(); answer();
}

const CC = [[/CC BY-NC-ND 4\.0/, 'by-nc-nd/4.0'], [/CC BY-NC-SA 3\.0/, 'by-nc-sa/3.0'], [/CC BY-NC 4\.0/, 'by-nc/4.0'], [/CC BY ([234]\.0)/, 'by/$1']];
function credit(s) {
  s = esc(s);
  for (const [re, path] of CC) if (re.test(s)) return s.replace(re, m => `<a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/${m.replace(re, path)}/">${m}</a>`);
  return s;
}

function answer(back) {
  const it = back || run.items[run.at], q = byN.get(it.n), letter = 'ABCDE'[it.perm.indexOf(q.ans)];
  const head = { ok: ['ok', 'Correct', `The answer is ${letter}.`], no: ['no', 'Not correct', `The answer is ${letter}.`], time: ['no', 'Time’s up', `The answer is ${letter}.`] }[it.res];
  const last = run.at + 1 >= run.items.length;
  show((back ? '<div class="bar"><div class="r"><span>Review</span></div></div>' : bar(false)) +
  `<div class="verdict ${head[0]}" tabindex="-1" role="status">${head[1]}<p>${head[2]}${back ? '' : `<br><b>Your score: ${score()} of ${run.at + 1} answered</b>`}</p></div><div class="ex">
  <ul class="opts" style="padding:0">${it.perm.map((o, i) => `<li><div class="opt ${o === q.ans ? 'right' : o === it.pick ? 'wrong' : ''}"><b>${'ABCDE'[i]}</b><div>${o === q.ans ? `<em>Correct answer${o === it.pick ? ' (yours)' : ''}</em>` : o === it.pick ? '<em>Your answer</em>' : ''}${q.opts[o][1] || o === q.ans || o === it.pick ? `<strong>${esc(q.opts[o][0])}</strong>` : esc(q.opts[o][0])}${q.opts[o][1] ? `<p>${esc(q.opts[o][1])}</p>` : ''}</div></div></li>`).join('')}</ul>
  ${q.dx ? `<h2>${esc(q.dx)}</h2><ul>${q.clues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}<h2>${esc(q.whyh || 'Rationale')}</h2><p>${esc(q.why)}</p>
  ${q.key ? `<div class="key"><h2>Take-home point</h2><p>${esc(q.key)}</p></div>` : ''}
  ${q.img ? `<p class="src"><b>${esc(q.imgdx)}</b><br>${credit(q.credit)}</p>` : ''}<p class="src">Source: ${esc(q.cite)}<br>${q.topic ? `Topic: ${esc(q.topic)}. Question ${q.n - 1000} in the IE set` : `Question ${q.n} in the MCQ book`}</p>
  <details><summary>Show the case again</summary>${caseHtml(q)}${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}</details></div>${back ? '' : leave()}
  <div class="foot"><button type="button" class="main" id="go">${back ? 'Back to results' : last ? 'See your score' : 'Next question'}</button></div>`);
  zoomable();
  app.querySelector('.verdict').focus({ preventScroll: true });
  if (!back) leaveTaps();
  document.getElementById('go').addEventListener('click', () => {
    if (back || last) return result();
    run.at++; ask();
  });
}

function topics() {
  const t = new Map();
  for (const i of run.items) { const k = byN.get(i.n).topic; if (k) { const v = t.get(k) || [0, 0]; v[1]++; if (i.res === 'ok') v[0]++; t.set(k, v); } }
  return t.size ? `<h2>Score by topic</h2><table class="topics"><tbody>${[...t].map(([k, [a, b]]) => `<tr><td>${esc(k)}</td><td><b>${a} / ${b}</b></td></tr>`).join('')}</tbody></table>` : '';
}

function result() {
  run.done = true; save();
  const n = run.items.length, s = score(), t = run.items.filter(i => i.res === 'time').length, miss = run.items.filter(i => i.res !== 'ok').map(i => i.n);
  show(`<div class="intro"><h1 tabindex="-1">Your score</h1><p class="sub">${(run.fix ? EXAMS.y5 : examOf(run.items[0].n)).name}</p><p class="score">${s}<small> / ${n}</small></p><p class="tally"><b>You scored ${s} out of ${n} (${Math.round(100 * s / n)}%).</b><br>${s} correct, ${n - s - t} wrong, ${t} out of time.</p>
  <button type="button" class="main" id="restart">Restart this exam</button>${miss.length ? `<button type="button" class="plain" id="again">Only the ${miss.length} missed</button>` : ''}<button type="button" class="plain" id="new">Choose another exam</button>
  ${topics()}
  <h2>Review the answers</h2><ul class="list">${run.items.map((i, k) => `<li><button type="button" data-k="${k}"><b class="${i.res === 'ok' ? 'ok' : 'no'}">${{ ok: 'Correct', no: 'Wrong', time: 'Time’s up' }[i.res]}</b><span class="clip">${esc(byN.get(i.n).dx || byN.get(i.n).stem)}</span></button></li>`).join('')}</ul></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  const all = run.all || run.items.map(i => i.n);
  document.getElementById('restart').addEventListener('click', () => start(all));
  if (miss.length) document.getElementById('again').addEventListener('click', () => start(miss, all));
  document.getElementById('new').addEventListener('click', home);
  on('.list button', el => answer(run.items[+el.dataset.k]));
}

const info = document.getElementById('info');
info.querySelector('button').addEventListener('click', () => info.close());
zoom.addEventListener('click', e => { if (e.target.tagName !== 'IMG') zoom.close(); });

// a reload keeps the same question and the same clock
try { run = JSON.parse(localStorage.getItem(KEY)); localStorage.removeItem('fever-quiz-v1'); } catch (e) {}
// an old round is not opened again: the first page comes instead
if (run && !(run.end > Date.now() - 15 * 6e4)) run = null;
if (cBoot()) ; else if (!run || !Array.isArray(run.items) || !run.items.length || !run.items.every(i => run.vac ? i.p && V_RISK[i.p.risk] : byN.has(i.n))) home();
else if (run.vac) run.done ? vResult() : run.items[run.at].res ? vAnswer() : vAsk(true);
else if (run.done) result();
else if (run.items[run.at].res) answer();
else ask(true);
