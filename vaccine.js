'use strict';
// Vaccine self-test. Source: IDAT, Recommended Adult and Elderly Immunization 2026 (B.E. 2569). Page numbers are the printed ones.
const V_YEAR = 2569, V_EPI = 2535;      // children born from B.E. 2535 got hepatitis B vaccine at birth
const V_CITE = 'Infectious Disease Association of Thailand (IDAT). Recommended Adult and Elderly Immunization 2026 (B.E. 2569)';

const VAX = {
  td: ['Td / Tdap', 'p. 8, 48', ['Td every 10 years. Use Tdap or TdaP in place of Td at least once.', 'Never vaccinated or incomplete: 3 doses at 0, 1 and 6 months (second dose after 4–8 weeks, third at 6–12 months).', 'Pregnancy: Tdap, TdaP or aP once at 20–32 weeks (can be given from 16 weeks).', 'Wound, 3 doses already: booster if the last dose was more than 10 years ago (clean wound) or more than 5 years ago (contaminated wound). No TIG.', 'Wound, never vaccinated, incomplete or unknown: start the 3 doses. Add TIG on day 1 only if the wound is contaminated.', '!Do not give a pertussis vaccine if encephalopathy without another cause followed within 7 days of an earlier dose.']],
  flu: ['Influenza', 'p. 10–11, 49', ['Once a year, by injection. The 3-strain vaccine is preferred, because B/Yamagata is now very rare.', 'High dose: consider from age 60.', 'Southern strain, best in April–May before the rainy season. It can be given all year.', 'No need to wait a full year: more than 6 months after the last dose is enough.', 'Pregnancy: inactivated vaccine, best at 12–20 weeks, any trimester possible.', 'Egg allergy, even severe, is not a contraindication.', 'Nasal spray: only age 2–49, not in pregnancy, not if immunocompromised or in close contact with someone severely immunocompromised.', 'Nasal spray and antivirals: wait 48 hours after oseltamivir or 17 days after baloxavir, and avoid antivirals for 2 weeks after the spray.', '!Caution if Guillain–Barré syndrome came within 6 weeks of an earlier influenza vaccine.', '!No nasal spray at age 2–17 while taking aspirin (Reye syndrome).']],
  covid: ['COVID-19', 'p. 12–13', ['mRNA vaccine, 1 dose every year.', 'Recommended from age 60, and at 18–59 with heart disease, stroke, chronic lung disease, CKD, obesity, cancer or diabetes.', 'Also HIV with CD4 <200 and other immunocompromised patients.', 'Pregnancy: consider if there is an underlying disease.', 'After COVID-19, wait at least 3 months.', 'Myocarditis is more frequent at age 12–20, highest in boys 12–17 after dose 2.']],
  mmr: ['MMR', 'p. 14', ['Live vaccine.', 'For adults without immunity to measles or rubella: 2 doses at least 4 weeks apart.', 'HIV: allowed if CD4 is ≥200 and ≥15% for at least 6 months.', '!Contraindicated in pregnancy, severe immunocompromise and HIV with CD4 <200 or <15%.']],
  var: ['Varicella', 'p. 15', ['Live vaccine.', 'For age under 50 with no history of chickenpox or zoster, or negative varicella IgG.', '2 doses, 4–8 weeks apart. In HIV with CD4 ≥200 and ≥15%: 3 months apart.', 'No acyclovir, valacyclovir or famciclovir from 24 hours before to 2 weeks after the vaccine.', '!Contraindicated in pregnancy, severe immunocompromise and HIV with CD4 <200 or <15%.']],
  hav: ['Hepatitis A', 'p. 16–17', ['Inactivated vaccine, 2 doses at least 6 months apart.', 'Risk of severe disease: chronic liver disease, HIV, immunocompromised.', 'Risk of infection: men who have sex with men, drug use, travel to an endemic area, food handlers, laboratory work, close contacts.', 'From age 50, consider checking antibody first, because many are already immune.', 'With hepatitis B: combined vaccine at 0, 1 and 6 months.']],
  hbv: ['Hepatitis B', 'p. 17–20', ['For every adult never infected and never vaccinated: 20 mcg at 0, 1 and 6 months.', 'Born from B.E. 2535: vaccinated at birth, most are immune, no routine anti-HBs test.', 'Born before B.E. 2535: check HBsAg and anti-HBs. If both are negative, give 3 doses.', 'Anti-HBs ≥10 mIU/mL after vaccination means lifelong protection in a normal adult.', 'CKD stage 3–4: 20 mcg at 0, 1, 2 and 6 months. CKD stage 5 or dialysis: 40 mcg at 0, 1, 2 and 6 months.', 'HIV, all markers negative: 40 mcg at 0, 1 and 6 months, then anti-HBs. If <10, repeat the 3 doses once.', 'HIV, only anti-HBc positive: 20 mcg once, anti-HBs after 1–2 months. If <100, give 2 more doses of 20 mcg.', 'Yearly anti-HBs, booster if <10: 40 mcg in HIV, CKD stage 5 or dialysis; 20 mcg in other immunocompromised patients.', 'Non-responder after exposure: HBIg if indicated, no more vaccine.']],
  hpv: ['HPV', 'p. 21–22', ['Not a live vaccine.', 'Recommended for women and men aged 9–26. From age 27: shared decision.', '3 doses at 0, 1–2 and 6 months. Age 9–14: 2 doses, 6–12 months apart (3 if immunocompromised). WHO alternative for girls and women aged 9–20: HPV9 once, if not immunocompromised.', 'HPV2 (16, 18): registered for women only. HPV4 (+6, 11): women 9–45, men 9–26. HPV9: women and men from age 9.', 'Immunocompromised and HIV: can be given, always 3 doses.', 'Still useful after HPV infection, genital warts or CIN2+. It does not replace cervical screening.', '!Not given in pregnancy. Finish the remaining doses after delivery.']],
  pneu: ['Pneumococcal', 'p. 22–26', ['Recommended from age 65.', 'Recommended at 18–64 with chronic heart, lung or liver disease, diabetes, smoking or alcoholism.', 'Recommended if immunocompromised: CKD (especially stage 4–5), nephrotic syndrome, asplenia, HIV with CD4 <200, cancer, immunosuppressive drugs, transplant.', 'Also cochlear implant or CSF leak.', 'Consider at 50–64 without any of these.', 'Option 1: PCV20 once. Option 2: PCV13 or PCV15, then PPSV23.', 'Pregnancy with an underlying disease: consider PCV20 once.', '!No PCV after an allergy to a diphtheria toxoid vaccine.']],
  rsv: ['RSV', 'p. 27–28, 49', ['1 dose. No booster is recommended at present.', 'Recommended from age 75.', 'Recommended at 50–74 with chronic lung or heart disease, moderate to severe immunocompromise, diabetes with organ damage, BMI ≥40, liver disease, or CKD stage 4–5.', 'Age 18–49 with one of these risks: shared decision.', 'Pregnancy: bivalent RSVpreF at 24–36 weeks (best 28–32), at least 15 days before delivery. It protects the baby to 6 months.', '!Adjuvanted RSVPreF3 must not be given in pregnancy.']],
  rzv: ['Zoster (RZV)', 'p. 29–30', ['Recombinant, not live.', 'Recommended from age 50: 2 doses, 2–6 months apart.', 'Immunocompromised from age 18: 2 doses, 1–2 months apart.', 'Age 18–49 with CKD stage 5 or dialysis: consider.', 'Do not test varicella IgG first. After zoster, wait 3–6 months.', 'ZVL (live zoster vaccine): consider from age 50, 1 dose.', 'After ZVL: 2 doses of RZV, at least 2 months later.', 'ZVL is live: no antivirals from 24 hours before to 2 weeks after, and contraindicated if severely immunocompromised.', '!Avoid RZV and ZVL in pregnancy.']],
  den: ['Dengue', 'p. 31–32', ['TAK-003: live vaccine with a DENV-2 backbone.', '2 doses at 0 and 3 months, from age 4, whether or not the person has had dengue.', 'Consider for all adults. First priority: heart disease, diabetes, chronic lung, kidney or liver disease, obesity.', 'Adult data are from immunobridging at age 18–60.', 'After dengue, wait at least 6 months.', 'Visitor to an endemic area for 4 weeks or more: first dose at least 14 days before travel.', '!Contraindicated in pregnancy, breastfeeding and severe immunocompromise.']],
  yf: ['Yellow fever', 'p. 32–33', ['Live vaccine. 1 dose protects for life.', 'Travel to or transit through endemic areas of Africa, Central and South America: at least 10 days before.', 'YEL-AND: encephalitis, Guillain–Barré syndrome. YEL-AVD: disseminated vaccine virus with multi-organ failure.', 'Caution: age over 60, pregnancy, breastfeeding, HIV with CD4 200–499.', '!Contraindicated in HIV with CD4 <200, immunocompromise, thymus disease (thymoma, myasthenia gravis) and severe egg allergy.']],
  je: ['Japanese encephalitis', 'p. 34–35', ['Live vaccine (SA 14-14-2): 2 doses, 12–24 months apart, lifelong protection.', 'Inactivated vaccine: 3 doses, first two 7–28 days apart, third at 1 year.', 'For people from non-endemic countries who stay in rural Asia more than 2 weeks or have outdoor activities with mosquito bites.', '!Live JE vaccine: not in pregnancy or severe immunocompromise.']],
  men: ['Meningococcal', 'p. 36–37', ['Not routine for Thai adults.', 'MenACWY, 2 doses 8 weeks apart: asplenia, complement deficiency or complement inhibitor, HIV with CD4 <200.', 'MenACWY, 1 dose: Hajj or Umrah (required, at least 10 days before and not older than 5 years), African meningitis belt, laboratory work, students abroad in dormitories, mass gatherings.', 'Booster every 5 years while the risk continues.', 'MenB, 3 doses at 0, 1–2 and 6 months: asplenia, complement deficiency or inhibitor, laboratory work, serogroup B outbreak. Not for Hajj or HIV alone.', 'MenB for students abroad: only if the place or school requires it, 2 doses, 1–6 months apart.']],
  mpox: ['Mpox', 'p. 38–39', ['MVA-BN (JYNNEOS): live but non-replicating.', '2 doses at least 4 weeks apart.', 'Before exposure: men who have sex with men, bisexual and transgender people with several partners, sex workers, sex in an outbreak area, staff exposed at work.', 'After exposure: within 4 days, no later than 14 days.', 'Exposed after dose 1: give dose 2 on schedule. Mpox after dose 1: no dose 2. Exposed after 2 doses: no more vaccine.', 'Not recommended for someone who has already had mpox.', 'Immunocompromised or pregnant: decide by the risk of exposure.']],
  rab: ['Rabies', 'p. 39–40', ['Before exposure: vets, people who work with animals, laboratory staff, people at risk of bites. Consider for adventure travellers.', 'IM: 1 dose on days 0 and 7. ID: 2 sites on days 0 and 7, or days 0 and 21–28.', 'After exposure: by category of contact, 4–5 visits within 1 month, plus immunoglobulin when indicated.', 'Vaccinated before (complete course): booster only, no immunoglobulin.']],
};
const V_IDS = Object.keys(VAX);

