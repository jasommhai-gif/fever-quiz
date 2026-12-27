'use strict';
// Hospital approval rules: restricted antibiotic chart, March 2569, and the national "จ2" forms.
const G={ORD:'แพทย์ ID สั่งเท่านั้น',RA:'Post-authorized',ID:'Post-authorized',PRE:'Pre-authorized',J2:'จ2 (Pre-authorized)'};
// Pictures of the blank forms (app/forms): key -> [button text, pages]
const FORM={green:['ใบ RA สีเขียว (วันที่ 1–5)',['green']],yellow:['ใบ RA สีเหลือง (วันที่ 6–14)',['yellow']],blue:['ใบ RA สีฟ้า (เกิน 14 วัน)',['blue']],ra2:['ใบ RA2 Carbapenem/Colistin (เกิน 5 วัน)',['ra2']],ra3:['ใบครึ่ง A4 (เกิน 14 วัน)',['ra3']],
 levo1:['ใบ RA Levofloxacin (3 วันแรก)',['levo1']],levo2:['ใบ Levofloxacin ใบที่ 2 (เกิน 3 วัน)',['levo2']],pre:['ใบขอใช้ยา Pre-authorized',['pre']],home:['ใบขอนำยาไปฉีดนอก รพ.',['home']],
 nolist:['ใบขอใช้ยาที่ไม่มีใน รพ.',['nolist']],
 lnz:['ใบ จ2 Linezolid',['lnz1','lnz2','lnz3','lnz4']],vcz:['ใบ จ2 Voriconazole',['vcz1','vcz2','vcz3','vcz4']],pos:['ใบ จ2 Posaconazole',['pos1','pos2','pos3']],lamb:['ใบ จ2 Liposomal amphotericin B',['lamb1','lamb2','lamb3']],mica:['ใบ จ2 Micafungin',['mica1','mica2','mica3']],vgcv:['ใบ จ2 Valganciclovir',['vgcv1','vgcv2']]};
// Google Drive file ids, from the person 27 Dec 2569 (same files as forms-pdf/). An empty id shows no button.
const DL={green:[['','1qbcVfQ5-NSnan8lGq-3zCRKyP-BXjAhm']],
 yellow:[['','1rk_L5HeD4KrWDBKSOl_zJzGVD0mD6FGI']],
 blue:[['','1zxAzetiQnmQK1bw_ID6oZNBn2P5wZoRe']],
 ra2:[['','1Aus7oXVjz1dVfawhOTUNzGlWMTLNXVnL']],
 ra3:[['','1jpuCKznKI139L7o9PLutXsQQWs_qPhDb']],
 levo1:[['','1_e5FeI3ytygrfEHH1-38-0dfpYVd6I-i']],
 levo2:[['','1_e5FeI3ytygrfEHH1-38-0dfpYVd6I-i']],
 pre:[['','1wyIoRfHkyRvqGV4QWBVNixCKpDC5kseA']],
 home:[['','1kBhUbyQjnnfddo4ypY5pnqmhUfYwjZUx']],
 nolist:[['','1rORfM2UjhZgZ2kx7EwIR8mh2fH43KOq2']],
 lamb:[['','11DmW6BWJRy8gToXUEtT8fHjQAJG2EVWh']],
 lnz:[['ครั้งแรก','1SzDRbG-iOh1qbgaG6mvTLSnOWs8RA-OG'],['ต่อเนื่อง','1XEOJALUBt4Skwmw6wsrFUIZtQeWcnwZF']],
 vcz:[['ครั้งแรก','1PJFXFV966ESKcZEowbnn1Ai0p7gJ4Dbj'],['ต่อเนื่อง','1fqNnWi5FGxiTIU7qmh9ngee-LQludAj5']],
 pos:[['ครั้งแรก','1FWJ_MdU2H5k3YffzAoXNxDjZxX-YwTSd'],['ต่อเนื่อง','1ui-eTcO7amkhwfeuiDURHvgpKRO4n11G']],
 mica:[['ครั้งแรก','1hDLPdmeDNlR1imk-yIOkp-qmfh9LOX1q'],['ต่อเนื่อง','1Xcz7L36gh3EAsYGQrActK03zAKLcH5G0']],
 vgcv:[['ครั้งแรก','1qdikUxgHWkwmC-X1R5TaILUedrtrInXe'],['ต่อเนื่อง','1sNuDGH40op29Kko7OfwvY1DuAsR7SQj5']]};
