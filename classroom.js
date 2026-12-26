'use strict';
// Live class. This is the address of the Google Apps Script web app (source/classroom.gs); if it is empty, the live class is hidden.
const CLASS_URL = 'https://script.google.com/macros/s/AKfycbzOzksOZ6MThiVyo-Vn0yDggfpIoUpEBWvKHz6gDHqJVqdbSAiKD0ho0uI5AZlBuj9Q/exec';
const C_ID = 'fever-quiz-phone', C_PIN = 'fever-quiz-pin', C_HOST = 'fever-quiz-host', C_MINE = 'fever-quiz-class';
const cGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const cPut = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const L5 = 'ABCDE', cUrl = () => window.CLASS_TEST || CLASS_URL;
let cTimer = 0, cClock = 0, cTurn = 0;       // cTurn: a reply for a page that was left is ignored
const cStop = () => { clearTimeout(cTimer); clearInterval(cClock); cTurn++; };
const cNo = n => n > 1000 ? n - 1000 : n;

async function cSend(body) {
  const get = !body.a, u = cUrl() + (get ? `?code=${encodeURIComponent(body.c)}&t=${Date.now()}` : '');
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
  try {
    // plain text: a JSON content type would need a preflight, which Apps Script does not answer
    const r = await fetch(u, { signal: ctl.signal, ...(get ? {} : { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) }) });
    if (!r.ok) throw new Error('http');
    return await r.json();
  } finally { clearTimeout(t); }
}
// many phones answer at once, so a busy server is tried again after a short, random wait
async function cTry(body, times = 5) {
  for (let i = 1; ; i++) try { return await cSend(body); } catch (e) {
    if (i >= times) throw e;
    await new Promise(r => setTimeout(r, i * 600 + Math.random() * 1200));
  }
}

function cHome(msg) {
  cStop();
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  show(`<div class="intro"><h1 tabindex="-1">Live class</h1><p class="sub">Answer together with your class.</p>
  <form><label class="fld"><b>Class code</b><input name="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="5 letters"></label><p class="err" role="alert">${esc(msg || '')}</p><button class="main">Join the class</button></form>
  <button type="button" class="plain" id="host">${cGet(C_HOST) ? 'Teacher: continue the class' : 'Teacher: start a class'}</button><button type="button" class="plain" id="back">Back to the first page</button></div>`);
  app.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const c = e.target.code.value.trim().toUpperCase(); c.length === 5 ? cJoin(c) : cHome('The code has 5 letters.'); });
  document.getElementById('host').addEventListener('click', () => cGet(C_HOST) ? hStart(cGet(C_HOST)) : hSetup());
  document.getElementById('back').addEventListener('click', home);
}