const V_RISK = {
  none: 'None', heart: 'Chronic heart disease', ckd: 'CKD stage 4', liver: 'Chronic liver disease', copd: 'COPD', dm: 'Diabetes with retinopathy', obese: 'Obesity, BMI 42',
  smoke: 'Smoker', spleen: 'Splenectomy', msm: 'Man who has sex with men, several partners', sex: 'Sex worker', dog: 'Works at a dog shelter',
  hajj: 'Will travel to Mecca for Hajj', africa: 'Will travel to Nigeria (yellow fever area, meningitis belt)', asia: 'European visitor, will stay 2 months on a rice farm in rural Asia',
};
const V_LIMIT = 180;          // seconds for each patient
const V_UNDER = { none: 'None', preg: 'Pregnant, 28 weeks', hiv: 'HIV, CD4 120 cells/mm³', ic: 'Immunocompromised: long-term high-dose steroid' };

const vRand = a => a[Math.floor(Math.random() * a.length)];
function vPatient() {
  const risk = vRand(Object.keys(V_RISK)), under = vRand(['none', 'none', 'none', 'preg', 'hiv', 'ic']);
  const male = risk === 'msm' || (under !== 'preg' && Math.random() < .5);
  // no Hajj late in pregnancy, no pregnant man
  if (under === 'preg' && (male || risk === 'hajj')) return vPatient();
  const top = under === 'preg' ? 39 : ['sex', 'dog'].includes(risk) ? 59 : ['msm', 'africa', 'asia'].includes(risk) ? 74 : 95;
  let age; do age = 18 + Math.floor(Math.random() * (top - 17)); while (V_YEAR - age === V_EPI);   // the first birth-dose year is a grey zone
  return { g: male ? 'Male' : 'Female', age, risk, under };
}