const dl=k=>DL[k].filter(x=>x[1]).map(([t,u])=>`<a class="dlb" href="https://drive.google.com/file/d/${u}/view" target="_blank" rel="noopener">⬇ Download PDF${t?' ('+t+')':''}</a>`).join('');
// Where each form is on the hospital's own web page (from the person's screenshots, 27 Dec 2569): [heading, file]; pictures at_*.webp
const AT={ra:['เอกสาร/อื่นๆ','ใบประกอบการสั่งใช้ยา RA (Update 10/63)'],ab:['เอกสารงานเภสัชกรรม','ใบประกอบ Antibiotic 2569'],dl:['เอกสารงานเภสัชกรรม','Download เอกสาร'],vg:['เอกสารงานเภสัชกรรม','จ2_Valganciclovir_CMV_69']};
const WHERE=k=>['green','yellow','blue'].includes(k)?'ra':k==='vgcv'?'vg':['lnz','vcz','pos','lamb','mica'].includes(k)?'dl':'ab';
const see=(...k)=>`<div class="see">${k.map(x=>`<button type="button" data-c="f" data-form="${x}">กดดูตัวอย่าง: ${FORM[x][0]}</button>${dl(x)}`).join('')}<button type="button" class="how" data-c="f" data-how="${k.join()}">กดดูวิธีโหลดใบจากคอมฯ ใน รพ.</button></div>`;
const OUT='ต้องใช้ใบขอนำยาไปฉีดนอก รพ. รีบส่งห้องเลขาอายุรกรรม',NOFORM='ไม่ต้องใช้ใบขอนำยาออก',NOOUT='ห้ามนำออกนอก รพ.';
const RA=n=>({n,g:'RA',use:'ใช้ได้ 5 วันแรก (ใบ RA สีเขียว)',more:'ต่ออีก 9 วัน รวม 14 วัน ใช้ใบสีเหลือง เกิน 14 วันใช้ใบสีฟ้า',home:OUT,f:['yellow','blue']});
const STAFF='<b style="color:#1f2d3d">ต้องทับชื่ออาจารย์ (Staff) ในใบ และกรอกรายละเอียดให้ครบ</b>';
const CC=(n,home)=>({n,g:'ID',use:'ใช้ได้ 5 วันแรก (ใบ RA สีเขียว) นับต่อเนื่องในกลุ่มเดียวกัน',more:STAFF+'<br><b>จะใช้เกิน 5 วัน:</b> เขียนใบ RA2 (ใบอนุมัติ Carbapenem/Colistin) ส่งเลขาอายุรกรรม<br>กรอกรายละเอียดใบ RA2 ของ meropenem/imipenem ให้ครบเมื่อยาครบ 5 วัน (ไม่ต้องกรอกตั้งแต่วันที่ 3) แต่ควรส่ง<b>ล่วงหน้าก่อนยาครบกำหนด</b><br><b>จะใช้เกิน 14 วัน:</b> เขียนใบครึ่ง A4 (ฉบับที่ 3) ส่งเลขาอายุรกรรม<br><b>ไม่ต้องใช้ใบเหลืองหรือใบฟ้า</b>',home,f:['ra2','ra3']});
const PRE=(n,home)=>({n,g:'PRE',use:'ต้องให้แพทย์ ID อนุมัติก่อน dose แรก',more:'เขียนใบขอใช้ยา Pre-authorized ส่งเลขาอายุรกรรม ใช้ได้ตามจำนวนวันที่อนุมัติ<br><b>เกิน 14 วัน:</b> ใช้ใบเดิมขอต่อไปได้เรื่อย ๆ<br><b>ไม่ต้องใช้ใบเหลืองหรือใบฟ้า</b>',home,f:['pre']});
const RULE={TZP:RA('Tazocin'),SCFP:RA('Sulperazone'),VA:RA('Vancomycin inj'),FOS:RA('Fosfomycin inj'),
 MEM:CC('Meropenem',OUT),IPM:CC('Imipenem',OUT),ETP:CC('Ertapenem',OUT),COL:CC('Colistin',NOOUT),
 LVX:{n:'Levofloxacin inj',g:'RA',use:'ใช้ได้ 3 วันแรก (ใบ RA Levofloxacin)',more:'<b>จะใช้เกิน 3 วัน:</b> ต้องให้แพทย์ ID อนุมัติ ใช้ใบที่ 2 ของ Levofloxacin ส่งเลขาอายุรกรรม ไม่ต้องส่งตั้งแต่วันแรก โปรดอย่าส่งล่าช้า<br><b>เกิน 14 วัน:</b> ใช้ใบเดิมขอต่อไปได้เรื่อย ๆ<br><b>ไม่ต้องใช้ใบเหลืองหรือใบฟ้า</b>',home:OUT,f:['levo2']},
 SUL:{n:'Sulbactam',g:'ORD',use:'ไม่ต้องใช้ใบ แต่ต้องให้แพทย์ ID เป็นผู้สั่งเท่านั้น',more:'ใช้ต่อหรือหยุดตามคำสั่งแพทย์ ID',home:OUT},
 VAPO:{n:'Vancomycin กิน (PO)',g:'ORD',use:'ไม่ต้องใช้ใบ แต่ต้องเป็นคำสั่งใช้ยาจากแพทย์ ID',more:'<b>สิทธิ์:</b> สั่งได้เฉพาะสิทธิ์ข้าราชการหรือจ่ายเอง สิทธิ์อื่นต้องคุยเรื่องค่าใช้จ่ายก่อน',home:'ผังไม่ได้ระบุไว้ ถามแพทย์ ID'},
 SAM:{n:'Ampicillin/Sulbactam',g:'HOM',use:'ผู้ป่วยใน: ไม่อยู่ในรายชื่อ restricted',more:'',home:OUT,f:['home']},
 CZA:{n:'Ceftazidime/Avibactam',g:'NOL',use:'ไม่มีในบัญชี รพ. ใช้ใบขอใช้ยาที่ไม่มีใน รพ. แล้วทำตามขั้นตอนจัดหาของคลังยา',more:'',home:NOOUT,f:['nolist']},
 OTH:{n:'Antibiotic อื่นที่ไม่มีในบัญชี รพ.',g:'NOL',use:'ใช้ใบขอใช้ยาที่ไม่มีใน รพ. ให้แพทย์ ID อนุมัติ แล้วทำตามขั้นตอนจัดหาของคลังยา',more:'',home:'ถามแพทย์ ID',f:['nolist']},
 TGC:PRE('Tigecycline',NOOUT),BPM:PRE('Biapenem',NOOUT),PB:PRE('Polymyxin B',NOOUT),ATM:PRE('Aztreonam',NOOUT),STFX:PRE('Sitafloxacin',NOFORM),
 LNZ:{f:['lnz'],n:'Linezolid (กิน)',g:'J2',use:'ต้องขอก่อน: MRSA ที่ใช้ vancomycin ไม่ได้, VRE หรือ M. abscessus ที่มีผลยืนยัน',more:'ครั้งแรกไม่เกิน 14 วัน ครั้งต่อไป 28 วัน'},
 VCZ:{f:['vcz'],n:'Voriconazole',g:'J2',use:'ต้องขอก่อน: invasive aspergillosis, Fusarium หรือ Scedosporium',more:'ครั้งแรกไม่เกิน 14 วัน ครั้งต่อไป 28 วัน'},
 POS:{f:['pos'],n:'Posaconazole',g:'J2',use:'ต้องขอก่อน: invasive mucormycosis ที่ไม่ตอบสนองหรือไม่ทนต่อ amphotericin B',more:'ครั้งแรกไม่เกิน 14 วัน ครั้งต่อไป 14 วัน (ผู้ป่วยใน) หรือ 28 วัน (ผู้ป่วยนอก)'},
 LAMB:{f:['lamb'],n:'Liposomal amphotericin B',g:'J2',use:'ต้องขอก่อน: invasive fungal infection หรือ persistent febrile neutropenia ในมะเร็งโลหิตวิทยา ที่ใช้ amphotericin B ไม่ได้',more:'ครั้งละไม่เกิน 7 วัน (แบบฟอร์มฉบับร่าง 2569)'},
 MICA:{f:['mica'],n:'Micafungin',g:'J2',use:'ต้องขอก่อน: invasive candidiasis ที่ดื้อ fluconazole หรือใช้ amphotericin B ไม่ได้',more:'แบบฟอร์มไม่ได้กำหนดจำนวนวัน'},
 VGCV:{f:['vgcv'],n:'Valganciclovir',g:'J2',use:'ต้องขอก่อน: CMV disease ที่ไม่รุนแรงหรือดีขึ้นแล้ว และกินยาได้',more:'ครั้งละไม่เกิน 14 วัน (แบบฟอร์มฉบับร่าง 2569)'}};
