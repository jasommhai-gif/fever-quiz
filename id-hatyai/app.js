'use strict';
const A=window.ABX,DR=A.dr,$=i=>document.getElementById(i);
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),COV=un(A.cov),MIX=un(A.mix),NO=A.org.length;
const NAME={AMP:'Ampicillin',PEN:'Penicillin G',CLOX:'Cloxacillin',CFZ:'Cefazolin',CRO:'Ceftriaxone',CAZ:'Ceftazidime',FEP:'Cefepime',AUG:'Augmentin',SCFP:'Sulperazone',TZP:'Tazocin',ETP:'Ertapenem',IPM:'Imipenem',MEM:'Meropenem',GEN:'Gentamicin',AK:'Amikacin',CIP:'Ciprofloxacin',LVX:'Levofloxacin',SXT:'Bactrim',DA:'Clindamycin',VA:'Vancomycin',COL:'Colistin',TGC:'Tigecycline',LNZ:'Linezolid',AZM:'Azithromycin',MTZ:'Metronidazole',SUL:'Sulbactam'};
// lower = narrower / preferred first (follows WHO AWaRe order: Access < Watch < Reserve)
const COST={AMP:1,PEN:1,CLOX:1,CFZ:1,SXT:1.5,GEN:2,DA:2,AUG:2,AK:2.5,CRO:3,CIP:3.5,LVX:4,CAZ:4,FEP:4.5,VA:4,TZP:5,SCFP:5,ETP:6,IPM:8,MEM:8,LNZ:9,TGC:9,COL:10};
const PCN=['AMP','PEN','CLOX','AUG','TZP'],CEPH=['CFZ','CRO','CAZ','FEP','SCFP'],CARB=['ETP','IPM','MEM'],BL=[...PCN,...CEPH,...CARB],AG=['GEN','AK'],FQ=['CIP','LVX'],RES=['COL','TGC','LNZ'];
// Not orderable here (person, 2026-12-27): no cefepime or gentamicin in the hospital; linezolid and tigecycline need ID.
const OFF=['FEP','GEN','LNZ','TGC'];
const PICK=[['Penicillin',['AMP','AUG','CLOX','PEN']],['Cephalosporin',['CFZ','CAZ','CRO']],['BL/BLI',['SCFP','TZP']],['Carbapenem',['ETP','IPM','MEM']],['อื่น ๆ',['AK','SXT','CIP','DA','COL','LVX','VA']]];
const S={dept:'MED',icu:0,sex:'M',src:'BLOOD',ons:'C',all:0,preg:0,rrt:'0',gram:'0',rx:[]};
const F=[['dept','Ward',[['MED','MED'],['SX','Sx'],['ORTHO','Ortho'],['OB','OB'],['PED','PED'],['OTHER','Other']]],['icu','อยู่ ICU',[[0,'ไม่ใช่'],[1,'ICU']]],['src','Specimen',[['BLOOD','Blood'],['URINE','Urine'],['SPUTUM','Sputum'],['PUS','Pus / tissue'],['CSF','CSF'],['PD','PD fluid'],['FLUID','น้ำในช่องอื่น (pleural, ascites, bile, ข้อ)']]],['ons','ที่มาของการติดเชื้อ',[['C','Community (ไม่เคยนอน รพ. ภายใน 90 วัน)'],['H','Nosocomial (นอน รพ. ≥ 3 วัน หรือเคยนอน รพ. ภายใน 90 วัน)']]],['gram','Gram stain (ถ้ารู้)',[['0','ไม่รู้'],['GPC','GP cocci (cluster)'],['CHAIN','GP cocci in chain'],['GPB','GP bacilli'],['GNB','GN bacilli'],['GND','GN diplococci (A. baumannii)']]],['sex','เพศ',[['M','ชาย'],['F','หญิง']]]];
const F2=[['rrt','ล้างไต',[['0','ไม่'],['HD','HD'],['SLED','SLED'],['CRRT','CRRT'],['PD','PD']]],['all','แพ้ penicillin/cephalosporin รุนแรง',[[0,'ไม่'],[1,'แพ้']]],['preg','ตั้งครรภ์',[[0,'ไม่'],[1,'ตั้งครรภ์']]]];
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function chips(host,def){$(host).innerHTML=def.filter(d=>(d[0]!=='preg'||(S.sex==='F'&&pregAge()))).map(([k,l,o])=>`<div class="lb">${l}</div><div class="ch" role="group" aria-label="${l}">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`).join('')}</div>`).join('');}
const val=i=>{const v=parseFloat($(i).value);return v>0?v:null};
const age=()=>{const v=parseFloat($('age').value);if(!(v>=0))return null;return $('au').value==='y'?v:$('au').value==='m'?v/12:v/365.25};
const ag=a=>a<1?0:a<15?1:a<40?2:a<65?3:4;
function cell(){const a=age();if(a===null)return -1;return ((((A.src.indexOf(S.src)*2+(S.ons==='H'?1:0))*6+A.dept.indexOf(S.dept))*2+S.icu)*5+ag(a))*2+(S.sex==='F'?1:0);}
const N=DR.length;
function rid(r){const x=r.map(d=>DR.indexOf(d)).sort((p,q)=>p-q);if(x.length===1)return x[0];if(x.length===3){const k=x.map(i=>DR[i]).join();return A.nr-A.tri.length+A.tri.findIndex(t=>t.join()===k);}const[i,j]=x;return N+i*(2*N-i-1)/2+(j-i-1);}
// Gram stain known: coverage among episodes with that morphology only (gram.js)
const GR=window.GRAM,GC={};Object.keys(GR).forEach(k=>GC[k]=un(GR[k].cov));
const cls=()=>GC[S.gram]?S.gram:'',gpos=()=>['GPC','CHAIN','GPB'].includes(S.gram);
function gcell(){return (((A.src.indexOf(S.src)*2+(S.ons==='H'?1:0))*6+A.dept.indexOf(S.dept))*2+S.icu)*2+(ag(age())<=1?1:0);}
const cov=(c,r)=>{const g=cls();return g?GC[g][gcell()*A.nr+rid(r)]:COV[c*A.nr+rid(r)]};
// 3 or 4 drugs picked by hand (combo.js): best regimen with one drug fewer + stored gain. Until it is unpacked, or on
// a browser that cannot unpack it, the best smaller regimen is shown as a lower limit.
const CB=window.COMBO,CI=new Map();let CE=null;
(()=>{const n=CB.pk.length,f=(a,k,i)=>{if(!k){CI.set(a.join(),CI.size);return}for(;i<n;i++)f([...a,i],k-1,i+1)};f([],3,0);f([],4,0);})();
if(window.DecompressionStream)new Response(new Blob([un(CB.z)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(b=>{CE=new Uint8Array(b);upd()}).catch(()=>{});
function covN(c,r){if(r.length<3)return cov(c,r);const x=r.map(d=>CB.pk.indexOf(d)).sort((p,q)=>p-q),m=Math.max(...r.map((_,i)=>covN(c,r.filter((_,j)=>j!==i)))),g=cls();
 return m+(CE?CE[CI.get(x.join())*CB.n+(g?CB.g[g]+gcell():c)]:0);}
const MAXRX=4;
const GEN1={GPC:['Staphylococcus'],CHAIN:['Streptococcus','Enterococcus']},gOf=n=>{const g=n.split(' ')[0];return GEN1.GPC.includes(g)?'GPC':GEN1.CHAIN.includes(g)?'CHAIN':['Neisseria','Moraxella','Acinetobacter'].includes(g)?'GND':g==='Listeria'?'GPB':'GNB'};
function crcl(){const a=age(),w=val('wt'),cr=val('cr');if(a===null||a<18||!cr||!w)return null;return(140-a)*w/(72*cr)*(S.sex==='F'?.85:1);}
const RRT=()=>S.rrt!=='0';
const B=(c,l)=>{for(const[m,t]of l)if(c>=m)return t};
const DOSE={ // c = CrCl; csf = meningitis dose
AMP:(c,x)=>x?B(c,[[50,'2 g q4h'],[30,'2 g q8h'],[15,'2 g q12h'],[0,'2 g q24h']]):B(c,[[30,'2 g q6h'],[15,'2 g q8h'],[0,'2 g q12h']]),
PEN:c=>B(c,[[50,'2–4 MU q4h'],[10,'75% ของขนาดปกติ q4h'],[0,'25–50% ของขนาดปกติ']]),CLOX:()=>'2 g q4–6h ไม่ต้องปรับตามไต',CFZ:c=>B(c,[[35,'2 g q8h'],[11,'1 g q12h'],[0,'1 g q24h']]),
CRO:(c,x)=>x?'2 g q12h ไม่ต้องปรับตามไต':'2 g q24h ไม่ต้องปรับตามไต',CAZ:c=>B(c,[[51,'2 g q8h'],[31,'2 g q12h'],[16,'2 g q24h'],[0,'1 g q24h']]),FEP:c=>B(c,[[61,'2 g q8h'],[30,'2 g q12h'],[11,'2 g q24h'],[0,'1 g q24h']]),
AUG:c=>B(c,[[30,'1.2 g IV q8h'],[10,'1.2 g แล้ว 600 mg q12h'],[0,'1.2 g แล้ว 600 mg q24h']]),SCFP:c=>B(c,[[30,'สูตร 1:1 2–4 g/วัน แบ่ง q12h (รุนแรงได้ถึง 8 g/วัน)'],[15,'จำกัด sulbactam ไม่เกิน 1 g q12h'],[0,'จำกัด sulbactam ไม่เกิน 500 mg q12h']]),
TZP:c=>B(c,[[41,'4.5 g q6h'],[20,'3.375 g q6h'],[0,'2.25 g q6–8h']]),ETP:c=>B(c,[[31,'1 g q24h'],[0,'500 mg q24h']]),IPM:c=>B(c,[[60,'500 mg q6h'],[30,'500 mg q8h'],[15,'500 mg q12h'],[0,'ไม่แนะนำถ้าไม่ได้ล้างไต (เสี่ยงชัก)']]),
MEM:(c,x)=>{const d=x?'2 g':'1 g',h=x?'1 g':'500 mg';return B(c,[[51,d+' q8h'],[26,d+' q12h'],[10,h+' q12h'],[0,h+' q24h']])},
GEN:c=>B(c,[[60,'5 mg/kg q24h'],[40,'5 mg/kg q36h'],[20,'5 mg/kg q48h'],[0,'ให้ได้ครั้งเดียว ไม่ให้ซ้ำ แล้วเปลี่ยนยา']]),AK:c=>B(c,[[60,'15 mg/kg q24h'],[40,'15 mg/kg q36h'],[20,'15 mg/kg q48h'],[0,'ให้ได้ครั้งเดียว ไม่ให้ซ้ำ แล้วเปลี่ยนยา']]),
CIP:c=>B(c,[[30,'400 mg IV q8–12h'],[0,'400 mg IV q24h']]),LVX:c=>B(c,[[50,'750 mg q24h'],[20,'750 mg q48h'],[0,'750 mg แล้ว 500 mg q48h']]),SXT:c=>B(c,[[31,'TMP 8–10 mg/kg/วัน แบ่ง q8–12h'],[15,'ลดเหลือ 50%'],[0,'ควรเลี่ยง']]),
DA:()=>'600 mg q8h ไม่ต้องปรับตามไต',VA:c=>'load 25 mg/kg (ไม่เกิน 3 g) แล้ว '+B(c,[[50,'15–20 mg/kg q12h'],[20,'15–20 mg/kg q24h'],[0,'ให้ซ้ำเมื่อ level < 20 mg/L']]),
COL:c=>'load 300 mg CBA แล้ว '+B(c,[[70,'300'],[60,'275'],[50,'245'],[40,'220'],[30,'195'],[20,'175'],[10,'160'],[5,'145'],[0,'130']])+' mg CBA/วัน แบ่ง q12h',
TGC:()=>'load 100 mg แล้ว 50 mg q12h ไม่ต้องปรับตามไต',LNZ:()=>'600 mg q12h ไม่ต้องปรับตามไต',
AZM:()=>'500 mg q24h ไม่ต้องปรับตามไต',MTZ:()=>'500 mg q8h ไม่ต้องปรับตามไต',
// Whole 2 g vials (person, 2026-12-27). 4 g q8h: Thai CRAB pneumonia cohort (PMC11972904). Intervals by CrCl follow the
// sulbactam-durlobactam label, at 2 g instead of 1 g; checked by simulation with the Yokoyama 2015 model (60% fT>MIC 8).
SUL:c=>B(c,[[90,'4 g q8h'],[45,'2 g q6h'],[30,'2 g q8h'],[15,'2 g q12h'],[0,'2 g q12h 3 ครั้งแรก แล้ว 2 g q24h']])+' หยด 4 ชม.'};
// Organism-specific doses (CrCl bands) that differ from the usual ones.
const SDOSE={PA:{CAZ:c=>B(c,[[51,'2 g q8h'],[31,'2 g q12h'],[16,'2 g q24h'],[0,'1 g q24h']]),IPM:c=>B(c,[[90,'1 g q6h'],[60,'750 mg q8h'],[30,'500 mg q6h'],[15,'500 mg q12h'],[0,'ไม่แนะนำถ้าไม่ได้ล้างไต (เสี่ยงชัก)']]),
 MEM:(c,x)=>x?DOSE.MEM(c,x):B(c,[[51,'1 g q8h (อาการหนักหรือ MIC สูง 2 g q8h)'],[26,'1 g q12h (อาการหนัก 2 g q12h)'],[10,'500 mg q12h (อาการหนัก 1 g q12h)'],[0,'500 mg q24h (อาการหนัก 1 g q24h)']]),CIP:c=>B(c,[[30,'400 mg IV q8h'],[0,'400 mg IV q12–24h']]),AK:c=>B(c,[[60,'15–20 mg/kg q24h'],[40,'15 mg/kg q36h'],[20,'15 mg/kg q48h'],[0,'ให้ได้ครั้งเดียว ไม่ให้ซ้ำ แล้วเปลี่ยนยา']])},
MEL:{CAZ:c=>B(c,[[51,'2 g q6h'],[31,'2 g q8h'],[15,'2 g q12h'],[0,'2 g q24h']])}};
// Dialysis doses. HD/CRRT/SLED: UNMC 2023, UCSF 2020, VUMC 2025; colistin: 2019 consensus. A drug missing here keeps its normal dose.
const ASK='ไม่มีข้อมูลขนาดยา ให้ปรึกษาแพทย์ ID หรือเภสัชกร',ONE='ให้ได้ครั้งเดียว ไม่ให้ซ้ำ แล้วเปลี่ยนยา';
const DIAL={
HD:{AMP:'2 g q12h',PEN:'2 MU q6h',CFZ:'2 g หลัง HD (3 g ถ้าเว้น 72 ชม.)',CAZ:'1 g q24h',FEP:'1 g q24h',AUG:'1.2 g แล้ว 600 mg q24h',SCFP:'จำกัด sulbactam ไม่เกิน 500 mg q12h',TZP:'2.25 g q8h',ETP:'500 mg q24h',IPM:'250–500 mg q12h',MEM:x=>x?'1 g q24h':'500 mg q24h',GEN:'2 mg/kg แล้ว 1 mg/kg หลัง HD',AK:'7.5 mg/kg แล้ว 5–7.5 mg/kg หลัง HD',CIP:'400 mg IV q24h',LVX:'750 mg แล้ว 500 mg q48h',SXT:'TMP 2.5–5 mg/kg/วัน',VA:'load 20–25 mg/kg แล้ว 7.5–10 mg/kg หลัง HD ทุกครั้ง',COL:'load 300 mg CBA แล้ว 130 mg/วัน (วัน HD 170–180 mg)',SUL:'2 g q12h 3 ครั้งแรก แล้ว 2 g q24h หยด 4 ชม. (วัน HD ให้หลังล้างไต)'},
SLED:{AMP:'2 g q8h',PEN:ASK,CFZ:'2 g q12h',CAZ:'2 g q12h',FEP:'2 g q12h',AUG:ASK,SCFP:ASK,TZP:'4.5 g q8h (หยดยาว)',ETP:'500 mg แล้ว 500 mg หลัง SLED',IPM:'500 mg q6h',MEM:x=>x?'2 g q8h':'1 g q8h',GEN:'1.7 mg/kg q24h',AK:'15–25 mg/kg แล้วซ้ำทุก 48 ชม. (ให้ก่อน SLED 30–60 นาที)',CIP:ASK,LVX:'750 mg ครั้งแรก แล้ว 500 mg q48h (ให้หลัง SLED)',SXT:'TMP 10–15 mg/kg/วัน แบ่ง q8h',VA:'load 20–25 mg/kg แล้ว 15 mg/kg หลัง SLED',COL:'load 300 mg CBA แล้ว 130 mg/วัน บวก 10% ต่อชั่วโมงที่ทำ SLED',SUL:'2 g q12h หยด 4 ชม. (ให้ 1 ครั้งหลังจบ SLED)'},
CRRT:{AMP:'2 g q6–8h',PEN:'2–3 MU q4–6h',CFZ:'2 g q12h',CAZ:'2 g q12h',FEP:'load 2 g แล้ว 1 g q6–8h',AUG:ASK,SCFP:ASK,TZP:'4.5 g q8h (หยดยาว)',ETP:'1 g q24h',IPM:'500 mg q8h',MEM:x=>x?'2 g q8–12h':'1 g q8h',GEN:'5–7 mg/kg q48h',AK:'15–25 mg/kg แล้วซ้ำทุก 48 ชม.',CIP:'400 mg IV q12h',LVX:'750 mg แล้ว 500 mg q24h',SXT:'TMP 5–10 mg/kg/วัน แบ่ง q12h',VA:'load 20–25 mg/kg แล้ว 7.5–10 mg/kg q12h',COL:'load 300 mg CBA แล้ว 300 mg/วัน แบ่ง q12h',SUL:'2 g q8h หยด 4 ชม. (effluent ≥ 3 L/ชม. ให้ 2 g q6h)'},
PD:{AMP:'1 g q12h',CAZ:'1 g q24h',TZP:'2.25 g q8h',IPM:'250–500 mg q12h',MEM:x=>x?'1 g q24h':'500 mg q24h',SXT:ASK,COL:'load 300 mg CBA แล้ว 130 mg/วัน',SUL:ASK,GEN:ONE,AK:ONE}};
// PD peritonitis, intraperitoneal, one exchange a day with a dwell of at least 6 h (UNMC / ISPD)
const IP={AK:'2 mg/kg วันละครั้ง',GEN:'0.6 mg/kg วันละครั้ง',CFZ:'15–20 mg/kg วันละครั้ง',FEP:'1 g วันละครั้ง',CAZ:'2 g วันละครั้ง',CRO:'1 g วันละครั้ง (2 g ถ้า > 80 kg)',MEM:'1 g วันละครั้ง',VA:'15–30 mg/kg ทุก 5–7 วัน'};
function dose(d){const x=S.src==='CSF';if(RRT()){const v=DIAL[S.rrt][d];if(v)return typeof v==='function'?v(x):v;return DOSE[d](S.rrt==='PD'?5:999,x);}const c=crcl();return DOSE[d](c===null?999:c,x);}
// Shown under the recommendations: these two organisms need other doses than the cards give.
// Only the drugs that are recommended or picked (l), not every drug (person, 2026-12-27).
function doseNote(l){const pa=['CAZ','TZP','MEM','IPM','CIP','AK'].filter(d=>l.includes(d)),me=['CAZ','MEM'].filter(d=>l.includes(d)),no=['CRO','ETP'].filter(d=>l.includes(d));if(!pa.length&&!me.length&&!no.length)return '';const a=age(),c=crcl(),k=c===null?999:c,L=(o,l)=>l.map(d=>`${NAME[d]} <b>${(SDOSE[o][d]||DOSE[d])(k,false)}</b>`).join('<br>');if(a<18||S.src==='CSF'||gpos()||S.gram==='GND')return '';
 const h='<b>Pseudomonas และ melioidosis ใช้ขนาดยาไม่เหมือนเชื้ออื่น</b>';if(RRT())return `<div class="nt">${h}<br>ผู้ป่วยล้างไต ปรึกษา ID เรื่องขนาดยา</div>`;
 return `<div class="nt dn">${h}<div class="sm">${c===null?'ขนาดไตปกติ':'ปรับตาม CrCl '+c.toFixed(0)+' แล้ว'}</div>${pa.length?`<p><u>Pseudomonas</u><br>${L('PA',pa)}</p>`:''}${me.length?`<p><u>Melioidosis</u> ปรึกษา ID<br>${L('MEL',me)}</p>`:''}${no.length?`<p>${no.map(d=>NAME[d]).join(', ')} ใช้ไม่ได้ทั้ง 2 เชื้อ</p>`:''}</div>`;}
// Vancomycin is the only drug whose level this hospital can send (person's words, 2026-12-27).
function vaLevel(){const m=S.rrt,c=crcl(),two='<b>เจาะ 2 หลอด:</b> ก่อน drip (ไม่เกิน 30 นาที) และหลัง drip หมด 1 ชม.';let t;
 if(m==='HD')t='เจาะก่อน HD ครั้งที่ 3 แล้วอย่างน้อยสัปดาห์ละครั้ง เป้า 15–20 mg/L';
 else if(m==='SLED')t='เจาะก่อน SLED ครั้งถัดไป เป้า 15–20 mg/L';
 else if(m==='PD'||(m==='0'&&c!==null&&c<20))t='เจาะ level ที่ 24 ชม. หลัง load แล้วเจาะซ้ำก่อนให้ dose ถัดไปทุกครั้ง';
 else t=two+'<br>'+(m==='CRRT'?'เริ่มเจาะใน 24 ชม. แรก':c!==null&&c<50?'เริ่มที่ dose ที่ 3 (q24h)':'เริ่มที่ dose ที่ 4 (q12h) ถ้าไตไม่คงที่หรือ shock ให้เจาะเร็วกว่านี้')+'<br>เป้า AUC 400–600 คำนวณจาก 2 ค่านี้ ไม่ใช้ trough 15–20 เป็นเป้าแล้ว';
 return `<div class="nt lv"><b>Vancomycin level</b><br>${t}</div>`;}
// Prolonged infusion for septic shock (option 1): SSC 2026. Hours per infusion; CRO and ETP are once daily, so not listed.
const EI={TZP:4,CAZ:4,FEP:4,CFZ:4,MEM:3,IPM:3},FIRST={TZP:'4.5 g',CAZ:'2 g',FEP:'2 g',CFZ:'2 g',CRO:'2 g',ETP:'1 g',MEM:'1 g',IPM:'500 mg–1 g'};
function prolong(r){const a=age();if(a===null||a<18)return '';const L=r.flatMap(d=>d==='MEM'&&imi(r)?['MEM','IPM']:[d]).filter(d=>FIRST[d]);if(!L.length)return '';
 const c=crcl(),long=d=>EI[d]&&!['HD','PD'].includes(S.rrt)&&(RRT()||c===null||c>=(d==='TZP'?20:30)),y=L.filter(long);
 return `<div class="ru ei"><b>Septic shock: ให้ยาแบบ prolonged infusion</b><div>1. Dose แรกเต็มขนาด หยด 30 นาที ไม่ลดตามไต: ${L.map(d=>NAME[d]+' '+FIRST[d]).join(' หรือ ')}</div>${y.length?`<div>2. Dose ต่อไปหยดยาว: ${y.map(d=>`<b>${NAME[d]} ${EI[d]} ชม.</b>`).join(' หรือ ')}</div>`:`<div>2. Dose ต่อไปหยด 30 นาทีตามปกติ ${L.some(d=>EI[d])?'เพราะไตขับยาช้า ระดับยาอยู่นานอยู่แล้ว':'เพราะยาให้วันละครั้ง'}</div>`}${y.includes('IPM')?'<div class="sm">Imipenem ผสมไม่เกิน 5 mg/mL (500 mg ใน 100 mL) เพราะยาเสื่อมเร็วเมื่ออากาศร้อน</div>':''}</div>`;}
function offDose(d){if(S.rrt!=='SLED'&&S.rrt!=='CRRT')return '';const x=S.src==='CSF',k=crcl();if(!DOSE[d])return '';return `<br><span class="sm">${S.rrt==='SLED'?'วันที่ไม่ได้ทำ SLED':'หลังหยุด CRRT'}: ตาม CrCl${k!==null?' '+k.toFixed(0):' < 10 (ยังไม่ได้กรอก Cr หรือไตยังไม่ฟื้น)'}: ${DOSE[d](k!==null?k:5,x)}</span>`}
function doses(r){const a=age();if(a!==null&&a<18)return '<div class="sm">เด็ก: ใช้ขนาดยาตามน้ำหนักจากคู่มือยาเด็ก แอปนี้ยังไม่คำนวณให้</div>';
 const L=r.flatMap(d=>d==='MEM'&&imi(r)?['MEM','IPM']:[d]);
 return L.map((d,i)=>`<div class="ds">${d==='IPM'&&i&&L[i-1]==='MEM'?'หรือ ':''}<b>${NAME[d]}</b> ${dose(d)}${offDose(d)}${S.src==='PD'?`<br><span class="sm">ทาง IP: ${IP[d]||'ไม่มีข้อมูลขนาดยา ให้ปรึกษาแพทย์ ID หรือเภสัชกร'}</span>`:''}</div>`).join('')+(RRT()?`<div class="sm">ขนาดสำหรับ ${S.rrt}${S.rrt==='SLED'||S.rrt==='CRRT'?' ขณะทำ (ตัวหนา) และตอนไม่ได้ทำ/หยุดแล้ว (บรรทัดเล็ก): ใช้ตาม CrCl เดิม (ถ้าไตยังไม่ฟื้น CrCl มักเป็น 0 ใช้ขนาดของ CrCl < 10)':''}${S.rrt==='HD'?' วันล้างไตให้หลังล้าง':S.rrt==='PD'?' ยาที่ไม่มีข้อมูล PD โดยตรง แสดงขนาดของ CrCl < 10 ไว้เทียบ ให้ปรึกษาแพทย์ ID หรือเภสัชกร':''}</div>`:crcl()===null?'<div class="sm">ขนาดไตปกติ ใส่ Cr และน้ำหนักเพื่อปรับ</div>':'')+(r.some(d=>AG.includes(d))?'<div class="sm">รพ. ส่งระดับ aminoglycoside ไม่ได้: ใช้ช่วงสั้น ติดตาม Cr ทุกวัน</div>':'')+(r.includes('VA')?vaLevel():'');}
// Meropenem and imipenem count as one choice (meropenem's coverage is shown) unless imipenem covers
// more than 5 points better, which happens where Enterococcus faecalis is common, e.g. urine.
const swap=r=>r.map(d=>d==='MEM'?'IPM':d),gain=r=>cov(cell(),swap(r))-cov(cell(),r);
function imi(r){return !S.manual&&r.includes('MEM')&&S.src!=='CSF'&&okDrug('IPM')&&gain(r)<=5;}
function carbOK(r){if(r.includes('IPM'))return gain(r.map(d=>d==='IPM'?'MEM':d))>5;if(r.includes('MEM'))return !(okDrug('IPM')&&gain(r)>5);return true;}
const title=r=>r.map(d=>d==='MEM'&&imi(r)?'Meropenem หรือ Imipenem':NAME[d]).join(' + ');
function okDrug(d){const a=age(),neo=a!==null&&a<=28/365.25,p=S.src;
 if(AG.includes(d)&&(p==='PUS'||p==='SPUTUM'))return false; // poor penetration / inactivated in pus and sputum
 if(d==='COL'&&p==='URINE')return false; // polymyxin not used in urine (person, 27 Dec 20:11)
 if(OFF.includes(d))return false;
 if(AG.includes(d)&&a!==null&&a<1)return false; // no aminoglycoside under 1 year: ototoxicity (person, 27 Dec 14:09)
 if(d==='SCFP')return false; // no CLSI breakpoint: selectable, never recommended (person's ruling 2026-12-27)
 if(d==='LNZ')return false; // จ2: needs a confirmed organism, so never empiric
 if(d==='FEP')return false; // not on the lab panel since 2025: selectable, never recommended
 if(p==='URINE'&&['TGC','DA','LNZ','CLOX','PEN'].includes(d))return false;if((p==='BLOOD'||p==='PD')&&d==='TGC')return false;
 if(a<18&&(FQ.includes(d)||d==='TGC'))return false;if(neo&&['CRO','SXT'].includes(d))return false;
 if(S.preg&&S.sex==='F'&&[...FQ,...AG,'TGC','COL','SXT'].includes(d))return false;if(S.all&&(PCN.includes(d)||CEPH.includes(d)))return false;
 if(d==='TZP'&&p==='URINE'&&S.ons==='C')return false; // never for a community UTI (person's ruling 2026-12-27 13:58)
 // Community, recommendations only (person, 27 Dec 13:59): no Tazocin, and no vancomycin (95% of community S. aureus is MSSA).
 // Vancomycin stays for a severe beta-lactam allergy and for PD peritonitis (ISPD 2022).
 if(S.ons==='C'&&!S.all&&!S.manual&&(d==='TZP'||(d==='VA'&&p!=='PD')))return false;
 const k=crcl(),c=RRT()?0:k===null?999:k;if(c<50&&AG.includes(d))return false;return !(c<15&&(d==='SXT'||(d==='IPM'&&!RRT())));}
// Only regimens used in practice are ever recommended; any pair can still be looked up by hand.
const ANTI=['SCFP','TZP','IPM','MEM'],MAIN=['CRO','CAZ','SCFP','TZP','ETP','IPM','MEM'];
const POS=['PEN','AMP','AUG','CLOX','CFZ','CRO','VA'];
function okPair(r){if(!r.every(okDrug))return false;const p=S.src;if(gpos())return r.length===1&&(POS.includes(r[0])||(p==='PUS'&&['DA','SXT'].includes(r[0])));const H=S.ons==='H',a=age(),has=d=>r.includes(d),oth=d=>r.find(x=>x!==d);
 if(r.length===1){const d=r[0];if(['VA','COL','TGC','LNZ','PEN'].includes(d))return false;if([...AG,'CIP'].includes(d))return p==='URINE';
  if(d==='SXT')return p==='URINE'||p==='PUS';if(d==='DA'||d==='CLOX')return p==='PUS';return true;}
 if(has('VA')){const o=oth('VA');return p!=='URINE'&&(MAIN.includes(o)||(S.all&&['LVX','CIP','AK','GEN'].includes(o)));}
 if(has('LNZ'))return H&&ANTI.includes(oth('LNZ'));if(has('COL'))return H&&ANTI.includes(oth('COL'));
 if(has('TGC'))return H&&['PUS','FLUID','SPUTUM'].includes(p)&&ANTI.includes(oth('TGC'));
 if(has('AK'))return MAIN.includes(oth('AK'))||(has('AMP')&&(a<1||S.dept==='OB'));
 if(has('DA'))return p==='PUS'&&(has('CRO')||has('CAZ'));if(has('LVX'))return p==='SPUTUM'&&['CRO','CAZ','SCFP','TZP','MEM'].includes(oth('LVX'));return false;}
const ALL=[];DR.forEach((d,i)=>{ALL.push([d]);DR.slice(i+1).forEach(e=>ALL.push([d,e]))});
const cost=r=>r.reduce((s,d)=>s+COST[d],0)+(r.length>1?3:0)+(r.includes('VA')&&r.includes('TZP')?2:0);
// Two options (person, 2026-12-27; the kidney-safe one was dropped): 1 one drug that is good enough, or the guideline
// regimen when the disease has one; 2 very ill: the only place for an aminoglycoside, up to three drugs when needed.
const hasC=r=>r.some(d=>CARB.includes(d)),APS=['CAZ','TZP','IPM','MEM'],SEVERE=['CRO',...APS];
function pick(c){const L=ALL.filter(r=>okPair(r)&&carbOK(r)).map(r=>({r,p:cov(c,r),k:cost(r)}));if(!L.length)return null;
 const a=age(),ad=a>=18,p=S.src,C=S.ons==='C',g0=S.gram==='0',mk=(r,o)=>({r,p:cov(c,r),...o}),byK=(q,w)=>q.k-w.k||w.p-q.p;
 const best=l=>{const m=Math.max(...l.map(x=>x.p));return l.filter(x=>x.p>=m-1).sort(byK)[0]};
 const near=(l,n)=>{const m=Math.max(...l.map(x=>x.p));return l.filter(x=>x.p>=m-n).sort((q,w)=>hasC(q.r)-hasC(w.r)||byK(q,w))[0]};
 const one=l=>{const n=l.filter(x=>!hasC(x.r)),t=n.filter(x=>x.p>=80).sort(byK)[0];if(t)return t;const cro=C&&!gpos()&&l.find(x=>x.r[0]==='CRO'&&x.p>=60);if(cro)return cro;
  for(const q of [n.filter(x=>x.p>=(C?60:70)),l.filter(x=>x.p>=70)])if(q.length)return near(q,5);const ap=l.filter(x=>APS.includes(x.r[0]));return ap.length?near(ap,10):l.length?near(l,5):null;};
 const sg=L.filter(x=>x.r.length===1&&!x.r.some(d=>AG.includes(d)||RES.includes(d)||(d==='LVX'&&!S.all))),cro=sg.find(x=>x.r[0]==='CRO');
 // a third drug only when it adds at least 5 points
 const top3=l=>{const m=best(l),t=A.tri.filter(r=>r.every(okDrug)&&m.r.some(d=>r.includes(d))&&carbOK(r)&&r.filter(d=>d!=='VA').every(d=>d==='AK'||d==='COL'||okPair([d,'VA']))&&okPair(r.filter(d=>d!=='VA'))).map(r=>({r,p:cov(c,r),k:cost(r)}));if(t.length){const b=best(t);if(b.p>=m.p+5)return{...b,r:[...b.r].sort((q,w)=>(q==='VA')-(w==='VA')||AG.includes(q)-AG.includes(w)||(q==='COL')-(w==='COL'))};}return m;};
 let rat=one(sg),max=top3(L),gl='',more='';
 if(ad&&p==='SPUTUM'&&C&&S.gram!=='GPC'&&S.gram!=='GND'){gl='CAP: ATS/IDSA 2019, ATS 2025';const lv=okDrug('LVX');
  if(cro){rat=mk(['CRO'],{add:['AZM'],n:lv?`<b>หรือ Levofloxacin ตัวเดียว</b> ${dose('LVX')} (${cov(c,['LVX'])}%) เลี่ยงถ้าสงสัย TB`:''});}
  else if(lv)rat=mk(['LVX'],{n:'เลี่ยงถ้าสงสัย TB'});
  const s2=sg.filter(x=>SEVERE.includes(x.r[0])&&x.p>0);if(s2.length){const m=best(s2),v=okPair([m.r[0],'VA'])&&cov(c,[m.r[0],'VA'])>=m.p+5;max=mk(v?[m.r[0],'VA']:m.r,{add:['AZM'],n:(lv?'ใช้ levofloxacin แทน azithromycin ได้<br>':'')+(cro&&m.r[0]!=='CRO'?`ไม่มีความเสี่ยงต่อ Pseudomonas หรือ melioidosis: ceftriaxone + azithromycin (${cov(c,['CRO'])}%)<br>`:'')+(v?'':'เคยพบ MRSA หรือนอน รพ. และได้ยาฉีดใน 90 วัน: เพิ่ม vancomycin')});}}
 else if(ad&&p==='SPUTUM'&&!C&&!gpos()){gl='HAP/VAP: IDSA/ATS 2016';const h=sg.filter(x=>APS.includes(x.r[0]));if(h.length)rat=one(h);{const cb=h.filter(x=>hasC(x.r)).sort((a,b)=>b.p-a.p)[0];if(g0&&rat&&cb&&!hasC(rat.r)&&cb.p>rat.p&&rat.p<30)rat=cb;}
  // Person, 27 Dec 13:28: a carbapenem is not the first choice here either; its low figure comes from A. baumannii, often a colonizer.
  const nc=['TZP','CAZ'].map(d=>h.find(x=>x.r[0]===d)).find(Boolean);if(g0&&nc&&rat&&hasC(rat.r)&&rat.p-nc.p<=20){const rows=[...Array(NO).keys()].map(q=>({n:A.org[q],m:MIX[c*NO+q],s:(A.orgs[q+S.ons]||{}).s})).filter(r=>r.m>=1&&r.s),nab=d=>{const k=DR.indexOf(d);let t=0,w=0;rows.forEach(r=>{if(r.s[k]==null||/baumannii/.test(r.n))return;t+=r.m;w+=r.m*r.s[k]});return t?Math.round(w/t):null},k=DR.indexOf(nc.r[0]),miss=rows.map(r=>[r.n.replace(/^(\w)\w+ /,'$1. '),r.m*(100-(r.s[k]??100))/100,r.s[k]]).filter(x=>x[2]!=null&&x[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>`${x[0]} (S ${x[2]}%)`).join(', '),a1=nab(rat.r[0]),a2=nab(nc.r[0]);const mi=A.org.findIndex(x=>/maltophilia/.test(x)),mq=A.orgs[mi+'H'],msh=MIX[c*NO+mi],steno=S.icu&&mq&&mq.s&&msh>=3?`<br><b>ICU: คิดถึง S. maltophilia</b> (พบประมาณ ${msh}%) ดื้อ carbapenem, Tazocin และ colistin ทุกตัว แต่ S ต่อ Bactrim ${mq.s[DR.indexOf('SXT')]}% และ levofloxacin ${mq.s[DR.indexOf('LVX')]}%<br>ถ้าอาการไม่ดีขึ้นหลังได้ carbapenem หรือผลเพาะพบเชื้อนี้ ให้เพิ่ม Bactrim หรือ levofloxacin (มักเป็น colonization ไม่ต้องคลุมทุกราย)`:'';rat={...rat,n:`ตัวเลขรวมต่ำเพราะ A. baumannii ซึ่งใน sputum มักเป็น colonization${a1!==null&&a2!==null?`<br>ถ้าไม่นับ A. baumannii (ประมาณ): ${title(rat.r)} ${a1}% · ${NAME[nc.r[0]]} ${a2}%`:''}<br><b>${NAME[nc.r[0]]} ไม่คลุม:</b> ${miss}<br>จึงเลือก ${title(rat.r)} เป็นข้อ 1${steno?'§'+steno.replace(/^<br>/,''):''}`};}
  const h2=L.filter(x=>x.r.some(d=>APS.includes(d)));if(h2.length){max=top3(h2);if(!max.r.includes('VA'))max={...max,n:'เสี่ยง MRSA หรือ septic shock: เพิ่ม vancomycin'};}}
 else if(ad&&p==='PD'&&g0&&!S.all&&okDrug('CAZ')){gl='PD peritonitis: ISPD 2022';const z=mk(['CFZ','CAZ']),v=mk(['VA','CAZ']);rat=v.p-z.p>10?v:z;
  more='ให้ทาง IP เป็นหลัก ถ้ามี sepsis ให้ทาง IV · ให้ nystatin กินป้องกันเชื้อราระหว่างได้ยาปฏิชีวนะ';}
 else if(ad&&p==='URINE'&&!gpos()){gl='Complicated UTI: IDSA 2025';}
 else if(a<=28/365.25&&C&&(p==='BLOOD'||p==='URINE')&&!gpos()&&okDrug('AMP')&&okDrug('CAZ')){gl='ทารกแรกเกิด';rat=mk(['AMP','CAZ'],{n:'หลีกเลี่ยง ceftriaxone และ aminoglycoside ในทารกแรกเกิด'});}
 // Community, no severe allergy: ceftriaxone first for every ward, age and sex, even where it covers only about half of the
 // positive cultures; the percentage is shown and the note says when to go wider. Adult pneumonia and PD follow their guidelines above.
 if(C&&!S.all&&a>=28/365.25&&!gpos()&&S.gram!=='GND'&&p!=='PD'&&!(ad&&p==='SPUTUM')&&cro){const e=okDrug('ETP')?cov(c,['ETP']):0;
  rat=mk(['CRO'],{n:'ตัวเลขคิดเฉพาะรายที่เพาะเชื้อขึ้น'+(p==='URINE'?' เชื้อที่ไม่ครอบคลุมส่วนใหญ่เป็น ESBL และ Enterococcus<br><b>ถ้าเคยนอน รพ. ภายใน 90 วัน</b> ให้เลือก <b>Nosocomial</b> เพราะ ceftriaxone S ต่อ E. coli/Klebsiella ในปัสสาวะของกลุ่มนี้เพียง 35% (กลุ่มที่ไม่เคยนอน 71%)'+(okDrug('LVX')?`<br><b>แพ้ beta-lactam หรือต้องใช้ยากิน:</b> levofloxacin ${dose('LVX')} (${cov(c,['LVX'])}%) ตัวเลขค่อนข้างต่ำ ควรดูผลเพาะเชื้อ`:''):'')+(p==='PUS'?'<br><b>ฝีหรือ cellulitis ที่คิดถึง S. aureus หรือ Streptococcus:</b> cefazolin หรือ cloxacillin':'')
   +(e>cro.p&&p!=='SPUTUM'?`<br><b>เคยพบเชื้อ ESBL หรือนอน รพ. หรือได้ยาปฏิชีวนะใน 90 วัน:</b> Ertapenem (${e}%)`:'')+'<br>ขอให้ส่งเพาะเชื้อก่อนให้ยา และปรับยาตามผล'});}
  if(!C&&ad&&p==='URINE'&&!S.all&&!gpos()&&S.gram!=='GND'&&okDrug('ETP')&&cov(c,['ETP'])>=Math.max(40,(okDrug('IPM')?cov(c,['IPM']):0)-15)){const im=okDrug('IPM')?cov(c,['IPM']):0;rat=mk(['ETP'],{n:'<b>Nosocomial หรือเคยนอน รพ. ภายใน 90 วัน:</b> เลือก ertapenem ตามแนวทาง UTI (ต้องใช้ใบอนุมัติ RA2 หากใช้เกิน 5 วัน)'+(im>cov(c,['ETP'])+5?`<br>ถ้าสงสัย Enterococcus หรือ Pseudomonas (ใส่สายสวนนาน): imipenem (${im}%)`:'')+'<br>ขอให้ส่งเพาะเชื้อก่อนให้ยา และปรับยาตามผล'});}
 if(C&&!S.all&&!ad&&p==='PD'&&g0&&okDrug('CAZ')){gl='PD peritonitis: ISPD';rat=mk(['CFZ','CAZ'],{n:'ให้ทาง IP เป็นหลัก'});}
 if(C&&!S.all&&a<=28/365.25&&['SPUTUM','FLUID','PUS'].includes(p)&&!gpos()&&S.gram!=='GND'&&okDrug('CAZ')){gl='ทารกแรกเกิด';rat=mk([p==='PUS'?'CLOX':'AMP','CAZ']);}
 if(C&&!S.all&&p!=='PD'&&S.gram==='GPC'){const d=p==='URINE'?'CFZ':'CLOX',m='เสี่ยง MRSA (เคยพบ MRSA ล้างไต มีสายสวนหรือลิ้นหัวใจเทียม หรือนอน รพ. ใน 90 วัน): เพิ่ม vancomycin และปรึกษา ID';
  const tot=cov(c,[d]),sa=saS(d);rat=mk([d],{n:(d==='CLOX'?'<b>หรือ Cefazolin</b> ':'<b>หรือ Cloxacillin</b> ')+dose(d==='CLOX'?'CFZ':'CLOX')+(sa!==null&&sa>tot+3?`<br>ตัวเลขหลักคือ <b>S. aureus</b> (${sa}%) ส่วนรวมทุก GP cocci ได้ ${tot}% เพราะมี CoNS ซึ่งมักเป็นการปนเปื้อน`+(p==='BLOOD'?' หากขึ้นขวดเดียวขอให้เจาะ hemoculture ซ้ำ':''):'')});if(sa!==null&&sa>tot+3)rat={...rat,p:sa};max=mk([d],{n:m});if(sa!==null&&sa>tot+3)max={...max,p:sa};}
 if(C&&!S.all&&p!=='PD'&&S.gram==='CHAIN'&&!(ad&&p==='SPUTUM')&&okDrug('AMP')){rat=mk(['AMP'],{n:'<b>ถ้าเป็น Streptococcus</b> S ต่อ beta-lactam สูง (cefazolin หรือ ceftriaxone ก็ใช้ได้) % ของ cefazolin ที่ต่ำเกิดจากมี <b>Enterococcus</b> ซึ่งดื้อ cefazolin โดยธรรมชาติ<br><b>ถ้าสงสัย Enterococcus</b> ใช้ ampicillin'});max=mk(['AMP'],{n:'สงสัย Enterococcus ที่ดื้อ ampicillin: ปรึกษา ID'});}
 if(ad&&p==='PUS'){more='<b>Necrotizing fasciitis (IDSA 2014):</b> '+(S.all?'แพ้ β-lactam ปรึกษา ID':'Tazocin หรือ meropenem + vancomycin + clindamycin')+' และตามศัลยแพทย์ทันที';}
 if(ad&&p==='FLUID'&&!gpos()&&!S.all){more='<b>SBP:</b> '+(C?'ceftriaxone':'ใช้ข้อ 1 หรือ 2')+'<br><b>ช่องท้องหรือทางเดินน้ำดีที่ต้องคลุม anaerobe:</b> ถ้าใช้ ceftriaxone หรือ ceftazidime ให้เพิ่ม metronidazole '+DOSE.MTZ();}
 if(p==='BLOOD')more='ถ้ารู้แหล่งติดเชื้อแล้ว ให้เลือก specimen ของแหล่งนั้น เช่น sputum ถ้าเป็น pneumonia ยาจะตรงกับ guideline ของโรค';
 if(rat&&!rat.n&&rat.r.length===1&&rat.p<80&&!gpos()){const w=sg.filter(x=>x.p>=rat.p+5&&!hasC(x.r)&&x.r[0]!==rat.r[0]).sort((q,w)=>w.p-q.p)[0]||sg.filter(x=>x.p>=rat.p+5).sort((q,w)=>w.p-q.p)[0];if(w)rat={...rat,n:`ถ้าต้องการกว้างขึ้นแต่ยังไม่ถึงข้อ 2: ${title(w.r)} (${w.p}%)`};}
 // GN diplococci here = A. baumannii: when no usual single drug reaches 50%, colistin comes first.
 if(C&&S.gram==='GND'&&max&&max.p<70&&okDrug('COL')){const w=okDrug('CAZ')?mk(['CAZ','COL'],{n:'ไม่ต้องให้ carbapenem ร่วม colistin ครอบคลุม A. baumannii ส่วน ceftazidime คลุม Moraxella'}):['MEM','IPM'].filter(okDrug).map(m=>mk([m,'COL'])).filter(x=>carbOK(x.r))[0];if(w)max=w;if(rat)rat={...rat,n:'<b>ปรึกษา ID</b> ถ้าเป็น A. baumannii อาจดื้อยานี้'};}
 if(!C&&S.gram==='GND'&&okDrug('COL')&&(!rat||rat.p<50)){rat=mk(['COL'],{n:'<b>ปรึกษา ID</b> เชื้อกลุ่มนี้มักดื้อ carbapenem'});
  if(max.p<rat.p){const w=[['TZP','COL'],['MEM','COL'],['AK','COL']].filter(r=>r.every(okDrug)).map(r=>mk(r));if(w.length)max=w.find(x=>x.p>=Math.max(...w.map(y=>y.p))-1);}}
 // Colistin goes with a carbapenem, not with Tazocin, when the coverage is about the same (person, 27 Dec 13:28).
 if(max&&max.r.includes('COL')&&max.r.includes('TZP')){const w=['MEM','IPM'].filter(okDrug).map(m=>mk(max.r.map(d=>d==='TZP'?m:d))).filter(x=>carbOK(x.r)&&x.p>=max.p-10)[0];if(w)max={...max,...w};}
 // A. baumannii is always covered with sulbactam as well (person, 27 Dec 13:30): when it makes up 10% or more here, or for GN diplococci.
 const ab=S.gram==='GND'||(!cls()&&(!C||MIX[c*NO+A.org.findIndex(o=>/baumannii/.test(o))]>=10)),sul=x=>x&&ab&&x.r.includes('COL')?{...x,add:[...(x.add||[]),'SUL'],n:[x.n,'<b>คลุม A. baumannii ต้องมี sulbactam คู่เสมอ</b> สั่งได้เฉพาะแพทย์ ID ตัวเลข % ไม่ได้นับ sulbactam'+(S.all?' · แพ้ penicillin รุนแรง แจ้ง ID ก่อน':'')].filter(Boolean).join('<br>')}:(x&&S.gram==='GNB'&&!C&&x.r.includes('COL')?{...x,n:[x.n,'ถ้าสงสัย <b>A. baumannii</b> (เช่น เคยเพาะพบเชื้อนี้ หรือไม่แน่ใจว่าเป็น bacilli): เพิ่ม <b>sulbactam</b> คู่กับ colistin เสมอ สั่งได้เฉพาะแพทย์ ID'].filter(Boolean).join('<br>')}:x);
 // A. baumannii (GN diplococci): no carbapenem with colistin, only colistin + high-dose sulbactam (person, 27 Dec 21:10)
 if(S.gram==='GND'&&!C){const nc=x=>x&&x.r.includes('COL')&&x.r.length>1?mk(['COL'],{n:[x.n,'ไม่ต้องให้ carbapenem ร่วม สำหรับ A. baumannii ใช้ colistin + sulbactam ขนาดสูง'].filter(Boolean).join('<br>')}):x;rat=nc(rat);max=nc(max);}
 // community septic shock: carbapenem alone, amikacin adds only a few points (person, 27 Dec 21:22)
 if(C&&max&&max.r.includes('AK')&&max.r.some(d=>CARB.includes(d))&&!max.r.includes('COL')){const w=mk(max.r.filter(d=>d!=='AK'),{add:max.add,n:[max.n,'ถ้ามี central line หรือเคยพบ MRSA: เพิ่ม vancomycin · ถ้าไม่มี line เชื้อ CoNS ใน blood อาจไม่ใช่เชื้อก่อโรค'].filter(Boolean).join('<br>')});if(w&&w.r.length)max={...max,...w,add:max.add};}
 // no central line known: MRSA chance is very low, so no vancomycin in the nosocomial shock regimen for unknown or Gram-negative stains (person, 27 Dec 21:14)
 if(!C&&max&&max.r.includes('VA')&&max.r.length>1&&S.gram!=='GPC'&&S.gram!=='CHAIN'&&!S.all){const w=mk(max.r.filter(d=>d!=='VA'),{add:max.add,n:[max.n,'<b>ถ้ามีสายสวนหลอดเลือดส่วนกลาง (central line) หรือเคยพบ MRSA:</b> เพิ่ม vancomycin · ถ้าไม่มี line เชื้อ CoNS ใน blood อาจไม่ใช่เชื้อก่อโรค'].filter(Boolean).join('<br>')});if(w&&w.r.length)max={...max,...w,add:max.add};}
 rat=sul(rat);max=sul(max);
 if(!C&&g0&&ad&&!S.all&&['BLOOD','PUS','FLUID'].includes(p)&&okDrug('TZP')&&(okDrug('MEM')||okDrug('IPM'))){ // person 19:20: blood -> carbapenem; pus/fluid (drainable) -> Tazocin, with the carbapenem figure
  const tz=mk(['TZP']),cs=['MEM','IPM'].filter(okDrug).map(d=>mk([d])),ca=cs.find(x=>x.r[0]==='MEM')&&cs.find(x=>x.r[0]==='IPM')&&cs.find(x=>x.r[0]==='IPM').p>cs.find(x=>x.r[0]==='MEM').p+5?cs.find(x=>x.r[0]==='IPM'):(cs.find(x=>x.r[0]==='MEM')||cs[0]);
  if(p==='BLOOD'){if(ca.p>tz.p&&rat&&!hasC(rat.r))rat={...ca,n:`Tazocin ครอบคลุม ${tz.p}% (ต่ำกว่า)`};}
  else if(rat){rat={...tz,n:`${p==='PUS'?'ฝี/แผล':'ของเหลว'}ที่ระบายได้ ถ้าอาการไม่หนักใช้ Tazocin ก่อน<br>ถ้าเปลี่ยนเป็น <b>${title(ca.r)}</b>: ${tz.p}% → <b>${ca.p}%</b> (ใช้เมื่ออาการหนัก ไม่ดีขึ้น หรือระบายไม่ได้)`};}
 }
 if(max&&rat&&hasC(rat.r)&&!hasC(max.r)&&okDrug('AK')&&!max.r.includes('COL')&&(S.gram==='0'||S.gram==='GNB')){const cb=rat.r.find(d=>CARB.includes(d)),w=cb&&okPair([cb,'AK'])?mk([cb,'AK'],{n:'เพิ่ม <b>vancomycin</b> ถ้ากลัว Enterococcus faecium หรือมี central line'}):null;if(w&&w.p>=max.p-3)max=w;} // option 2 keeps the carbapenem of option 1 (person 14:53)
 if(max&&ad&&p==='URINE'&&!S.all&&(S.gram==='0'||S.gram==='GNB')){ // enterococcus in severe UTI (person 19:12)
  if(!C&&okDrug('VA')&&!max.r.includes('COL')&&!max.r.includes('VA')){const w=mk([...max.r,'VA'],{n:'เพิ่ม <b>vancomycin</b> เพราะ nosocomial UTI พบ Enterococcus ได้บ่อย (E. faecium ดื้อ ampicillin/carbapenem) · ถ้าไม่มี Enterococcus ในผลเพาะเชื้อ ให้หยด vancomycin ออก'});if(w.p>max.p)max=w;}
  else if(C)max={...max,n:[max.n,'ถ้าเห็น GP chain ใน gram stain หรือสงสัย Enterococcus: เพิ่ม <b>ampicillin</b> (E. faecalis S ต่อ ampicillin 100%)'].filter(Boolean).join('<br>')};}
 if(max&&rat&&max.p<rat.p-1)max={...rat}; // very ill option never covers less than option 1
 return{max,rat,gl,more};}
const row=(t,x,n,k='')=>`<div class="r ${k}"><div class="t">${t}</div><div class="hd"><b>${title([...x.r,...(x.add||[])])}</b><span class="pc">${x.p>0?x.p+'%':'ไม่มี'}</span></div><div class="bar"><i style="width:${x.p}%"></i></div>${k==='k1'?prolong(x.r):''}${doses([...x.r,...(x.add||[])])}${ruleOf([...x.r,...(x.add||[]).filter(d=>d==='SUL')].flatMap(d=>d==='MEM'&&imi(x.r)?['MEM','IPM']:[d]))}${n?n.split('§').filter(Boolean).map(t=>`<div class="nt">${t}</div>`).join(''):''}</div>`;
function meningitis(){const a=age(),neo=a<=28/365.25;const r=S.ons==='H'?['VA','MEM']:neo?null:['CRO','VA'];
 let h=`<div class="nt">CSF เพาะเชื้อขึ้นเพียงไม่กี่สิบรายใน 5 ปี ข้อมูลไม่พอให้คำนวณยา จึงแสดงสูตรมาตรฐานแทน</div>`;
 if(!r)return h+'<div class="ds"><b>ทารกแรกเกิด:</b> ampicillin + ceftazidime (ใน รพ. นี้ไม่มี cefotaxime) เลี่ยง ceftriaxone และ aminoglycoside</div>';
 if(S.all&&r.includes('CRO'))return h+'<div class="ds">แพ้ β-lactam รุนแรง: ปรึกษา ID</div>';
 return h+`<div class="ds"><b>${r.map(d=>NAME[d]).join(' + ')}</b></div>${doses(r)}${S.ons==='C'&&(a>=50||S.preg)?'<div class="ds">เพิ่ม ampicillin เพื่อครอบคลุม Listeria (อายุ ≥ 50 ปี ตั้งครรภ์ หรือภูมิคุ้มกันต่ำ)</div>':''}${S.ons==='C'&&!neo?'<div class="ds sm">ให้ dexamethasone ก่อนหรือพร้อมยาเข็มแรก</div>':''}`;}
const ID='<div class="nt"><b>แนะนำปรึกษา ID</b> ถ้าจะรักษา</div>';
function gramFixed(){if(S.gram==='GPB')return `<div class="nt"><b>ข้อมูลเชื้อกลุ่มนี้มีน้อยมาก</b> แอปจึงใช้คำแนะนำตายตัว และไม่ได้คำนวณโอกาสตรงเชื้อ</div><div class="ds"><b>GP bacilli</b> ที่พบบ่อยคือ Corynebacterium และ Bacillus มักเป็น contamination หากขึ้นขวดเดียว ขอให้เจาะ hemoculture ซ้ำก่อน</div><div class="r k2"><div class="hd"><b>Vancomycin</b></div><div class="ds">ถ้าคิดว่าเป็นเชื้อจริง</div>${doses(['VA'])}${ruleOf(['VA'])}</div>${S.all?'':`<div class="r k2"><div class="hd"><b>เพิ่ม Ampicillin</b></div><div class="ds">ถ้าสงสัย Listeria: อายุ ≥ 50 ปี ตั้งครรภ์ หรือภูมิคุ้มกันต่ำ</div>${doses(['AMP'])}</div>`}<div class="r k1"><div class="hd"><b>อาการหนัก: Vancomycin + Meropenem</b></div><div class="ds">คลุม Bacillus, Listeria และ Clostridium</div>${doses(['VA','MEM'])}${ruleOf(['VA','MEM'])}</div><div class="nt"><b>สงสัยแผลเน่าลุกลามหรือแก๊สใต้ผิวหนัง (Clostridium):</b> เพิ่ม <b>Clindamycin</b> ${dose('DA')} และปรึกษาศัลยแพทย์ด่วน</div>`+ID;return '';}
const gramCsf=()=>{const m={GPC:'Staphylococcus: ใช้ vancomycin คิดถึงผู้ป่วยหลังผ่าตัดสมองหรือมี shunt',CHAIN:'S. pneumoniae หรือ S. suis: ceftriaxone + vancomycin',GPB:'คิดถึง Listeria: ต้องมี ampicillin',GNB:'Community: ceftriaxone, nosocomial: meropenem ขนาด CNS',GND:S.ons==='H'?'คิดถึง A. baumannii: ปรึกษา ID เรื่อง colistin + sulbactam เพราะมักดื้อ meropenem':'คิดถึง A. baumannii ก่อน เพราะใน รพ. พบบ่อยกว่า Neisseria มาก: ปรึกษา ID<br>ไข้สูงเฉียบพลันมีผื่นจ้ำเลือด: คิดถึง N. meningitidis ใช้ ceftriaxone และแยกผู้ป่วยแบบ droplet'}[S.gram];return (m?`<div class="nt"><b>Gram stain:</b> ${m}</div>`:'')+'<div class="nt">สงสัย Pseudomonas หรือ melioidosis ที่ CNS: meropenem 2 g q8h (ไตปกติ) และปรึกษา ID</div>'};
const GNOTE={GND:'ใน รพ. นี้ GN diplococci ส่วนใหญ่คือ <b>Acinetobacter baumannii</b> ไม่ใช่ Neisseria · ถ้าสงสัย gonorrhea หรือ N. meningitidis ให้ใช้ ceftriaxone',GNB:'ไม่รวม Acinetobacter ซึ่งจัดอยู่ใน GN diplococci',GPC:'ถ้าผลออกเป็น MSSA ให้เปลี่ยนเป็น cefazolin หรือ cloxacillin ซึ่งได้ผลดีกว่า vancomycin · hemoculture ขึ้นขวดเดียวอาจเป็น CoNS ที่ปนเปื้อน',CHAIN:'เป็นได้ทั้ง Streptococcus และ Enterococcus: cephalosporin ไม่ครอบคลุม Enterococcus'};
const saS=d=>{const i=A.org.indexOf('Staphylococcus aureus'),o=i<0?null:A.orgs[i+S.ons];if(!o||!o.s)return null;const v=o.s[DR.indexOf(d)];return v>0?v:null};
const pregAge=()=>true; // the tick shows for every female patient (person, 27 Dec 14:12)
const lrNorm=t=>t.normalize('NFC').toLowerCase().replace(/[\s\u0e48-\u0e4b]/g,''),b64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function lrOpen(pw){try{const L=window.LANGEN&&window.LR.en?window.LR.en:window.LR,km=await crypto.subtle.importKey('raw',new TextEncoder().encode(lrNorm(pw)),'PBKDF2',false,['deriveKey']),k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(L.s),iterations:L.n,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(L.i)},k,b64(L.c)))}catch(e){return null}}
function lrShow(){const e=$('lr');if(!e)return;const a=age(),on=S.ons==='H'&&S.icu&&(a===null||a>=18);e.hidden=!on;if(!on){$('lro').innerHTML='';$('lrf').hidden=true;$('lrp').value=''}}
function lrInit(){if(!$('lrb'))return;$('lrb').onclick=()=>{$('lrf').hidden=!$('lrf').hidden;if(!$('lrf').hidden)$('lrp').focus()};const go=async()=>{const h=await lrOpen($('lrp').value);if(h===null){$('lrm').textContent='รหัสไม่ถูกต้อง';return}$('lrm').textContent='';$('lrp').value='';$('lrf').hidden=true;$('lro').innerHTML=h+'<div class="r">'+doses(['VA','MEM','COL','SUL','SXT','LVX'])+'</div><button type="button" class="lrb" id="lrc">ซ่อน</button>';$('lrc').onclick=()=>{$('lro').innerHTML=''}};$('lrg').onclick=go;$('lrp').onkeydown=ev=>{if(ev.key==='Enter')go()}}
function draw(){lrShow();if(S.sex!=='F'||!pregAge())S.preg=0;chips('f',F);chips('f2',F2);
 $('dg').innerHTML=PICK.map(([g,l])=>`<div class="dl">${g}</div><div class="dc">${l.map(d=>`<button data-d="${d}" aria-pressed="${S.rx.includes(d)}"${S.rx.length>=MAXRX&&!S.rx.includes(d)?' disabled':''}>${NAME[d]}</button>`).join('')}</div>`).join('')+(S.rx.length>=MAXRX?`<div class="sm">ครบ ${MAXRX} ตัวแล้ว แตะยาที่เลือกไว้เพื่อเอาออก</div>`:'');upd();}
function upd(){lrShow();const c=cell(),k=crcl(),a=age();S.manual=0;
 $('crcl').innerHTML=RRT()?`ใช้ขนาดยาสำหรับ <b>${S.rrt}</b>`:k!==null?`<b>CrCl ${k.toFixed(0)}</b> mL/min <span class="sm">(Cockcroft-Gault)</span>${k<50?'<div class="nt">ถ้าเป็น AKI ค่านี้เชื่อถือไม่ได้ และไม่ควรลดขนาด β-lactam ใน 24–48 ชั่วโมงแรก</div>':''}`:`<span class="sm">${a!==null&&a<18?'เด็ก: แอปนี้ยังไม่คำนวณการทำงานของไต':'ใส่ Cr และน้ำหนักเพื่อคำนวณ CrCl'}</span>`;
 if(c<0){$('rec').textContent='ใส่อายุก่อน';$('mine').innerHTML='';$('mix').innerHTML='';return}
 const k1=cls();let all=[...Array(NO).keys()].map(i=>[i,MIX[c*NO+i]]);if(k1){all=all.filter(x=>gOf(A.org[x[0]])===k1);const t=all.reduce((q,x)=>q+x[1],0)||1;all=all.map(x=>[x[0],Math.round(100*x[1]/t)])}
 const top=all.filter(x=>x[1]>=3).sort((x,y)=>y[1]-x[1]).slice(0,8);
 if(S.rx.length){S.manual=1;const p=covN(c,S.rx),bad=S.rx.filter(d=>!okDrug(d)&&d!=='FEP'&&d!=='SCFP');let h=row('โอกาสตรงเชื้อ',{r:S.rx,p},[S.rx.includes('COL')?'ให้ colistin เพื่อคลุม A. baumannii ต้องมี <b>sulbactam</b> คู่เสมอ (แพทย์ ID สั่ง)':'',S.rx.length>2&&!CE?'เครื่องนี้คำนวณยา 3–4 ตัวไม่ได้ ตัวเลขนี้เป็นค่าต่ำสุด ค่าจริงอาจสูงกว่า':'',S.rx.includes('SCFP')?'Sulperazone: <b>CLSI ไม่มีเกณฑ์แปลผล</b> ตัวเลขนี้จึงเชื่อถือได้จำกัด และแอปไม่แนะนำเป็นยา empiric':'',S.rx.includes('FEP')?'แล็บไม่ได้รายงาน cefepime ตั้งแต่ปี 2025 ตัวเลขนี้จึงเป็นค่าประมาณ':'',bad.length?bad.map(d=>NAME[d]).join(', ')+' ไม่เหมาะกับผู้ป่วยหรือตำแหน่งติดเชื้อนี้':''].filter(Boolean).join('<br>'));
  const ix=S.rx.map(d=>DR.indexOf(d)),pq=ix.length===2?(()=>{const [x,y]=ix[0]<ix[1]?[ix[0],ix[1]]:[ix[1],ix[0]];let q=0;for(let u=0;u<x;u++)q+=DR.length-1-u;return q+(y-x-1)})():-1;
  const LV=[0,0,0,0,0,0,0];const cell=v=>v===null||v===undefined?'<td>ไม่มี</td>':v<=0?'<td class="lo">ไม่มี</td>':`<td class="${v<50?'lo':''}">${v}</td>`;
  h+=`<table><tr><th>เชื้อ</th><th>พบ</th>${S.rx.map(d=>`<th>${d} %S</th>`).join('')}${S.rx.length>1?'<th>ตัวใดตัวหนึ่ง</th>':''}</tr>${top.map(([i,q])=>{const o0=A.orgs[i+S.ons]||{},W=o0.w||{},dk=(S.dept==='ORTHO'||S.dept==='OB')&&S.icu?'SX':S.dept,P=S.src+'|',kk=[[P+dk+S.icu,0],...(S.icu&&dk!=='MED'?[[P+'MED1',1]]:[]),[P+'A'+S.icu,2],[P+dk+'2',3],[P+'A2',4]].find(x=>W[x[0]]),ww=kk&&W[kk[0]],o=ww?{s:ww[1],u:ww[2]}:(o0.s?{s:o0.s,u:o0.u}:{s:null,u:null});const lvl=kk?kk[1]:o0.s?5:6;LV[lvl]++;const sv=S.rx.map(d=>o.s?o.s[DR.indexOf(d)]:null);let un='';if(S.rx.length>1){const m=o.s?Math.max(...sv):null;const v=pq>=0&&o.u?o.u[pq]:m;un=cell(v)}return `<tr><td>${esc(A.org[i])}${lvl>0&&lvl<6?'*':''}</td><td>${q}%</td>${sv.map(cell).join('')}${un}</tr>`}).join('')}</table><div class="sm">%S แยกตาม specimen (${S.src}) community/nosocomial และ ward ${S.dept} ${S.icu?'ICU':'ไม่ใช่ ICU'} ไม่แยกเพศ แสดงเฉพาะเชื้อที่เข้ากับ Gram stain ที่เลือก${LV[1]+LV[2]+LV[3]+LV[4]+LV[5]?'<br>* ward + ICU นี้มีไม่ถึง 30 ราย จึงใช้ตัวเลขของกลุ่มที่กว้างกว่า':''} · "ไม่มี" = ไม่มีข้อมูลพอ หรือไม่มีเชื้อชนิดนี้ที่ S ต่อยา · "ตัวใดตัวหนึ่ง" = S ต่อยาตัวใดตัวหนึ่ง${S.rx.length>2?' (ยา 3–4 ตัว แสดงค่าต่ำสุด)':''}</div>`;$('mine').innerHTML=h;S.manual=0}else $('mine').innerHTML='<p class="sm">แตะเลือกยาเพื่อดูโอกาสตรงเชื้อ</p>';
 const n=A.n[c],few=n[1]<30;let h='',sh=[...S.rx];
 if(S.src==='CSF')h=meningitis()+gramCsf();else if(S.gram==='GPB')h=gramFixed();else{const p=pick(c);if(p)[p.rat,p.max].forEach(x=>x&&sh.push(...x.r,...(imi(x.r)?['IPM']:[])));if(!p)h='<p>ไม่มียาที่ผ่านเงื่อนไข ปรึกษา ID</p>';else{
  const H=(n,t,d)=>`<span class="no">${n}</span><span><b>${t}</b><br>${d}</span>`,nt=(x,...m)=>[x.n,...m].filter(Boolean).join('§'),low=x=>x.p<70?`ข้อ 1 ครอบคลุม ${x.p}% · ถ้าอาการหนัก (septic shock) หรืออาการไม่ดีขึ้น ให้ใช้ <b>ข้อ 2</b> ด้านล่าง${p.max&&p.max.p>x.p?` ซึ่งกว้างกว่า (${p.max.p}%)`:''}`:'';
  h=(p.gl?`<div class="nt gl"><b>${p.gl}</b></div>`:'')+(p.rat?row(H(1,'Rational ที่สุด',p.gl?'ตาม guideline และผลเชื้อของ รพ.':'ยาตัวเดียวที่แคบพอ เลี่ยง carbapenem ถ้ามีตัวอื่น'),p.rat,nt(p.rat,low(p.rat)),'k2'):'')
   +(p.rat&&JSON.stringify([p.rat.r,p.rat.add||[]])===JSON.stringify([p.max.r,p.max.add||[]])?'<div class="nt"><b>อาการหนัก (septic shock):</b> ใช้ยาชุดเดียวกับข้อ 1 ให้ขนาดเต็มและเริ่มให้เร็วที่สุด</div>':row(H(2,'อาการหนัก','สำหรับ septic shock ใช้หลายตัวได้ถ้าจำเป็น'),p.max,nt(p.max,p.max.r.some(d=>RES.includes(d))?'มียากลุ่ม Reserve ควรปรึกษา ID ก่อนใช้':'',p.max.r.includes('VA')&&p.max.r.some(d=>d==='AK'||d==='COL')?`Vancomycin + ${NAME[p.max.r.find(d=>d==='AK'||d==='COL')].toLowerCase()} เป็นพิษต่อไตทั้งคู่ ติดตาม Cr ทุกวัน`:'',p.max.r.includes('COL')&&p.max.r.length>=2?'<b>ประเมินใหม่ที่ 48–72 ชม. ตามผลเพาะเชื้อ:</b> หยุด colistin (และ sulbactam) ถ้าไม่พบ A. baumannii หรือเชื้อดื้อ carbapenem'+(p.max.r.includes('VA')?' และหยุด vancomycin ถ้าไม่พบ MRSA หรือเชื้อ Gram positive':''):''),'k1'))+(p.more?`<div class="nt">${p.more}</div>`:'');}}
 {const aa=age(),w=[];
  if(S.dept==='PED'&&aa!==null&&aa>=15)w.push('ward PED แต่ผู้ป่วยอายุ '+Math.round(aa)+' ปี');
  if(S.dept==='OB'&&S.sex==='M')w.push('ward OB แต่ผู้ป่วยเป็นเพศชาย');
  if(w.length)h='<div class="nt"><b>ข้อมูลอาจไม่ตรง:</b> '+w.join(' · ')+' ตัวเลขใช้ข้อมูลของ ward นี้ จึงอาจไม่ตรงกับผู้ป่วย ขอให้ตรวจ ward และอายุอีกครั้ง</div>'+h;
  const cb=x=>x&&[...x.r,...(x.add||[])].some(d=>CARB.includes(d));
  if(S.all&&S.src!=='CSF'){const q=pick(cell());if(q&&(cb(q.rat)||cb(q.max)))h='<div class="nt"><b>แพ้ penicillin/cephalosporin รุนแรง:</b> ยากลุ่ม carbapenem ใช้ได้ แต่ขอให้ระวัง cross-reactivity (ต่ำกว่า 1%) และเฝ้าระวังอาการแพ้ หากเคยมี anaphylaxis ขอให้ปรึกษา ID</div>'+h;}
  if(S.gram==='GND'&&S.src==='PUS'&&S.ons==='C')h='<div class="nt"><b>เชื้อใน pus (community) ที่เป็น GN diplococci มักเป็น A. baumannii ซึ่งอาจเป็น colonization</b> ถ้าอาการไม่เข้ากับการติดเชื้อ ให้พิจารณาเชื้ออื่นร่วมด้วย หากต้องรักษา ให้ใช้ยาตามคำแนะนำด้านล่าง</div>'+h;
  if(S.gram==='GND'&&S.src==='URINE'&&S.ons==='H')h='<div class="nt"><b>A. baumannii ในปัสสาวะ มักเป็น colonization</b> โดยเฉพาะผู้ป่วยที่ใส่สายสวน หากไม่มีอาการติดเชื้อ ไม่จำเป็นต้องรักษา ให้เปลี่ยนหรือถอดสายสวน<br><b>ถ้าจำเป็นต้องรักษา</b> (เช่น ใส่สายสวน Foley หรือ PCN ร่วมกับมีอาการ): เปลี่ยน/ถอดสายสวนก่อน แล้วเลือกตามผลความไว ยาที่ใช้ได้ตามข้อมูล รพ. (A. baumannii ในปัสสาวะ): <b>amikacin S ~28%</b> · <b>co-trimoxazole S ~29%</b> · <b>sulbactam ขนาดสูง</b> (ใช้เมื่อผลเพาะไว) ส่วน colistin ไม่ใช้ในปัสสาวะ และ ceftazidime/meropenem S <15%</div>'+h;}
 if(S.dept==='OB'&&S.sex==='F'&&!S.preg&&age()!==null&&age()>=10&&age()<=55)h='<div class="nt"><b>ward OB: ผู้ป่วยตั้งครรภ์อยู่หรือไม่?</b> หากตั้งครรภ์ ขอให้ติ๊ก "ตั้งครรภ์" ด้านบน แอปจะตัดยาที่ห้ามใช้ (FQ, aminoglycoside, tigecycline, colistin, Bactrim) หากคลอดแล้วไม่ต้องติ๊ก</div>'+h;
 h+='<div class="nt"><b>ไม่ได้พิจารณาการทำงานของตับ และไม่ได้ตรวจ drug interaction</b></div>';
 if(S.src!=='CSF'&&GNOTE[S.gram])h+=`<div class="nt">${GNOTE[S.gram]}</div>`;
 h+=doseNote(sh);
 if(S.src==='URINE'&&(S.gram==='GPC'||S.gram==='GPB'))h='<div class="nt"><b>เตือน: GP cluster หรือ GP bacilli ในปัสสาวะอาจไม่ใช่เชื้อก่อโรคจริง</b> มักเป็นการปนเปื้อน (เช่น CoNS, Corynebacterium) ขอให้ดูอาการและผลตรวจปัสสาวะ หากไม่แน่ใจให้เก็บปัสสาวะส่งเพาะเชื้อซ้ำก่อนให้ยา</div>'+h;
 if(!gpos()&&S.gram!=='GND'&&S.ons==='C'&&['BLOOD','SPUTUM','PUS'].includes(S.src))h+='<div class="nt">เบาหวาน ไตวาย หรือสัมผัสดินและน้ำ: คิดถึง melioidosis ซึ่ง ceftriaxone ไม่พอ ใช้ ceftazidime หรือ meropenem</div>';
 if(S.ons==='C'&&S.src==='SPUTUM')h+='<div class="sm">ตัวเลข % ไม่รวมเชื้อ atypical เพราะเพาะไม่ขึ้น azithromycin หรือ levofloxacin ครอบคลุมส่วนนี้</div>';
 if(S.src==='SPUTUM')h+='<div class="sm">เชื้อใน sputum อาจเป็นแค่ colonization ตัวเลขจึงอาจต่ำกว่าความจริง</div>';
 if(cls()&&S.src!=='CSF'){const m=GR[cls()].n[A.src.indexOf(S.src)*2+(S.ons==='H'?1:0)];h+=`<div class="sm">คิดจากผู้ป่วยที่เพาะขึ้นเชื้อชนิดที่เห็นใน gram stain เท่านั้น จาก specimen นี้ ${m?'ประมาณ '+m.toLocaleString():'น้อยกว่า 10'} ราย</div>`}else if(S.src!=='CSF'&&S.gram!=='0'){}else h+=`<div class="sm">${n[1]>=30?'ตัวเลขนี้มาจากผู้ป่วย '+S.dept+(S.icu?' ICU':'')+' ('+n[1].toLocaleString()+' ราย)':'⚠ ข้อมูลของ '+S.dept+(S.icu?' ICU':'')+' มี'+(n[1]<10?'น้อยเกินไป':'น้อย ('+n[1]+' ราย)')+'<br>ตัวเลขนี้มาจากผู้ป่วย'+(age()!==null&&age()<=14?'เด็ก':'ผู้ใหญ่')+'ทั้ง รพ. แทน ('+(n[2]<10?'น้อยกว่า 10':n[2].toLocaleString())+' ราย) ของ specimen นี้ ('+(S.ons==='H'?'nosocomial':'community')+')'}</div>`;$('rec').innerHTML=h;
 $('mix').innerHTML=top.map(([i,q])=>`<div class="hd"><i>${esc(A.org[i])}</i><span>${q}%</span></div><div class="bar"><i style="width:${q}%"></i></div>`).join('');}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='home'||b.dataset.c||b.dataset.go)return;if(b.dataset.k){const v=b.dataset.v;S[b.dataset.k]=/^[01]$/.test(v)&&!['rrt','gram'].includes(b.dataset.k)?+v:v}else if(b.dataset.d){const d=b.dataset.d;S.rx=S.rx.includes(d)?S.rx.filter(x=>x!==d):S.rx.length<MAXRX?[...S.rx,d]:S.rx}draw()});
['age','au','wt','cr'].forEach(i=>$(i).addEventListener('input',upd));lrInit();(function(){const b=$('langb');if(!b)return;const im=b.firstElementChild;im.src=window.LANGEN?im.dataset.th:im.dataset.en;b.setAttribute('aria-label',window.LANGEN?'ภาษาไทย':'English');b.onclick=()=>{const to=window.LANGEN?'th':'en';try{localStorage.setItem('lang',to)}catch(e){location.hash=to==='en'?'lang=en':''}location.reload()}})();draw();
// Topics on the first page; each can be linked to directly (#emp, #org, #cont, #j2, #out) from the site menu.
const TOP={start:'ID Hatyai',emp:'เลือกยา empiric',cont:'ขอใช้ยาต่อทำอย่างไร',org:'เชื้อที่ไม่มีผล sense (รวมเชื้อรา)',j2:'ใบ จ2 หรือ Pre-authorized',out:'สั่ง restricted ATB กลับบ้านทำอย่างไร',tel:'เบอร์ห้องยาภายใน'};
function view(v){v=TOP[v]?v:'start';Object.keys(TOP).forEach(i=>$('v-'+i).hidden=i!==v);$('home').hidden=v==='start';document.body.classList.toggle('st',v==='start');$('home').textContent='‹ หน้าแรก';$('ttl').textContent=TOP[v];$('sub').hidden=v!=='emp'&&v!=='start';$('sub').textContent=(v==='emp'?'จากผลเพาะเชื้อของโรงพยาบาล ม.ค. 2022 – ต.ค. 2026':'สั่ง ATB · VDO · Lecture')+' · ใช้ช่วยตัดสินใจ ไม่แทนดุลยพินิจแพทย์';window.scrollTo(0,0);cur=v;}
let cur='start';const go=v=>{view(v);try{history.pushState(null,'',v==='start'?location.pathname:'#'+v)}catch(e){}};
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
window.addEventListener('popstate',()=>view(location.hash.slice(1)));view(location.hash.slice(1));
$('home').addEventListener('click',()=>cur==='start'?location.assign('../'):go('start'));
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js');

// A phone that zoomed in on a field goes back to normal size when the typing is done; pinch zoom still works afterwards.
const vpm=document.querySelector('meta[name=viewport]'),vp0=vpm.content;
document.addEventListener('focusout',e=>{if(!e.target.matches||!e.target.matches('input,select,textarea'))return;setTimeout(()=>{if(document.activeElement&&document.activeElement.matches('input,select,textarea'))return;if(window.visualViewport&&visualViewport.scale<=1.01)return;vpm.content=vp0+',maximum-scale=1';setTimeout(()=>{vpm.content=vp0},400)},50)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))e.target.blur()});

// One button to put the app on the home screen. Android and desktop Chrome, Edge and Samsung Internet hand the page an install prompt;
// an iPhone does not allow that, so the steps are shown. LINE and Facebook open links in their own browser, which can't install.
(()=>{const b=$('inst'),h=$('insth'),ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);let ask=null;
 const here=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(here||window.NOSITE)return;b.hidden=false;
 const say=t=>{h.innerHTML=t;h.hidden=false;h.scrollIntoView({block:'nearest'})},ol=(...l)=>'<ol>'+l.map(x=>`<li>${x}</li>`).join('')+'</ol>';
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
 window.addEventListener('appinstalled',()=>{b.hidden=true;say('<b>ติดตั้งแล้ว</b> เปิดจากไอคอน ID Hatyai ที่หน้าจอได้เลย')});
 b.addEventListener('click',async()=>{
  if(ask){const e=ask;ask=null;e.prompt();const r=await e.userChoice;if(r.outcome!=='accepted')say('ยังไม่ได้ติดตั้ง ถ้าเปลี่ยนใจ เปิดหน้านี้ใหม่แล้วกดปุ่มอีกครั้ง');return}
  if(/\bLine\//.test(ua)){location.href=location.origin+location.pathname+'?openExternalBrowser=1';return}
  if(/FBAN|FBAV|Instagram/.test(ua))say('เปิดอยู่ในแอปอื่น ติดตั้งจากตรงนี้ไม่ได้ กดเมนู ⋯ แล้วเลือก <b>เปิดในเบราว์เซอร์</b> จากนั้นกดปุ่มนี้อีกครั้ง');
  else if(ios)say('<b>iPhone / iPad</b> ทำครั้งเดียว'+ol('กดปุ่มแชร์ (สี่เหลี่ยมมีลูกศรขึ้น)','เลื่อนลง เลือก <b>เพิ่มไปยังหน้าจอโฮม</b> (Add to Home Screen)','กด <b>เพิ่ม</b>'));
  else if(/SamsungBrowser/.test(ua))say('<b>Samsung Internet</b>'+ol('กดเมนู ☰ มุมล่างขวา','เลือก <b>เพิ่มหน้าไปยัง</b> (Add page to)','เลือก <b>หน้าจอหลัก</b> (Home screen)'));
  else if(/Android/.test(ua))say('<b>Android</b> ถ้าเคยติดตั้งแล้วจะมีไอคอน ID Hatyai อยู่ในเครื่อง ถ้ายังไม่มี'+ol('กดเมนู ⋮ มุมขวาบนของ Chrome','เลือก <b>เพิ่มลงในหน้าจอหลัก</b> หรือ <b>ติดตั้งแอป</b>'));
  else say('เปิดเว็บนี้ในมือถือ แล้วกดปุ่มนี้ หรือในคอมฯ ใช้ Chrome หรือ Edge แล้วกดไอคอนติดตั้งในช่องที่อยู่เว็บ')});})();