// give = needed, opt = consider or shared decision (not scored), no = not indicated, x = contraindicated
function vJudge({ age, risk, under }) {
  const preg = under === 'preg', hiv = under === 'hiv', ic = under === 'ic', low = hiv || ic, trip = ['hajj', 'africa', 'asia'].includes(risk);
  const chronic = ['heart', 'ckd', 'liver', 'copd', 'dm', 'obese'].includes(risk), born = V_YEAR - age;
  const live = preg ? 'Live vaccine: contraindicated in pregnancy.' : hiv ? 'Live vaccine: contraindicated when CD4 is below 200.' : ic ? 'Live vaccine: contraindicated in severe immunocompromise.' : '';
  const r = {};
  r.td = ['give', preg ? 'Tdap at 20–32 weeks protects the newborn from pertussis.' : 'Td every 10 years, once as Tdap or TdaP.'];
  r.flu = ['give', preg ? 'Inactivated vaccine, any trimester.' : age >= 60 ? 'Every year. Consider high dose from age 60.' : low ? 'Every year, by injection. No nasal spray.' : 'Every year.'];
  r.covid = low ? ['give', 'Immunocompromised, including HIV with CD4 <200.'] : age >= 60 ? ['give', 'Every year from age 60.'] : chronic ? (preg ? ['opt', 'Pregnant with an underlying disease: consider.'] : ['give', 'Age 18–59 with a risk of severe COVID-19.']) : ['no', 'Under 60 without a risk disease: not routine, only on request.'];
  r.mmr = live ? ['x', live] : ['give', 'No immunity to measles: 2 doses.'];
  r.var = live ? ['x', live] : age < 50 ? ['give', 'Under 50 and never had chickenpox: 2 doses.'] : ['no', 'From age 50, use RZV instead.'];
  r.hav = risk === 'liver' ? ['give', 'Chronic liver disease: risk of severe hepatitis A.'] : low ? ['give', 'HIV or immunocompromised: risk of severe hepatitis A.'] : risk === 'msm' ? ['give', 'Men who have sex with men: higher risk of infection.'] : trip ? ['give', 'Traveller without immunity.'] : risk === 'sex' ? ['opt', 'Not listed as a risk group, but can be given on request.'] : ['no', 'No risk factor: not routine, only on request.'];
  r.hbv = hiv ? ['give', 'HIV: test and vaccinate whatever the year of birth. Use 40 mcg.'] : born < V_EPI ? (preg ? ['opt', 'In pregnancy: when there is a risk.'] : ['give', `Born before B.E. ${V_EPI} and not immune.${risk === 'ckd' ? ' CKD stage 4: 20 mcg, 4 doses.' : ' 3 doses.'}`]) : risk === 'asia' ? ['opt', 'Depends on the childhood vaccines in the home country.'] : chronic || ic || risk === 'spleen' || risk === 'msm' || risk === 'sex' ? ['opt', `Born from B.E. ${V_EPI}: vaccinated at birth. Checking anti-HBs is reasonable.`] : ['no', `Born from B.E. ${V_EPI}: vaccinated at birth.`];
  r.hpv = preg ? ['x', 'Not a live vaccine, but not given in pregnancy. Give after delivery.'] : age <= 26 ? ['give', `Recommended up to age 26.${low ? ' Not live, so it can be given: 3 doses.' : ''}`] : ['opt', 'From age 27: shared decision.'];
  const pn = ['heart', 'ckd', 'liver', 'copd', 'dm', 'smoke', 'spleen'].includes(risk);
  r.pneu = low ? ['give', 'Immunocompromised.'] : preg ? (pn ? ['opt', 'Pregnant with an underlying disease: consider PCV20.'] : ['no', 'No risk disease.']) : age >= 65 ? ['give', 'Recommended from age 65.'] : pn ? ['give', { ckd: 'CKD stage 4 counts as immunocompromised.', spleen: 'No spleen: first priority.', smoke: 'Smoking is a risk factor.' }[risk] || 'Chronic disease at age 18–64.'] : age >= 50 ? ['opt', 'Age 50–64 without a risk disease: consider.'] : ['no', 'Under 50 without a risk disease.'];
  r.rsv = preg ? ['give', 'Bivalent RSVpreF at 24–36 weeks protects the baby.'] : age >= 75 ? ['give', 'Recommended from age 75.'] : chronic || low ? (age >= 50 ? ['give', 'Age 50–74 with a risk of severe RSV.'] : ['opt', 'Age 18–49 with a risk: shared decision.']) : ['no', 'Under 75 without a risk disease.'];
  r.rzv = preg ? ['x', 'Not live, but avoid in pregnancy.'] : low ? ['give', age >= 50 ? 'Age 50 or over, and immunocompromised.' : 'Immunocompromised: from age 18.'] : age >= 50 ? ['give', 'Recommended from age 50.'] : ['no', 'Under 50 and not immunocompromised.'];
  r.den = live ? ['x', live] : chronic ? ['give', `Risk of severe dengue: first priority.${age > 60 ? ' Adult data are only from age 18–60.' : ''}`] : ['opt', 'Consider for any adult.'];
  r.yf = low ? ['x', live] : risk !== 'africa' ? ['no', 'No travel to a yellow fever area.'] : preg ? ['opt', 'Caution in pregnancy: shared decision if travel cannot be avoided.'] : age > 60 ? ['opt', 'Required for entry, but caution over age 60: weigh the risk.'] : ['give', 'At least 10 days before travel.'];
  r.je = live ? ['x', live] : risk === 'asia' ? ['give', 'From a non-endemic country, in rural Asia for more than 2 weeks.'] : ['no', 'No travel risk: not routine for Thai adults.'];
  r.men = preg && ['spleen', 'africa'].includes(risk) ? ['opt', 'In pregnancy: shared decision.'] : risk === 'spleen' ? ['give', 'No spleen: both MenACWY and MenB.'] : risk === 'hajj' ? ['give', 'MenACWY is required for Hajj.'] : risk === 'africa' ? ['give', 'MenACWY for the African meningitis belt.'] : hiv ? ['give', 'HIV with CD4 <200: MenACWY.'] : ['no', ic ? 'Only with a complement inhibitor.' : 'Not routine for Thai adults.'];
  r.mpox = ['msm', 'sex'].includes(risk) ? (preg ? ['opt', 'In pregnancy: decide by the risk of exposure.'] : ['give', `High risk of exposure.${low ? ' MVA-BN does not replicate, so it can be given.' : ''}`]) : ['no', 'No risk of exposure.'];
  r.rab = risk === 'dog' ? ['give', 'Before exposure: risk of dog bites.'] : ['africa', 'asia'].includes(risk) ? ['opt', 'Consider for a traveller who may meet animals.'] : ['no', 'No risk of animal bites.'];
  return r;
}