const ruleBody=x=>`<div>${x.use}</div>${x.more?`<div>${x.more}</div>`:''}<div><b>ยากลับบ้าน:</b> ${x.home||NOFORM}</div>${x.f?see(...x.f):''}`;
// drugs with identical conditions share one box
const ruleOf=l=>{const m=new Map();l.forEach(d=>{const x=RULE[d];if(x){const b=ruleBody(x);m.set(b,[...(m.get(b)||[]),x])}});return[...m].map(([b,x])=>`<div class="ru ${x[0].g}"><span class="tg">${G[x[0].g]}</span> <b>${x.map(y=>y.n).join(', ')}</b>${b}</div>`).join('')};
const ruleList=l=>l.map(g=>`<h3>${{ID:'Post-authorized: ต่อยาด้วยใบ RA2 ให้ ID อนุมัติ',RA:'Post-authorized: ตัวอื่น',HOM:'ต้องใช้ใบเฉพาะเมื่อนำกลับบ้าน',NOL:'ยาที่ไม่มีในบัญชี รพ.',ORD:'ไม่ใช้ใบ: แพทย์ ID สั่งเท่านั้น',PRE:'ยา Pre-authorized: ขอแพทย์ ID ก่อน dose แรก',J2:'ยา จ2'}[g]}</h3>`+Object.values(RULE).filter(x=>x.g===g).map(x=>`<details class="ru ${g}"><summary>${x.n}</summary>${ruleBody(x)}</details>`).join('')).join('');
// ---- continuing a post-authorized drug: which form, where to send it, by when
const DAY=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
// Send two days before the last covered day (a non-urgent consult takes 48-72 h), on a working day.
function sendBy(start,days){const last=DAY(start,days-1);let s=DAY(start,Math.max(0,days-3));
 while(s>start&&(s.getDay()===0||s.getDay()===6))s=DAY(s,-1);while(s.getDay()===0||s.getDay()===6)s=DAY(s,1);return{last,send:s};}