/* ---------- student ---------- */
async function cJoin(code) {
  cStop();
  const turn = cTurn;
  history.replaceState(null, '', location.pathname + location.search + '#c=' + code);
  let id = cGet(C_ID);
  if (!id) cPut(C_ID, id = 'p' + Array.from({ length: 11 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join(''));
  let me = cGet(C_MINE);
  const known = me && me.code === code;
  if (!known) me = { code, id, a: {} };
  show(cBar(me, 'Joining…') + '<p class="wait">Joining the class…</p>');
  let st;
  try { st = await cTry(known ? { c: code } : { a: 'join', c: code, id }); } catch (e) { if (turn === cTurn) cHome('No connection to the class. Please try again.'); return; }
  if (turn !== cTurn) return;
  if (!st.ok) return cHome('No class has this code. Please check it.');
  cPut(C_MINE, me);
  cShow(me, st);
}
const cBar = (me, right) => `<div class="bar"><div class="r"><span>${esc(me.code)}</span><span class="t"></span><span class="s">${right}</span></div></div>`;
const cExit = '<div class="leave one1"><button type="button" class="plain" id="out">Leave the class</button></div>';
const cKey = st => st.phase + st.n;

function cPoll(me, key) {
  const turn = cTurn;
  cTimer = setTimeout(async () => {
    let st = null;
    try { st = await cSend({ c: me.code }); } catch (e) {}
    if (turn !== cTurn) return;
    const net = app.querySelector('.net'); if (net) net.hidden = !!st;
    if (st && !st.ok) return cHome('This class is over.');
    if (st && cKey(st) !== key) return cShow(me, st);
    cPoll(me, key);
  }, 3000 + Math.random() * 1500);
}

function cShow(me, st) {
  cStop();
  if (zoom.open) zoom.close();
  const q = byN.get(st.n), mine = me.a[st.n], net = '<p class="net err" hidden>Connection is slow. Trying again…</p>';
  const pos = `${st.at} of ${st.of}`;
  if (st.phase === 'end') {
    const k = Object.keys(me.a), ok = k.filter(n => me.a[n].seen && L5.indexOf(me.a[n].o) === byN.get(+n).ans).length;
    show(`<div class="intro"><h1 tabindex="-1">The class is over</h1><p class="score">${ok}<small> / ${st.at}</small></p><p class="tally"><b>You got ${ok} of ${st.at} questions right.</b></p><button type="button" class="main" id="back">Go to the exams</button></div>`);
    document.getElementById('back').addEventListener('click', () => { cPut(C_MINE, null); history.replaceState(null, '', location.pathname + location.search); home(); });
    return;
  }
  if (!q || st.phase === 'wait') show(cBar(me, 'Joined') + `<p class="wait"><b>You are in.</b><br>The first question opens when your teacher starts.</p>${net}${cExit}`);
  else if (st.phase === 'shown') {
    const o = mine ? L5.indexOf(mine.o) : null, ok = o === q.ans;
    if (mine && !mine.seen) { mine.seen = true; cPut(C_MINE, me); }
    show(cBar(me, pos) + `<div class="verdict ${ok ? 'ok' : 'no'}" role="status">${mine ? ok ? 'Correct' : 'Not correct' : 'No answer sent'}<p>The answer is ${L5[q.ans]}.</p></div>${cWhy(q, o)}${net}${cExit}`);
  } else if (mine || st.phase === 'closed') {
    show(cBar(me, pos) + `<p class="wait"><b>${mine ? `You answered ${mine.o}.` : 'Answers are closed.'}</b><br>Wait for your teacher to show the answer.</p>${caseHtml(q)}${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}<ul class="opts">${q.opts.map((o, i) => `<li><div class="opt" ${mine && mine.o === L5[i] ? 'aria-pressed="true"' : ''}><b>${L5[i]}</b><span>${esc(o[0])}</span></div></li>`).join('')}</ul>${net}${cExit}`);
  } else {
    show(cBar(me, pos) + caseHtml(q) + `${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}<ul class="opts">${q.opts.map((o, i) => `<li><button type="button" class="opt" aria-pressed="false" data-o="${L5[i]}"><b>${L5[i]}</b><span>${esc(o[0])}</span></button></li>`).join('')}</ul><p class="err" id="bad" role="alert"></p>${net}${cExit}<div class="foot"><button type="button" class="main" id="go" disabled>Choose an answer</button></div>`);
    let pick = null;
    const go = document.getElementById('go'), turn = cTurn;
    on('.opt', el => { if (go.dataset.busy) return; pick = el.dataset.o; app.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', b === el)); go.disabled = false; go.textContent = `Send answer ${pick}`; });
    go.addEventListener('click', async () => {
      go.dataset.busy = 1; go.disabled = true; go.textContent = 'Sending…';
      let r = null;
      try { r = await cTry({ a: 'ans', c: me.code, id: me.id, n: st.n, o: pick }); } catch (e) {}
      if (r && r.got) { me.a[st.n] = { o: pick }; cPut(C_MINE, me); }
      if (turn !== cTurn) { if (r && r.got) cJoin(me.code); return; }
      if (r && r.got) return cShow(me, { ...st });
      if (r && r.error === 'closed') return cShow(me, { ...r, ok: true });
      delete go.dataset.busy; go.disabled = false; go.textContent = `Send answer ${pick}`;
      document.getElementById('bad').textContent = 'Your answer was not sent. Please tap Send again.';
    });
    if (st.left !== null) cCount(st.left);
  }
  zoomable();
  document.getElementById('out').addEventListener('click', () => { cPut(C_MINE, null); cHome(); });
  cPoll(me, cKey(st));
}
function cCount(left, end) {
  const t = app.querySelector('.bar .t'), stop = performance.now() + left * 1000;
  const tick = () => {
    const s = Math.max(0, Math.ceil((stop - performance.now()) / 1000));
    t.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    app.querySelector('.bar').classList.toggle('low', s <= 20);
    if (!s) { clearInterval(cClock); if (end) end(); }
  };
  cClock = setInterval(tick, 250); tick();
}
// options with the reasons, then the rationale; the same content as in the self-test
const cWhy = (q, pick) => `<div class="ex"><ul class="opts" style="padding:0">${q.opts.map((o, i) => `<li><div class="opt ${i === q.ans ? 'right' : i === pick ? 'wrong' : ''}"><b>${L5[i]}</b><div>${i === q.ans ? `<em>Correct answer${i === pick ? ' (yours)' : ''}</em>` : i === pick ? '<em>Your answer</em>' : ''}${esc(o[0])}${o[1] ? `<p>${esc(o[1])}</p>` : ''}</div></div></li>`).join('')}</ul>${cNote(q)}
  <details><summary>Show the case again</summary>${caseHtml(q)}${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}</details></div>`;
const cNote = q => `${q.dx ? `<h2>${esc(q.dx)}</h2><ul>${q.clues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}<h2>${esc(q.whyh || 'Rationale')}</h2><p>${esc(q.why)}</p>${q.key ? `<div class="key"><h2>Take-home point</h2><p>${esc(q.key)}</p></div>` : ''}${q.img ? `<p class="src"><b>${esc(q.imgdx)}</b><br>${credit(q.credit)}</p>` : ''}<p class="src">Source: ${esc(q.cite)}</p>`;

/* ---------- teacher ---------- */
// "1-5, 12" -> [1,2,3,4,5,12]; null if a part cannot be read or is not in the exam
function hNums(text, max) {
  const r = [];
  for (const part of text.split(/[\s,]+/).filter(Boolean)) {
    const m = /^(\d+)(?:[-–](\d+))?$/.exec(part);
    if (!m) return null;
    const a = +m[1], b = +(m[2] || a);
    if (a < 1 || b > max || a > b) return null;
    for (let i = a; i <= b; i++) if (!r.includes(i)) r.push(i);
  }
  return r.length ? r : null;
}
function hSetup() {
  cStop();
  const radio = (name, v, label, on) => `<label><input type="radio" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${label}</span></label>`;
  show(`<div class="intro"><h1 tabindex="-1">Start a class</h1><p class="sub">Show this page on the big screen. Students scan the QR code and answer on their phones.</p>
  <form><fieldset><legend>Exam</legend><div class="pick">${Object.entries(EXAMS).map(([k, e], i) => radio('set', k, `${e.name} (${e.fix ? `1–${e.list.length}, slide order` : `1–${e.list.length}`})`, !i)).join('')}</div></fieldset>
  <label class="fld"><b>Question numbers</b><input name="nums" value="1-50" autocomplete="off" inputmode="text"><small>For example 1-5, 12, 30. They are asked in this order.</small></label>
  <fieldset><legend>Time for each question</legend><div class="pick row">${[60, 90, 120].map(s => radio('secs', s, s + ' s', s === 120)).join('')}${radio('secs', 0, 'No limit')}</div></fieldset>
  <label class="fld"><b>Teacher PIN</b><input name="pin" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(cGet(C_PIN) || '')}"><small>It is in the “Teacher PIN” tab of your Google Sheet.</small></label>
  <p class="err" role="alert"></p><button class="main">Create the class</button><button type="button" class="plain" id="back">Back</button></form></div>`);
  document.getElementById('back').addEventListener('click', () => cHome());
  const err = app.querySelector('.err'), go = app.querySelector('form .main');
  app.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target), set = f.get('set'), nums = hNums(f.get('nums'), EXAMS[set].list.length), pin = f.get('pin').replace(/[^0-9a-z]/gi, '').toLowerCase(), turn = cTurn;
    if (!nums) return void (err.textContent = `Use numbers from 1 to ${EXAMS[set].list.length}, for example 1-5, 12.`);
    if (!pin) return void (err.textContent = 'Please enter the teacher PIN.');
    err.textContent = ''; go.disabled = true; go.textContent = 'Creating…';
    let r = null;
    try { r = await cSend({ a: 'new', pin, set, of: nums.length }); } catch (x) {}
    if (turn !== cTurn) return;
    if (!r || !r.ok) { go.disabled = false; go.textContent = 'Create the class'; err.textContent = r && r.error === 'pin' ? 'This PIN is not right.' : 'No connection to the Google Sheet. Please try again.'; return; }
    cPut(C_PIN, pin);
    const h = { code: r.code, pin, list: nums.map(n => set === 'ie' ? n + 1000 : n), at: 0, phase: 'wait', secs: +f.get('secs'), res: {} };
    cPut(C_HOST, h); hStart(h);
  });
}
const hLink = h => `${location.origin}${location.pathname}#c=${h.code}`;
function hQr(h) { const q = qrcode(0, 'M'); q.addData(hLink(h)); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: 'QR code to join the class' }); }
const hSay = (h, phase) => { const n = h.list[h.at - 1] || 0; return { a: 'set', pin: h.pin, c: h.code, phase, n, at: h.at, secs: h.secs, ans: n ? L5[byN.get(n).ans] : '' }; };

function hStart(h) {
  document.documentElement.classList.add('host');
  if (window.qrcode) return hShow(h);
  const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = () => hShow(h); document.head.append(s);
}
async function hGo(h, phase, at = h.at) {
  const next = { ...h, phase, at }, turn = ++cTurn;
  clearTimeout(cTimer); clearInterval(cClock);
  app.querySelectorAll('.ctl button').forEach(b => b.disabled = true);
  let r = null;
  try { r = await cTry(hSay(next, phase), 4); } catch (e) {}
  if (turn !== cTurn) return;
  if (!r || !r.ok) { hShow(h, null, 'No connection to the Google Sheet. Please tap again.'); return; }
  Object.assign(h, next);
  if (h.at) h.res[h.list[h.at - 1]] = r.count;
  cPut(C_HOST, h); hShow(h, r);
}
function hShow(h, r, msg) {
  cStop();
  const n = h.list[h.at - 1], q = byN.get(n), last = h.at >= h.list.length, bars = h.phase === 'closed' || h.phase === 'shown';
  const count = (r && r.count) || h.res[n] || [0, 0, 0, 0, 0];
  const ctl = b => `<p class="err" role="alert">${esc(msg || '')}</p><div class="ctl">${b}</div>`;
  const head = `<div class="bar"><div class="r"><span>Class <b>${h.code}</b>${n ? ` · Question ${h.at} of ${h.list.length}` : ''}</span><span class="t"></span><span class="s" id="cnt"></span></div></div>`;
  if (h.phase === 'end') {
    show(`<div class="intro"><h1 tabindex="-1">Class results</h1><p class="sub">Class ${h.code}. How many students chose each answer; the correct one is green. Every answer is also in the Google Sheet.</p><table class="topics"><thead><tr><th>Question</th>${[...L5].map(x => `<th>${x}</th>`).join('')}<th>Correct</th></tr></thead><tbody>${h.list.slice(0, h.at).map(k => { const c = h.res[k] || [0, 0, 0, 0, 0], t = c.reduce((a, b) => a + b, 0), x = byN.get(k); return `<tr><td>${cNo(k)}. ${esc(x.dx || x.topic || '')}</td>${c.map((v, i) => i === x.ans ? `<td class="yes"><b>${v}</b></td>` : `<td>${v}</td>`).join('')}<td><b>${t ? Math.round(100 * c[x.ans] / t) + '%' : '–'}</b></td></tr>`; }).join('')}</tbody></table><button type="button" class="main" id="new">Start another class</button><button type="button" class="plain" id="back">Back to the first page</button></div>`);
    const leave = f => () => { cPut(C_HOST, null); document.documentElement.classList.remove('host'); f(); };
    document.getElementById('new').addEventListener('click', leave(hSetup)); document.getElementById('back').addEventListener('click', leave(home));
    return;
  }
  if (h.phase === 'wait') show(head + `<div class="lobby"><div class="qr">${hQr(h)}</div><div><h1 tabindex="-1">Scan to join</h1><p class="code">${h.code}</p><p class="sub">or open <b>${esc(location.host + location.pathname)}</b>, tap Live class, and enter the code.</p><p class="big1"><b id="joined">0</b> joined</p></div></div>` + ctl('<button type="button" class="main" data-p="next">Start question 1</button><button type="button" class="plain" data-p="end">End class</button>'));
  else {
    const total = count.reduce((a, b) => a + b, 0);
    show(head + `<div class="room"><div>${caseHtml(q)}</div><div>${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}<ul class="opts">${q.opts.map((o, i) => { const p = total ? Math.round(100 * count[i] / total) : 0; return `<li><div class="opt ${h.phase === 'shown' && i === q.ans ? 'right' : ''}"><b>${L5[i]}</b><div>${esc(o[0])}${bars ? `<div class="vote"><i style="width:${p}%"></i><span>${count[i]} (${p}%)</span></div>` : ''}${h.phase === 'shown' && o[1] ? `<p>${esc(o[1])}</p>` : ''}</div></div></li>`; }).join('')}</ul>${h.phase === 'shown' ? `<div class="ex">${cNote(q)}</div>` : ''}</div></div>` +
      ctl((h.phase === 'open' ? '<button type="button" class="main" data-p="closed">Close and show the chart</button>' : h.phase === 'closed' ? '<button type="button" class="main" data-p="shown">Show the answer</button>' : last ? '<button type="button" class="main" data-p="end">See class results</button>' : '<button type="button" class="main" data-p="next">Next question</button>') + (h.phase === 'shown' && last ? '' : '<button type="button" class="plain" data-p="end">End class</button>') + '<button type="button" class="plain" id="qr">QR code</button>'));
    zoomable();
    document.getElementById('qr').addEventListener('click', () => { info.querySelector('div').innerHTML = `<div class="lobby"><div class="qr">${hQr(h)}</div><p class="code">${h.code}</p></div>`; info.showModal(); });
  }
  on('.ctl [data-p]', el => {
    const p = el.dataset.p;
    if (p === 'end' && el.classList.contains('plain') && !el.classList.contains('sure')) { el.classList.add('sure'); el.textContent = 'Tap again to end'; return; }
    p === 'next' ? hGo(h, 'open', h.at + 1) : hGo(h, p);
  });
  const cnt = document.getElementById('cnt'), fill = x => {
    if (h.phase === 'wait') document.getElementById('joined').textContent = x.joined;
    else cnt.textContent = `${x.total} answered of ${Math.max(x.joined, x.total)}`;
  };
  if (r) fill(r);
  if (h.phase === 'open' && h.secs && r && r.left !== null) cCount(r.left, () => { const t = cTurn; cTimer = setTimeout(() => t === cTurn && hGo(h, 'closed'), 4500); });   // the last answers may still be on the way
  const turn = cTurn, poll = async (first) => {
    let x = null;
    try { x = await cSend({ a: 'count', pin: h.pin, c: h.code }); } catch (e) {}
    if (turn !== cTurn) return;
    if (x && x.ok) {
      fill(x);
      // after a reload the clock is taken from the sheet; a question whose time is over is closed
      if (first && !r && h.phase === 'open' && h.secs) { if (x.phase === 'closed') return hGo(h, 'closed'); cCount(x.left, () => hGo(h, 'closed')); }
    } else if (x && x.error === 'code') { cPut(C_HOST, null); return cHome('This class is over.'); }
    if (h.phase !== 'shown' && (h.phase !== 'closed' || !r)) cPollH = setTimeout(poll, 2500);
  };
  clearTimeout(cPollH);
  if (r) cPollH = setTimeout(poll, 2500); else poll(true);
}
let cPollH = 0;

// a QR link opens the class; true when this file takes over the page
function cBoot() {
  if (!cUrl()) return false;
  const m = /^#c=([A-Za-z2-9]{5})$/.exec(location.hash);
  if (!m) return false;
  cJoin(m[1].toUpperCase());
  return true;
}