/* ---------- test ---------- */
const vMax = p => { const r = vJudge(p); return V_IDS.filter(v => r[v][0] === 'give').length; };
const vPts = it => { if (it.res === 'time') return 0; const r = vJudge(it.p); return Math.max(0, it.pick.reduce((s, v) => s + ({ give: 1, opt: 0 }[r[v][0]] ?? -1), 0)); };
const vSum = () => run.items.filter(i => i.res).reduce((s, i) => [s[0] + vPts(i), s[1] + vMax(i.p)], [0, 0]);
const vBar = timer => `<div class="bar"><div class="r"><span>Patient ${run.at + 1} of ${run.items.length}</span>${timer ? '<span class="t" role="timer"></span>' : ''}<span class="s">Score ${vSum().join(' / ')}</span></div>${timer ? '<div class="track"><i></i></div>' : ''}</div>`;
const vCase = p => `<dl class="pt"><div><dt>Patient</dt><dd>${p.g}, ${p.age} years<small>Born B.E. ${V_YEAR - p.age}</small></dd></div><div><dt>Risk</dt><dd>${V_RISK[p.risk]}</dd></div><div><dt>Condition</dt><dd>${V_UNDER[p.under]}</dd></div></dl>
  <p class="as">No vaccines as an adult. Never had measles, chickenpox or hepatitis A.${V_YEAR - p.age < V_EPI || p.under === 'hiv' ? ' HBsAg, anti-HBs and anti-HBc negative.' : ''}</p>`;
const vLink = v => `<button type="button" class="vl" data-v="${v}">${VAX[v][0]}</button>`;
const vLinks = () => on('.vl', el => vInfo(el.dataset.v));
const vStart = n => { run = { vac: true, items: Array.from({ length: n }, () => ({ p: vPatient(), pick: [], res: null })), at: 0, end: 0 }; vAsk(); };

function vAsk(resume) {
  const it = run.items[run.at];
  if (!resume) run.end = Date.now() + V_LIMIT * 1000;
  save();
  show(vBar(true) + vCase(it.p) + `<p class="ask">Which vaccines does this patient need today?</p><div class="vx">${V_IDS.map(v => `<button type="button" aria-pressed="${it.pick.includes(v)}" data-v="${v}">${VAX[v][0]}</button>`).join('')}</div>${leave()}<div class="foot"><button type="button" class="main" id="go"></button></div>`);
  const go = document.getElementById('go');
  const label = () => { go.disabled = !it.pick.length; go.textContent = it.pick.length ? `Submit ${it.pick.length} vaccine${it.pick.length > 1 ? 's' : ''}` : 'Choose the vaccines'; };
  on('.vx button', el => { const v = el.dataset.v, i = it.pick.indexOf(v); i < 0 ? it.pick.push(v) : it.pick.splice(i, 1); el.setAttribute('aria-pressed', i < 0); save(); label(); });
  const end = res => { if (it.res) return; it.res = res; save(); vAnswer(); };
  label();
  go.addEventListener('click', () => end(Date.now() >= run.end ? 'time' : 'done'));
  leaveTaps(() => vStart(run.items.length), vResult);
  clock(() => end('time'), V_LIMIT);
}