// One drug at a time, chosen in a drop-down; the start date is optional (person, 27 Dec 13:02).
const CLIST=[['ใช้เกิน 5 วัน ต้องให้ ID อนุมัติ',['IPM','ETP','MEM','COL']],['ใช้เกิน 3 วัน ต้องให้ ID อนุมัติ',['LVX']],['แพทย์เขียนใบเองได้',['TZP','SCFP','VA','FOS']],['Pre-authorized',['TGC','BPM','PB','ATM','STFX']],['ยา จ2',['LNZ','VCZ','POS','LAMB','MICA','VGCV']],['แพทย์ ID สั่งเท่านั้น',['SUL','VAPO']]];
const CDAYS={LNZ:14,VCZ:14,POS:14,VGCV:14,LAMB:7};// days of the first จ2 approval
document.getElementById('cdrug').innerHTML='<option value="">แตะเพื่อเลือกยา</option>'+CLIST.map(([g,l])=>`<optgroup label="${g}">${l.map(d=>`<option value="${d}">${RULE[d].n}</option>`).join('')}</optgroup>`).join('');
function contDraw(){const el=i=>document.getElementById(i),v=el('cstart').value,k=el('cdrug').value,f=d=>d.toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long'}),out=el('cout');
 if(!k){out.innerHTML='';return}
 const x=RULE[k],st=v?new Date(...v.split('-').map((n,i)=>i===1?n-1:+n)):null,day=n=>st?` <span class="by2">(${f(DAY(st,n-1))})</span>`:'';
 const when=n=>{if(!st)return '<b>ส่งก่อนยาหมด 2 วัน</b>';const r=sendBy(st,n);
  return `<span class="by">ส่งภายใน${f(r.send)}</span><br>วันที่ ${n} ของยาคือ${f(r.last)} หลังจากนั้นห้องยาจะงดจ่ายถ้ายังไม่มีใบอนุมัติ${r.send>r.last?'<br><b class="lo">วันทำการถัดไปอยู่หลังยาหมด โทรหาแพทย์ ID โดยตรง</b>':''}`;};
 const pre='<div class="nt"><b>เขียนใบก่อนยาหมด</b> เพราะต้องรอแพทย์ ID มาดูผู้ป่วย<br><b>ใบอนุมัติเป็นหน้าที่ของ ward</b> หากหาใบไม่พบ ขอให้โหลดจากคอมพิวเตอร์ใน รพ. (กดดูวิธีโหลดใบด้านล่าง)</div>',wk=st?'<div class="nt">วันที่ส่งเลี่ยงเสาร์–อาทิตย์แล้ว แต่ยังไม่ได้นับวันหยุดราชการ ถ้าติดวันหยุดให้ส่งก่อนหน้านั้น</div>':'';
 const sec='ส่งเลขาอายุรกรรม ในเวลาราชการ',sign='<li><b>แพทย์ ID เซ็นแล้ว</b><br>ส่งใบไปห้องจ่ายยา</li>',noyb='<div class="sm">เขียนใบขออนุมัติอย่างเดียว ไม่ต้องใช้ใบเหลืองหรือใบฟ้า</div>';let h;
 if(x.g==='ID')h=`<div class="nt" style="background:#eef3f7;color:#1f2d3d">${STAFF}</div><ol><li><b>วันที่ 1–5: ใบ RA สีเขียว</b><br>แพทย์เขียนเองได้ ส่งห้องยา${see('green')}</li><li><b>จะใช้เกิน 5 วัน: ใบ RA2</b><br>${sec}<br>กรอกรายละเอียดใบ RA2 ให้ครบเมื่อยาครบ 5 วัน (ไม่ต้องกรอกตั้งแต่วันที่ 3) แต่ควรส่งล่วงหน้าก่อนยาครบ 5 วัน<br>${when(5)}${see('ra2')}</li><li><b>จะใช้เกิน 14 วัน: ใบครึ่ง A4 (ฉบับที่ 3)</b><br>${sec}<br>${when(14)}${see('ra3')}</li>${sign}</ol>${noyb}${pre}${wk}`;
 else if(k==='LVX')h=`<ol><li><b>วันที่ 1–3: ใบ RA Levofloxacin</b><br>แพทย์เขียนเองได้ ส่งห้องยา${see('levo1')}</li><li><b>จะใช้เกิน 3 วัน: ใบที่ 2 ของ Levofloxacin</b><br>${sec}<br>${st?when(3):'<b>ไม่ต้องส่งตั้งแต่วันแรก โปรดอย่าส่งล่าช้า</b>'}${see('levo2')}</li><li><b>จะใช้เกิน 14 วัน</b><br>ใช้ใบเดิมขอต่อไปได้เรื่อย ๆ</li>${sign}</ol>${noyb}${pre}${wk}`;
 else if(x.g==='RA')h=`<ol><li><b>วันที่ 1–5: ใบสีเขียว</b>${see('green')}</li><li><b>วันที่ 6–14: ใบสีเหลือง</b><br>เขียนก่อนวันที่ 6 ของยา${day(6)}${see('yellow')}</li><li><b>เกิน 14 วัน: ใบสีฟ้า</b><br>เขียนก่อนวันที่ 15 ของยา${day(15)}${see('blue')}</li></ol><p><b>แพทย์เขียนเองได้ทุกใบ ส่งห้องยา</b> ไม่ต้องให้ ID อนุมัติ</p>`;
 else h=`<div class="ru ${x.g}">${ruleBody(x)}</div>${CDAYS[k]&&st?`<p><b>จะใช้ต่อหลังครบ ${CDAYS[k]} วันแรก</b><br>${when(CDAYS[k])}</p>${wk}`:''}`;
 out.innerHTML=`<h3 class="cn">${x.n}</h3>${h}${['ID','RA'].includes(x.g)?`<p><b>ยากลับบ้าน:</b> ${x.home}</p>`:''}`;}
