'use strict';
const A=window.ABX,DR=A.dr,$=i=>document.getElementById(i);
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),COV=un(A.cov),MIX=un(A.mix),NO=A.org.length;
const NAME={AMP:'Ampicillin',PEN:'Penicillin G',CLOX:'Cloxacillin',CFZ:'Cefazolin',CRO:'Ceftriaxone',CAZ:'Ceftazidime',FEP:'Cefepime',AUG:'Amoxicillin-clavulanate',SCFP:'Cefoperazone-sulbactam',TZP:'Piperacillin-tazobactam',ETP:'Ertapenem',IPM:'Imipenem',MEM:'Meropenem',GEN:'Gentamicin',AK:'Amikacin',CIP:'Ciprofloxacin',LVX:'Levofloxacin',SXT:'Co-trimoxazole',DA:'Clindamycin',VA:'Vancomycin',COL:'Colistin',TGC:'Tigecycline',LNZ:'Linezolid'};
// lower = narrower / preferred first (follows WHO AWaRe order: Access < Watch < Reserve)
const COST={AMP:1,PEN:1,CLOX:1,CFZ:1,SXT:1.5,GEN:2,DA:2,AUG:2,AK:2.5,CRO:3,CIP:3.5,LVX:4,CAZ:4,FEP:4.5,VA:4,TZP:5,SCFP:5,ETP:6,IPM:8,MEM:8,LNZ:9,TGC:9,COL:10};
const PCN=['AMP','PEN','CLOX','AUG','TZP'],CEPH=['CFZ','CRO','CAZ','FEP','SCFP'],CARB=['ETP','IPM','MEM'],BL=[...PCN,...CEPH,...CARB],AG=['GEN','AK'],FQ=['CIP','LVX'],RES=['COL','TGC','LNZ'];
const S={dept:'MED',icu:0,sex:'M',src:'BLOOD',ons:'C',org:'K',goal:80,cp:'0',all:0,preg:0,hd:0,rx:[]};
const F=[['dept','Ward',[['MED','MED'],['SX','Sx'],['ORTHO','Ortho'],['OB','OB'],['PED','PED'],['OTHER','Other']]],['icu','อยู่ ICU',[[0,'ไม่ใช่'],[1,'ICU']]],['src','Specimen',[['BLOOD','Blood'],['URINE','Urine'],['SPUTUM','Sputum'],['PUS','Pus / tissue'],['CSF','CSF'],['PD','PD fluid'],['FLUID','น้ำในช่องอื่น (pleural, ascites, bile, ข้อ)']]],['ons','ที่มาของการติดเชื้อ',[['C','Community'],['H','Nosocomial (นอน รพ. ≥ 3 วัน)']]],['sex','เพศ',[['M','ชาย'],['F','หญิง']]]];
const F2=[['hd','ล้างไต',[[0,'ไม่'],[1,'HD']]],['cp','ตับ (Child-Pugh)',[['0','ปกติ'],['A','A'],['B','B'],['C','C']]],['goal','เป้าความครอบคลุมของข้อ 2 และ 3',[[70,'70%'],[80,'80%'],[90,'90%']]],['org','ข้อ 3 เน้นปลอดภัยต่อ',[['K','ไต'],['L','ตับ']]],['all','แพ้ penicillin/cephalosporin รุนแรง',[[0,'ไม่'],[1,'แพ้']]],['preg','ตั้งครรภ์',[[0,'ไม่'],[1,'ตั้งครรภ์']]]];
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function chips(host,def){$(host).innerHTML=def.filter(d=>d[0]!=='preg'||S.sex==='F').map(([k,l,o])=>`<div class="lb">${l}</div><div class="ch" role="group" aria-label="${l}">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`).join('')}</div>`).join('');}
const val=i=>{const v=parseFloat($(i).value);return v>0?v:null};
const age=()=>{const v=parseFloat($('age').value);if(!(v>=0))return null;return $('au').value==='y'?v:$('au').value==='m'?v/12:v/365.25};
const ag=a=>a<1?0:a<15?1:a<40?2:a<65?3:4;
function cell(){const a=age();if(a===null)return -1;return ((((A.src.indexOf(S.src)*2+(S.ons==='H'?1:0))*6+A.dept.indexOf(S.dept))*2+S.icu)*5+ag(a))*2+(S.sex==='F'?1:0);}
const N=DR.length;
function rid(r){const x=r.map(d=>DR.indexOf(d)).sort((p,q)=>p-q);if(x.length===1)return x[0];const[i,j]=x;return N+i*(2*N-i-1)/2+(j-i-1);}
const cov=(c,r)=>COV[c*A.nr+rid(r)];
function crcl(){const a=age(),w=val('wt'),cr=val('cr'),h=val('ht');if(a===null||!cr)return null;
 if(a<18)return h?{v:.413*h/cr,m:'eGFR (bedside Schwartz) mL/min/1.73 m²',ped:1}:null;
 if(!w)return null;let u=w,b='น้ำหนักจริง';if(h&&h>=152){const i=(S.sex==='F'?45.5:50)+2.3*(h/2.54-60);if(w>1.2*i){u=i+.4*(w-i);b='adjusted BW '+u.toFixed(0)+' kg'}}
 return{v:(140-a)*u/(72*cr)*(S.sex==='F'?.85:1),m:'CrCl (Cockcroft-Gault, '+b+') mL/min'};}
const B=(c,l)=>{for(const[m,t]of l)if(c>=m)return t};
const DOSE={ // c = CrCl; csf = meningitis dose
AMP:(c,x)=>x?B(c,[[50,'2 g q4h'],[30,'2 g q8h'],[15,'2 g q12h'],[0,'2 g q24h']]):B(c,[[30,'2 g q6h'],[15,'2 g q8h'],[0,'2 g q12h']]),
PEN:c=>B(c,[[50,'2–4 MU q4h'],[10,'75% ของขนาดปกติ q4h'],[0,'25–50% ของขนาดปกติ']]),CLOX:()=>'2 g q4–6h ไม่ต้องปรับตามไต',CFZ:c=>B(c,[[35,'2 g q8h'],[11,'1 g q12h'],[0,'1 g q24h']]),
CRO:(c,x)=>x?'2 g q12h ไม่ต้องปรับตามไต':'2 g q24h ไม่ต้องปรับตามไต',CAZ:c=>B(c,[[51,'2 g q8h'],[31,'2 g q12h'],[16,'2 g q24h'],[0,'1 g q24h']]),FEP:c=>B(c,[[61,'2 g q8h'],[30,'2 g q12h'],[11,'2 g q24h'],[0,'1 g q24h']]),
AUG:c=>B(c,[[30,'1.2 g IV q8h'],[10,'1.2 g แล้ว 600 mg q12h'],[0,'1.2 g แล้ว 600 mg q24h']]),SCFP:c=>B(c,[[30,'สูตร 1:1 2–4 g/วัน แบ่ง q12h (รุนแรงได้ถึง 8 g/วัน)'],[15,'จำกัด sulbactam ไม่เกิน 1 g q12h'],[0,'จำกัด sulbactam ไม่เกิน 500 mg q12h']]),
TZP:c=>B(c,[[41,'4.5 g q6h'],[20,'3.375 g q6h'],[0,'2.25 g q6–8h']]),ETP:c=>B(c,[[31,'1 g q24h'],[0,'500 mg q24h']]),IPM:c=>B(c,[[60,'500 mg q6h'],[30,'500 mg q8h'],[15,'500 mg q12h'],[0,S.hd?'250–500 mg q12h':'ไม่แนะนำถ้าไม่ได้ล้างไต (เสี่ยงชัก)']]),
MEM:(c,x)=>{const d=x?'2 g':'1 g',h=x?'1 g':'500 mg';return B(c,[[51,d+' q8h'],[26,d+' q12h'],[10,h+' q12h'],[0,h+' q24h']])},
GEN:c=>B(c,[[60,'5 mg/kg q24h'],[40,'5 mg/kg q36h'],[20,'5 mg/kg q48h'],[0,'ให้ครั้งเดียว แล้วปรับตามระดับยา']]),AK:c=>B(c,[[60,'15 mg/kg q24h'],[40,'15 mg/kg q36h'],[20,'15 mg/kg q48h'],[0,'ให้ครั้งเดียว แล้วปรับตามระดับยา']]),
CIP:c=>B(c,[[30,'400 mg IV q8–12h'],[0,'400 mg IV q24h']]),LVX:c=>B(c,[[50,'750 mg q24h'],[20,'750 mg q48h'],[0,'750 mg แล้ว 500 mg q48h']]),SXT:c=>B(c,[[31,'TMP 8–10 mg/kg/วัน แบ่ง q8–12h'],[15,'ลดเหลือ 50%'],[0,'ควรเลี่ยง']]),
DA:()=>'600 mg q8h ไม่ต้องปรับตามไต',VA:c=>'load 25 mg/kg แล้ว '+B(c,[[50,'15–20 mg/kg q12h'],[20,'15–20 mg/kg q24h'],[0,'ปรับตามระดับยา']])+' (เป้า AUC 400–600)',
COL:c=>'load 300 mg CBA แล้ว '+B(c,[[90,'360'],[80,'340'],[70,'300'],[60,'275'],[50,'245'],[40,'220'],[30,'195'],[20,'175'],[10,'160'],[5,'145'],[0,'130']])+' mg CBA/วัน แบ่ง q12h',
TGC:()=>S.cp==='C'?'load 100 mg แล้ว 25 mg q12h (Child-Pugh C)':'load 100 mg แล้ว 50 mg q12h',LNZ:()=>'600 mg q12h ไม่ต้องปรับตามไต'};
const LIV={CRO:'ตับและไตเสื่อมร่วมกัน: ไม่เกิน 2 g/วัน',SCFP:'cefoperazone ขับทางน้ำดี ถ้าไตเสื่อมร่วมด้วยไม่เกิน 2 g/วัน และเฝ้าดู INR',DA:'ตับเสื่อมมาก: ใช้อย่างระวัง ติดตาม LFT',AUG:'เสี่ยงตับอักเสบแบบ cholestatic',CLOX:'เสี่ยงตับอักเสบ ติดตาม LFT',SXT:'ตับเสื่อมมาก: ควรเลี่ยง',LNZ:'ติดตามเกล็ดเลือด',TGC:'ติดตาม LFT',TZP:'ไม่ต้องปรับตามตับ'};
function doses(r){const k=crcl(),a=age();if(a!==null&&a<18)return '<div class="sm">เด็ก: ใช้ขนาดยาตามน้ำหนักจากคู่มือยาเด็ก แอปนี้ยังไม่คำนวณให้</div>';
 return r.map(d=>{const c=S.hd?0:k?k.v:null;let t=c===null?DOSE[d](999,S.src==='CSF')+' <span class="sm">(ขนาดไตปกติ ใส่ Cr และน้ำหนักเพื่อปรับ)</span>':DOSE[d](c,S.src==='CSF');
 if(S.hd)t+=' <span class="sm">(วันล้างไตให้หลังล้าง)</span>';if((S.cp==='B'||S.cp==='C')&&LIV[d])t+=`<br><span class="sm">ตับ: ${LIV[d]}</span>`;return `<div class="ds"><b>${NAME[d]}</b> ${t}</div>`}).join('');}
function okDrug(d){const a=age(),neo=a!==null&&a<=28/365.25,p=S.src;
 if(AG.includes(d)&&(p==='PUS'||p==='SPUTUM'))return false; // poor penetration / inactivated in pus and sputum
 if(d==='FEP')return false; // not on the lab panel since 2025: selectable, never recommended
 if(p==='URINE'&&['TGC','DA','LNZ','CLOX','PEN'].includes(d))return false;if((p==='BLOOD'||p==='PD')&&d==='TGC')return false;
 if(a<18&&(FQ.includes(d)||d==='TGC'))return false;if(neo&&['CRO','SXT'].includes(d))return false;
 if(S.preg&&S.sex==='F'&&[...FQ,...AG,'TGC','COL','SXT'].includes(d))return false;if(S.all&&(PCN.includes(d)||CEPH.includes(d)))return false;
 const k=crcl(),c=S.hd?0:k&&!k.ped?k.v:999;if(c<50&&AG.includes(d))return false;if(c<15&&(d==='SXT'||(d==='IPM'&&!S.hd)))return false;if(S.cp==='C'&&d==='SXT')return false;return true;}
// Only regimens used in practice are ever recommended; any pair can still be looked up by hand.
const ANTI=['SCFP','TZP','IPM','MEM'],MAIN=['CRO','CAZ','SCFP','TZP','ETP','IPM','MEM'];
function okPair(r){if(!r.every(okDrug))return false;const p=S.src,H=S.ons==='H',a=age(),has=d=>r.includes(d),oth=d=>r.find(x=>x!==d);
 if(r.length===1){const d=r[0];if(['VA','COL','TGC','LNZ','PEN'].includes(d))return false;if([...AG,'CIP'].includes(d))return p==='URINE';
  if(d==='SXT')return p==='URINE'||p==='PUS';if(d==='DA'||d==='CLOX')return p==='PUS';if(d==='LVX')return p!=='BLOOD'&&p!=='PD';return true;}
 if(has('VA')){const o=oth('VA');return p!=='URINE'&&(MAIN.includes(o)||(S.all&&['LVX','CIP','AK','GEN'].includes(o)));}
 if(has('LNZ'))return H&&ANTI.includes(oth('LNZ'));if(has('COL'))return H&&ANTI.includes(oth('COL'));
 if(has('TGC'))return H&&['PUS','FLUID','SPUTUM'].includes(p)&&ANTI.includes(oth('TGC'));
 if(has('AK'))return MAIN.includes(oth('AK'));if(has('GEN'))return has('AMP')&&(a<1||S.dept==='OB');
 if(has('DA'))return p==='PUS'&&(has('CRO')||has('CAZ'));if(has('LVX'))return p==='SPUTUM'&&['CRO','CAZ','SCFP','TZP','MEM'].includes(oth('LVX'));return false;}
const ALL=[];DR.forEach((d,i)=>{ALL.push([d]);DR.slice(i+1).forEach(e=>ALL.push([d,e]))});
const cost=r=>r.reduce((s,d)=>s+COST[d],0)+(r.length>1?3:0)+(r.includes('VA')&&r.includes('TZP')?2:0);
function pick(c){const L=ALL.filter(okPair).map(r=>({r,p:cov(c,r),k:cost(r)}));if(!L.length)return null;
 const best=l=>{const m=Math.max(...l.map(x=>x.p));return l.filter(x=>x.p>=m-1).sort((a,b)=>a.k-b.k||b.p-a.p)[0]};
 const T=S.goal,isC=x=>x.r.some(d=>CARB.includes(d))?1:0,ord=(a,b)=>isC(a)-isC(b)||a.k-b.k||b.p-a.p; // a carbapenem only when nothing else is good enough
 const narrow=l=>{if(!l.length)return null;const ok=l.filter(x=>x.p>=T);if(ok.length)return{...ok.sort(ord)[0],met:1};const m=Math.max(...l.map(x=>x.p));return{...l.filter(x=>x.p>=m-5).sort(ord)[0],met:0}};
 const nr=L.filter(x=>!x.r.some(d=>RES.includes(d)));
 return{max:best(L),rat:narrow(nr),safe:narrow(nr.filter(x=>!x.r.some(d=>AVOID[S.org].includes(d)))),T};}
const AVOID={K:['GEN','AK','COL','VA','SXT'],L:['AUG','CLOX','SCFP','SXT','DA','TGC','GEN','AK']};
const row=(t,x,n)=>`<div class="r"><div class="t">${t}</div><div class="hd"><b>${x.r.map(d=>NAME[d]).join(' + ')}</b><span class="pc">${x.p}%</span></div><div class="bar"><i style="width:${x.p}%"></i></div>${doses(x.r)}${n?`<div class="nt">${n}</div>`:''}</div>`;
function meningitis(){const a=age(),neo=a<=28/365.25;const r=S.ons==='H'?['VA','MEM']:neo?null:['CRO','VA'];
 let h=`<div class="nt">CSF เพาะเชื้อขึ้นเพียงไม่กี่สิบรายใน 5 ปี ข้อมูลไม่พอให้คำนวณยา จึงแสดงสูตรมาตรฐานแทน</div>`;
 if(!r)return h+'<div class="ds"><b>ทารกแรกเกิด:</b> ampicillin + cefotaxime (หรือ aminoglycoside) เลี่ยง ceftriaxone</div>';
 if(S.all&&r.includes('CRO'))return h+'<div class="ds">แพ้ β-lactam รุนแรง: ปรึกษา ID</div>';
 return h+`<div class="ds"><b>${r.map(d=>NAME[d]).join(' + ')}</b></div>${doses(r)}${S.ons==='C'&&(a>=50||S.preg)?'<div class="ds">เพิ่ม ampicillin เพื่อครอบคลุม Listeria (อายุ ≥ 50 ปี ตั้งครรภ์ หรือภูมิคุ้มกันต่ำ)</div>':''}${S.ons==='C'&&!neo?'<div class="ds sm">ให้ dexamethasone ก่อนหรือพร้อมยาเข็มแรก</div>':''}`;}
function draw(){if(S.sex!=='F')S.preg=0;chips('f',F);chips('f2',F2);
 $('dg').innerHTML=DR.map(d=>`<button data-d="${d}" aria-pressed="${S.rx.includes(d)}">${NAME[d]}</button>`).join('');upd();}
function upd(){const c=cell(),k=crcl(),a=age();
 $('crcl').innerHTML=k?`<b>${k.v.toFixed(0)}</b> ${k.m}${k.v<50?'<div class="nt">ถ้าเป็น AKI ค่านี้เชื่อถือไม่ได้ และไม่ควรลดขนาด β-lactam ใน 24–48 ชั่วโมงแรก</div>':''}`:`<span class="sm">${a!==null&&a<18?'ใส่ Cr และส่วนสูงเพื่อคำนวณ eGFR':'ใส่ Cr และน้ำหนักเพื่อคำนวณ CrCl'}</span>`;
 if(c<0){$('rec').textContent='ใส่อายุก่อน';$('mine').innerHTML='';$('mix').innerHTML='';return}
 const top=[...Array(NO).keys()].map(i=>[i,MIX[c*NO+i]]).filter(x=>x[1]>=3).sort((x,y)=>y[1]-x[1]).slice(0,8);
 if(S.rx.length){const p=cov(c,S.rx),bad=S.rx.filter(d=>!okDrug(d)&&d!=='FEP');let h=row('โอกาสตรงเชื้อ',{r:S.rx,p},[S.rx.includes('FEP')?'แล็บไม่ได้รายงาน cefepime ตั้งแต่ปี 2025 ตัวเลขนี้จึงเป็นค่าประมาณ':'',bad.length?bad.map(d=>NAME[d]).join(', ')+' ไม่เหมาะกับผู้ป่วยหรือตำแหน่งติดเชื้อนี้':''].filter(Boolean).join('<br>'));
  h+=`<table><tr><th>เชื้อ</th><th>พบ</th>${S.rx.map(d=>`<th>${d} %S</th>`).join('')}</tr>${top.map(([i,q])=>{const o=A.orgs[i+S.ons];return `<tr><td>${esc(A.org[i])}</td><td>${q}%</td>${S.rx.map(d=>{const v=o.s?o.s[DR.indexOf(d)]:null;return v===null?'<td>–</td>':`<td class="${v<50?'lo':''}">${v}</td>`}).join('')}</tr>`}).join('')}</table><div class="sm">%S เป็นค่าของทั้งโรงพยาบาล แยก community/nosocomial</div>`;$('mine').innerHTML=h}else $('mine').innerHTML='<p class="sm">แตะเลือกยาเพื่อดูโอกาสตรงเชื้อ</p>';
 const n=A.n[c],few=n[1]<30;let h='';
 if(S.src==='CSF')h=meningitis();else{const p=pick(c);if(!p)h='<p>ไม่มียาที่ผ่านเงื่อนไข ปรึกษา ID</p>';else{
  const low=x=>x.met?'':`ไม่มียาในเงื่อนไขนี้ที่ถึงเป้า ${p.T}% นี่คือสูตรที่ใกล้ค่าสูงสุด ถ้าอาการหนักให้ดูข้อ 1`;
  h=row('1. กว้างที่สุด: ผู้ป่วยหนัก / septic shock',p.max,p.max.r.some(d=>RES.includes(d))?'มียากลุ่ม Reserve ควรปรึกษา ID ก่อนใช้':'')+(p.rat?row(`2. Rational ที่สุด: แคบสุดที่ถึงเป้า ${p.T}% และเลี่ยง carbapenem ถ้ามีตัวอื่น`,p.rat,low(p.rat)):'')+(p.safe?row(S.org==='K'?'3. ปลอดภัยต่อไต: ไม่มี aminoglycoside, colistin, vancomycin, co-trimoxazole':'3. ปลอดภัยต่อตับ: ไม่มี amoxi-clav, cloxacillin, cefoperazone-sulbactam, co-trimoxazole, clindamycin, tigecycline, aminoglycoside',p.safe,low(p.safe)):'');}}
 if(S.ons==='C'&&['BLOOD','SPUTUM','PUS'].includes(S.src))h+='<div class="nt">เบาหวาน ไตวาย หรือสัมผัสดินและน้ำ: คิดถึง melioidosis ซึ่ง ceftriaxone ไม่พอ ใช้ ceftazidime หรือ meropenem</div>';
 if(S.ons==='C'&&S.src==='SPUTUM')h+='<div class="nt">CAP รุนแรง: เพิ่มยาคลุม atypical (ผลเพาะเชื้อไม่เห็นเชื้อกลุ่มนี้)</div>';
 if(S.src==='SPUTUM')h+='<div class="sm">เชื้อใน sputum อาจเป็นแค่ colonization ตัวเลขจึงอาจต่ำกว่าความจริง</div>';
 h+=`<div class="sm">ข้อมูลของ ward และ specimen นี้: ${n[1]<10?'น้อยกว่า 10':'ประมาณ '+n[1].toLocaleString()} ราย${few?' <b class="lo">ข้อมูลน้อย ใช้ค่าของทั้งโรงพยาบาลช่วยถ่วง</b>':''} · ตรงทั้งอายุและเพศ: ${n[0]<10?'น้อยกว่า 10':'ประมาณ '+n[0].toLocaleString()} ราย</div>`;$('rec').innerHTML=h;
 $('mix').innerHTML=top.map(([i,q])=>`<div class="hd"><i>${esc(A.org[i])}</i><span>${q}%</span></div><div class="bar"><i style="width:${q}%"></i></div>`).join('');}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='home')return;if(b.dataset.k){const v=b.dataset.v;S[b.dataset.k]=/^(0|1|70|80|90)$/.test(v)&&b.dataset.k!=='cp'?+v:v}else if(b.dataset.d){const d=b.dataset.d;S.rx=S.rx.includes(d)?S.rx.filter(x=>x!==d):[...S.rx,d].slice(-2)}draw()});
['age','au','wt','cr','ht'].forEach(i=>$(i).addEventListener('input',upd));draw();
$('home').addEventListener('click',()=>location.assign('../'));
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js');