function vAnswer(back) {
  const it = back || run.items[run.at], r = vJudge(it.p), pts = vPts(it), max = vMax(it.p), has = v => it.pick.includes(v), last = run.at + 1 >= run.items.length;
  const bad = v => ['no', 'x'].includes(r[v][0]);
  const group = (cls, title, ids) => ids.length ? `<section class="vg ${cls}"><h2>${title}</h2><ul>${ids.map(v => `<li>${vLink(v)}<p>${esc(r[v][1])}</p></li>`).join('')}</ul></section>` : '';
  const f = fn => V_IDS.filter(fn), full = it.res !== 'time' && pts === max;
  show((back ? '<div class="bar"><div class="r"><span>Review</span></div></div>' : vBar(false)) +
  `<div class="verdict ${full ? 'ok' : 'no'}" tabindex="-1" role="status">${it.res === 'time' ? 'Time’s up' : full ? 'All correct' : pts ? 'Partly correct' : 'Not correct'}<p>${pts} of ${max} points for this patient.${back ? '' : `<br><b>Your score: ${vSum().join(' of ')} points</b>`}</p></div>${vCase(it.p)}
  ${group('g', 'Correct', f(v => r[v][0] === 'give' && has(v)))}${group('m', 'You missed', f(v => r[v][0] === 'give' && !has(v)))}${group('b', 'Should not be chosen', f(v => bad(v) && has(v)))}
  ${group('o', 'Optional: either choice is accepted', f(v => r[v][0] === 'opt'))}${group('x', 'Contraindicated', f(v => r[v][0] === 'x' && !has(v)))}
  <details><summary>Not needed, and why</summary>${group('', '', f(v => r[v][0] === 'no' && !has(v)))}</details>
  <p class="src">Tap a vaccine name to read its details.<br>Source: ${V_CITE}, Tables 1–2.</p>${back ? '' : leave()}
  <div class="foot"><button type="button" class="main" id="go">${back ? 'Back to results' : last ? 'See your score' : 'Next patient'}</button></div>`);
  app.querySelector('.verdict').focus({ preventScroll: true });
  vLinks();
  if (!back) leaveTaps(() => vStart(run.items.length), vResult);
  document.getElementById('go').addEventListener('click', () => { if (back || last) return vResult(); run.at++; vAsk(); });
}