document.getElementById('cdrug').addEventListener('change',contDraw);document.getElementById('cstart').addEventListener('input',contDraw);contDraw();
document.getElementById('rules').innerHTML=ruleList(['J2','PRE']);document.getElementById('allra').innerHTML=ruleList(['ID','RA','PRE','ORD','HOM','NOL']);
document.querySelectorAll('[data-see]').forEach(x=>{x.innerHTML=see(...x.dataset.see.split(' '))});
// ---- teaching clips (app/video, from cat-video/): to the right of the buttons on the first page, play only when tapped
const CLIP={1:'ใช้ยาต่อเกิน 5 วันทำอย่างไร',2:'สั่งยากลับบ้าน',3:'ยา Pre-authorized และ จ2',4:'วิธีเลือกยา empiric ในแอปนี้',5:'สั่งยาวันหยุด',6:'ใบยาโหลดได้ที่ไหน',7:'เชื้อไม่มีผล sense ทำอย่างไร',8:'ผลเพาะเชื้อขึ้น Yeast ทำอย่างไร'};
document.querySelectorAll('[data-play]').forEach(b=>b.setAttribute('aria-label','ดูคลิป: '+CLIP[b.dataset.play]));
function vOpen(b,t,h,k){back=b;document.getElementById('fvt').textContent=t;document.getElementById('fvp').innerHTML=h;fv.className=k;fv.hidden=false;document.body.style.overflow='hidden';document.getElementById('fvp').scrollTop=0;document.getElementById('fvx').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(!b)return;const n=b.dataset.play;vOpen(b,CLIP[n],`<video src="video/ep${n}.mp4" poster="video/ep${n}.webp" controls playsinline autoplay></video>`,'v')});
// ---- where to download the forms
const pic=(p,a,c='')=>`<img class="${c}" alt="${a}" src="${(window.FORMDATA||{})[p]||'forms/'+p+'.webp'}">`;
const PG={green:'5–6',yellow:'7',blue:'8',ra2:'2',ra3:'3',levo1:'4',levo2:'4',pre:'5',home:'6',nolist:'7'};// page inside the hospital's file
function howHtml(keys){const m=new Map();keys.forEach(k=>{const w=WHERE(k);m.set(w,[...(m.get(w)||[]),k])});
 return `<div class="hw"><p>เปิดหน้าเว็บของ รพ. (ประกาศประชาสัมพันธ์) จากคอมฯ เครื่องไหนก็ได้ใน รพ. แล้วกดแท็บ <b>เอกสาร</b></p><div class="nt"><b>ตำแหน่งของใบอาจเลื่อนลงมา</b> หากหาไม่เจอ ขอให้ลองมองบรรทัดที่อยู่ต่ำลงไป</div>${pic('at_tab','แท็บเอกสาร','s')}${[...m].map(([w,ks])=>`<section><p>หัวข้อ <b>${AT[w][0]}</b><br>กดที่ <b class="hit">${AT[w][1]}</b></p>${pic('at_'+w,'ลูกศรชี้ที่ '+AT[w][1])}<ul>${ks.map(k=>`<li>${FORM[k][0]}${PG[k]?` <b>อยู่หน้า ${PG[k]} ของไฟล์</b>`:''}</li>`).join('')}</ul></section>`).join('')}<p class="sm">ใช้ได้เฉพาะคอมฯ ใน รพ. แตะภาพเพื่อขยาย ภาพเมื่อ 27 ธ.ค. 2569 ชื่อไฟล์และวันที่อาจเปลี่ยน</p></div>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(b)vOpen(b,'โหลดใบจากคอมฯ รพ.',howHtml(b.dataset.how.split(',')),'h')});
// ---- form viewer: full screen, tap the picture to zoom
const fv=document.getElementById('fv');let back=null;
function formOpen(k,b){const w=AT[WHERE(k)];document.getElementById('fvl').innerHTML=`<b>โหลดจากคอมฯ รพ.:</b> เอกสาร › ${w[0]} › ${w[1]}${dl(k)}`;vOpen(b,FORM[k][0],FORM[k][1].map((p,i)=>pic(p,`${FORM[k][0]} หน้า ${i+1}`)).join(''),'')}
function formClose(){fv.hidden=true;document.getElementById('fvp').innerHTML='';fv.className='';document.body.style.overflow='';if(back&&back.isConnected)back.focus();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-form]');if(b)formOpen(b.dataset.form,b)});
document.getElementById('fvx').addEventListener('click',formClose);document.getElementById('fvp').addEventListener('click',e=>{if(e.target.tagName==='IMG')fv.classList.toggle('z')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!fv.hidden)formClose()});