function vResult() {
  run.done = true; save();
  const [s, m] = vSum(), n = run.items.length;
  show(`<div class="intro"><h1 tabindex="-1">Your score</h1><p class="sub">Vaccine self-test</p><p class="score">${s}<small> / ${m}</small></p><p class="tally"><b>You scored ${s} out of ${m} points (${Math.round(100 * s / m)}%).</b><br>${n} patient${n > 1 ? 's' : ''}, ${run.items.filter(i => vPts(i) === vMax(i.p)).length} fully correct, ${run.items.filter(i => i.res === 'time').length} out of time.</p>
  <button type="button" class="main" id="again">Try ${n} new patient${n > 1 ? 's' : ''}</button><button type="button" class="plain" id="menu">Vaccine menu</button><button type="button" class="plain" id="new">Choose another exam</button>
  <h2>Review the answers</h2><ul class="list">${run.items.map((i, k) => `<li><button type="button" data-k="${k}"><b class="${vPts(i) === vMax(i.p) ? 'ok' : 'no'}">${vPts(i)} / ${vMax(i.p)}</b><span>${i.p.g}, ${i.p.age} years. ${[i.p.risk !== 'none' && V_RISK[i.p.risk], i.p.under !== 'none' && V_UNDER[i.p.under]].filter(Boolean).join('. ') || 'Healthy'}</span></button></li>`).join('')}</ul></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  document.getElementById('again').addEventListener('click', () => vStart(n));
  document.getElementById('menu').addEventListener('click', vMenu);
  document.getElementById('new').addEventListener('click', home);
  on('.list button', el => vAnswer(run.items[+el.dataset.k]));
}

/* ---------- reading pages ---------- */
const V_ABB = [
  ['Vaccines', [['Td', 'Tetanus and diphtheria toxoids'], ['Tdap', 'Tetanus, diphtheria and acellular pertussis, reduced dose for adults'], ['TdaP', 'Same three, with recombinant pertussis'], ['aP', 'Acellular pertussis alone (recombinant)'], ['TT', 'Tetanus toxoid'], ['MMR', 'Measles, mumps and rubella'], ['HepA, HepB', 'Hepatitis A, hepatitis B vaccine'], ['HPV2, 4, 9', 'Human papillomavirus vaccine, 2, 4 or 9 types'], ['PCV', 'Pneumococcal conjugate vaccine (13, 15 or 20 types)'], ['PPSV23', 'Pneumococcal polysaccharide vaccine, 23 types'], ['RSVpreF', 'Bivalent RSV prefusion F vaccine: the one for pregnancy'], ['RSVPreF3', 'Adjuvanted RSV prefusion F3 vaccine: not in pregnancy'], ['RZV', 'Recombinant zoster vaccine'], ['ZVL', 'Zoster vaccine live'], ['TAK-003', 'Live attenuated dengue vaccine, 4 serotypes'], ['JE', 'Japanese encephalitis'], ['MenACWY, MenB', 'Meningococcal vaccine, serogroups A, C, W, Y; serogroup B'], ['MVA-BN', 'Modified vaccinia Ankara–Bavarian Nordic (mpox vaccine)']]],
  ['Other terms', [['PrEP, PEP', 'Pre-exposure, post-exposure prophylaxis'], ['TIG', 'Tetanus immunoglobulin'], ['HBIg', 'Hepatitis B immunoglobulin'], ['HBsAg', 'Hepatitis B surface antigen'], ['Anti-HBs, anti-HBc', 'Antibody to hepatitis B surface, core antigen'], ['VZV', 'Varicella zoster virus'], ['YEL-AND', 'Yellow fever vaccine-associated neurological disease'], ['YEL-AVD', 'Yellow fever vaccine-associated viscerotropic disease'], ['CKD', 'Chronic kidney disease'], ['CIN', 'Cervical intraepithelial neoplasia'], ['IM, ID', 'Intramuscular, intradermal'], ['B.E.', 'Buddhist Era (B.E. 2569 = 2026)']]],
  ['Mnemonics', [['4-2-2', '4 respiratory, 2 SI related, 2 combination vaccines'], ['SI', 'Sexual intercourse'], ['UBOT', 'Underlying, Behaviour, Occupation, Travel'], ['pHD RM', 'pneumococcal, Hepatitis A, Dengue, RSV, Meningococcal'], ['JYM', 'JE, Yellow fever, Meningococcal'], ['MV', 'MMR, Varicella']]],
];
const vAbbr = () => vPage('Abbreviations', 'As written in the Thai guideline.', V_ABB.map(([t, l]) => `<h2>${t}</h2><dl class="ab">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`).join(''));
function vMenu() {
  run = null; save();
  show(`<div class="intro"><h1 tabindex="-1">Vaccine self-test</h1><p class="sub">Adults and older adults, Thai guideline B.E. ${V_YEAR}</p>
  <form><fieldset><legend>How many patients?</legend><div class="pick row three">${[5, 10, 20].map((n, i) => `<label><input type="radio" name="num" value="${n}"${i ? '' : ' checked'}><span>${n}</span></label>`).join('')}</div></fieldset><button class="main">Start the test</button></form>
  <h2>Read first</h2><div class="read"><button type="button" class="plain" data-p="mnem">Mnemonics</button><button type="button" class="plain" data-p="det">Each vaccine</button><button type="button" class="plain" data-p="tab">Vaccine tables</button><button type="button" class="plain" data-p="abb">Abbreviations</button></div>
  <h2>How it works</h2><ul class="rules"><li>A random patient appears. Tick every vaccine the patient needs, then submit.</li><li>+1 for each vaccine needed, −1 for each one that is not indicated or contraindicated. A patient never scores below 0.</li><li>Optional vaccines do not change the score.</li><li>${V_LIMIT / 60} minutes for each patient. When time runs out, the answer is shown and you get no points.</li></ul>
  <button type="button" class="plain" id="back">Choose another exam</button></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  app.querySelector('form').addEventListener('submit', e => { e.preventDefault(); vStart(+new FormData(e.target).get('num')); });
  on('.read button', el => ({ mnem: vMnem, det: vDetails, tab: vTables, abb: vAbbr })[el.dataset.p]());
  document.getElementById('back').addEventListener('click', home);
}
function vPage(title, sub, html) {
  show(`<div class="intro"><h1 tabindex="-1">${title}</h1><p class="sub">${sub}</p>${html}<p class="src">Source: ${V_CITE}.</p><button type="button" class="plain" id="back">Back to the vaccine menu</button></div>`);
  app.querySelector('h1').focus({ preventScroll: true });
  document.getElementById('back').addEventListener('click', vMenu); vLinks();
}
const vBody = v => `<ul>${VAX[v][2].map(t => t[0] === '!' ? `<li class="no">${esc(t.slice(1))}</li>` : `<li>${esc(t)}</li>`).join('')}</ul>${v === 'hbv' ? V_HBV : v === 'pneu' ? V_PNEU : ''}<p class="src">Guideline ${VAX[v][1]}</p>`;
const V_HBV = `<h3>Anti-HBs &lt;10 mIU/mL: born after B.E. 2535, or 3 doses in the past</h3><ol class="flow"><li><b>Give 1 dose</b>, check anti-HBs after 1–2 months.<br>≥10: immune, stop. &lt;10: next step.</li><li><b>Give 2 more doses</b>, check anti-HBs.<br>≥10: immune, stop. &lt;10: next step.</li><li><b>Check HBsAg.</b><br>Positive: hepatitis B infection, refer for treatment. Negative: next step.</li><li><b>Give 3 more doses</b>, check anti-HBs.<br>≥10: immune. &lt;10: non-responder, no more vaccine.</li></ol>`;
const vRows = (head, rows) => `<div class="cards">${rows.map(([a, x, y]) => `<div><b>${a}</b><dl><dt>${head[0]}</dt><dd>${x}</dd>${y ? `<dt>${head[1]}</dt><dd>${y}</dd>` : ''}</dl></div>`).join('')}</div>`;
const V_PNEU = `<h3>Never vaccinated (Table 3)</h3>${vRows(['Option 1', 'Option 2'], [
  ['Age ≥50 not immunocompromised, or age ≥18 with chronic heart, lung or liver disease, diabetes, smoking, alcoholism', 'PCV20 once', 'PCV13 or PCV15, then consider PPSV23 after ≥1 year'],
  ['Age ≥50 immunocompromised, or age ≥18 with cochlear implant or CSF leak', 'PCV20 once', 'PCV13 or PCV15, then PPSV23 after ≥8 weeks'],
  ['Age 18–49 immunocompromised', 'PCV20 once', 'PCV13 or PCV15, then PPSV23 after ≥8 weeks, then PPSV23 after ≥5 years'],
  ['Stem cell transplant', 'PCV20 × 3, 1 month apart, then a 4th dose ≥6 months after dose 3 or ≥12 months after transplant, whichever is later', 'PCV13 or PCV15 × 3, 1 month apart, then PPSV23: ≥6 months after PCV13 dose 3, or ≥12 months after transplant if PCV15 was used'],
])}<h3>Vaccinated before (Table 4)</h3><p><b>Age ≥50, or age ≥18 with a chronic disease, not immunocompromised</b></p>${vRows(['Option 1', 'Option 2'], [
  ['PPSV23 only', 'PCV20 after ≥1 year', 'PCV13 or PCV15 after ≥1 year'],
  ['PCV13 or PCV15 only', 'PCV20 after ≥1 year', 'PPSV23 after ≥1 year'],
  ['PCV13 or PCV15, and PPSV23 before age 65', 'PCV20 after ≥5 years', 'PPSV23 at age ≥65: ≥1 year after PCV and ≥5 years after PPSV23'],
  ['PCV13 or PCV15, and PPSV23 at age ≥65', 'Consider PCV20 after ≥5 years', ''],
])}<p><b>Age ≥18, immunocompromised, cochlear implant or CSF leak</b></p>${vRows(['Option 1', 'Option 2'], [
  ['PPSV23 only', 'PCV20 after ≥1 year', 'PCV13 or PCV15 after ≥1 year'],
  ['PCV13 or PCV15 only', 'PCV20 after ≥1 year', 'PPSV23 after ≥8 weeks, then PPSV23 after ≥5 years. Review at 65.'],
  ['PCV13 or PCV15, and PPSV23 once', 'PCV20 after ≥5 years. Review at 65.', 'PPSV23: ≥8 weeks after PCV and ≥5 years after PPSV23. Review at 65.'],
  ['PCV13 or PCV15, and PPSV23 twice', 'PCV20 after ≥5 years. Review at 65.', ''],
])}`;

function vInfo(v) {
  const d = document.getElementById('info');
  d.querySelector('div').innerHTML = `<h2 tabindex="-1">${VAX[v][0]}</h2>${vBody(v)}`;
  d.showModal(); d.scrollTop = 0;
}
const vDetails = () => vPage('Each vaccine', 'Tap a vaccine to open it.', `<div class="det">${V_IDS.map(v => `<details><summary>${VAX[v][0]}</summary>${vBody(v)}</details>`).join('')}</div>`);

function vMnem() {
  const L = vLink, th = s => `<span lang="th">${s}</span>`;
  vPage('Mnemonics', 'By อ. พฤฒิพงศ์. Tap a vaccine name for details.', `<div class="mn">
  <section><h2>1. Recommend: 4-2-2</h2><ul><li><b>Respiratory 4:</b> ${L('flu')} for all. ${L('covid')}, ${L('pneu')} and ${L('rsv')} by age or risk.</li><li><b>SI related 2:</b> ${L('hpv')} (up to age 26), ${L('hbv')} (born before B.E. 2535)</li><li><b>Combination 2:</b> ${L('td')}, ${L('mmr')} (if not immune)</li></ul></section>
  <section><h2>2. Age</h2><table><tbody><tr><td>Under 50</td><td>${L('var')}</td></tr><tr><td>From 50</td><td>${L('rzv')}</td></tr><tr><td>From 60</td><td>${L('covid')}, high-dose ${L('flu')}</td></tr><tr><td>From 65</td><td>${L('pneu')}</td></tr><tr><td>From 75</td><td>${L('rsv')} (from 50 with risk)</td></tr></tbody></table></section>
  <section><h2>3. Risk: UBOT</h2><ul><li><b>U, underlying (pHD RM + COVID):</b> ${L('pneu')}, ${L('hav')}, ${L('den')}, ${L('rsv')}, ${L('men')}, ${L('covid')}</li>
  <li>Risk = ${th('ใจ ไต ตับ ปอด เบา อ้วน')} (dengue, RSV, COVID-19)</li><li>Pneumococcal = ${th('ใจ ไต ตับ ปอด เบา ไม่อ้วน แต่เพิ่ม เหล้า บุหรี่ ม้ามไม่มี')}. ${th('ไต')} means especially CKD stage 4–5.</li><li>Hepatitis A = ${th('ตับ')}, HIV, immunocompromised</li><li>Meningococcal = complement deficiency, asplenia, HIV with CD4 &lt;200</li>
  <li><b>B, behaviour:</b> ${L('mpox')}, ${L('hav')}</li><li><b>O, occupation:</b> ${L('rab')}</li><li><b>T, travel (JYM):</b> ${L('je')}, ${L('yf')}, ${L('men')}</li></ul></section>
  <section><h2>4. Live vaccines</h2><p class="big">${th('“เจ๊ แดง เล่น MV ตัวเหลือง”')}</p><ul><li>${th('เจ๊')} = ${L('je')}</li><li>${th('แดง')} = ${L('den')}</li><li>${th('MV')} = ${L('mmr')}, ${L('var')}</li><li>${th('เหลือง')} = ${L('yf')}</li></ul><p class="warn"><b>No live vaccine:</b> immunocompromised, HIV with CD4 &lt;200, pregnancy. For yellow fever in pregnancy: caution, shared decision.</p><p>${L('hpv')} and ${L('rzv')} are not live, but are also not given in pregnancy.</p></section>
  <section><h2>5. Pregnancy needs 3</h2><ul><li>${L('td')}: Tdap at 20–32 weeks</li><li>${L('flu')}: inactivated</li><li>${L('rsv')}: bivalent, 24–36 weeks</li></ul></section></div>`);
}

// R recommended, K with a risk or another indication, C consider, S shared decision, X contraindicated, N no guidance (Table 1) or see Table 1 (Table 2)
const V_STAT = { R: 'Recommended', K: 'With a risk factor', C: 'Consider', S: 'Shared decision', X: 'Contraindicated', N: 'No guidance' };
const ZVL = 'Zoster, live (ZVL)';
const V_T1 = { cols: ['18–26', '27–49', '50–64', '≥65'], rows: [
  ['td', ...Array(4).fill('R|Td every 10 years, once as Tdap')], ['flu', 'R', 'R', 'R|High dose from 60: consider', 'R|High dose: consider'], ['covid', 'K', 'K', 'K|To age 59;R|From age 60', 'R'],
  ['mmr', ...Array(4).fill('R|If not immune')], ['var', 'R|If not immune', 'R|If not immune', 'N', 'N'], ['hav', 'K', 'K', 'K', 'K'],
  ['hbv', 'R|See text: vaccinated at birth', 'R|Born before B.E. 2535: if not immune. Later: vaccinated at birth', 'R|If not immune', 'R|If not immune'], ['hpv', 'R', 'S', 'S', 'S'],
  ['pneu', 'K', 'K', 'K;C|Without risk', 'R'], ['rsv', 'K|Pregnancy;S|With a risk', 'K|Pregnancy;S|With a risk', 'K', 'K|Age 65–74;R|From age 75'],
  [ZVL, 'N', 'N', 'C', 'C'], ['rzv', 'K|Immunocompromised', 'K|Immunocompromised', 'R', 'R'], ['den', 'C', 'C', 'C', 'C'], ['je', 'K', 'K', 'K', 'K'], ['men', 'K', 'K', 'K', 'K'], ['mpox', 'K', 'K', 'K', 'K']] };
const V_T2 = { cols: ['Pregnancy', 'Health worker', 'Heart, lung, diabetes', 'CKD', 'Liver disease', 'No spleen', 'HIV', 'Immuno­compromised', 'After transplant', 'Traveller'], rows: [
  ['td', 'R|Tdap, TdaP or aP', ...Array(9).fill('R|Td every 10 years, once as Tdap')], ['flu', ...Array(10).fill('R')],
  ['covid', 'K', 'R', 'R', 'R', 'R', 'N', 'R|CD4 <200 or <15%', 'R', 'R', 'N'],
  ['mmr', 'X', 'R', 'R', 'R', 'R', 'R', 'R|CD4 ≥200 and ≥15%;X|CD4 <200', 'X', 'X|See text', 'R'], ['var', 'X', 'R', 'R', 'R', 'R', 'R', 'R|CD4 ≥200 and ≥15%;X|CD4 <200', 'X', 'X|See text', 'R'],
  ['hav', 'K', 'K', 'K', 'K', 'R', 'K', 'R', 'R', 'K', 'K'], ['hbv', 'K', 'R', 'R', 'R|Dose by stage', 'R', 'R', 'R|See text', 'R', 'R|Organ 4 doses, stem cell 3', 'R'],
  ['hpv', 'X', 'N', 'N', 'N', 'N', 'N', 'R', 'R', 'R', 'N'], ['pneu', 'K|PCV20', 'N', 'R', 'R', 'R', 'R', 'R', 'R', 'R', 'N'],
  ['rsv', 'R|Bivalent only', 'N', ...Array(3).fill('R|From age 50;S|Age 18–49'), 'N', ...Array(3).fill('R|From age 50;S|Age 18–49'), 'N'],
  [ZVL, 'X', 'N', 'N', 'N', 'N', 'N', 'X|CD4 <200', 'X', 'X', 'N'], ['rzv', 'X', 'N', 'N', 'C|Stage 5, age 18–49', 'N', 'N', 'R|CD4 <200', 'R', 'R', 'N'],
  ['den', 'X', 'N', 'R', 'R', 'R', 'N', 'X|CD4 <200', 'X', 'X', 'K'], ['je', 'X', 'N', 'N', 'N', 'N', 'N', 'X|CD4 <200', 'X', 'X', 'K'],
  ['men', 'S', 'N', 'N', 'N', 'N', 'R', 'R|CD4 <200', 'R|On complement inhibitor', 'R|On complement inhibitor', 'K'], ['yf', 'S', 'N', 'N', 'N', 'N', 'N', 'X|CD4 <200', 'X', 'X', 'K'], ['rab', 'K', ...Array(8).fill('N'), 'K|2 doses']] };
function vTables() {
  const name = r => VAX[r] ? vLink(r) : r, none = t => t === V_T2 ? 'See the age table' : V_STAT.N;
  const cell = (c, t) => c.split(';').map(x => { const [s, n] = x.split('|'); return `<span class="st ${s}"><b>${s === 'N' ? none(t) : V_STAT[s]}</b>${n ? esc(n) : ''}</span>`; }).join('');
  const block = (id, t, title, legend) => `<h2>${title}</h2><label class="sel">${legend}<select id="${id}">${t.cols.map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></label><div id="${id}v"></div>
  <details><summary>Show the full table (swipe sideways)</summary><div class="wide"><table><thead><tr><th>Vaccine</th>${t.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(([v, ...c]) => `<tr><th>${name(v)}</th>${c.map(x => `<td>${cell(x, t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  vPage('Vaccine tables', 'Pick an age or a condition to see its vaccines.', block('t1', V_T1, 'By age (Table 1)', 'Age in years') + block('t2', V_T2, 'By condition (Table 2)', 'Condition'));
  for (const [id, t] of [['t1', V_T1], ['t2', V_T2]]) {
    const sel = document.getElementById(id), out = document.getElementById(id + 'v');
    const draw = () => { out.innerHTML = `<table class="one"><tbody>${t.rows.map(r => `<tr><td>${name(r[0])}</td><td>${cell(r[+sel.value + 1], t)}</td></tr>`).join('')}</tbody></table>`; out.querySelectorAll('.vl').forEach(b => b.addEventListener('click', () => vInfo(b.dataset.v))); };
    sel.addEventListener('change', draw); draw();
  }
}
