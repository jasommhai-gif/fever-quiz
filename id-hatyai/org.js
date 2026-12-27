'use strict';
// Organisms that the lab (2022-2026) reports without susceptibility results, always or often. Stenotrophomonas, Moraxella and Pasteurella were removed (person, 27 Dec: they have results).
// [name, other names seen in the lab data, empiric drug, note for "consult ID", hospital data]
const VAD='<b>Vancomycin</b> load 25 mg/kg แล้ว 15–20 mg/kg q12h',AMB='<b>Amphotericin B</b> 0.7–1 mg/kg/วัน',SX='<b>Bactrim</b> TMP 8–10 mg/kg/วัน',LV='<b>Levofloxacin</b> 750 mg q24h',MM='<b>Meropenem</b> 1 g q8h',CR='<b>Ceftriaxone</b> 2 g q24h';
const ORG=[
['Gram-positive bacilli',[
 ['Corynebacterium striatum','C. amycolatum, C. jeikeium, C. urealyticum, C. aurimucosum, Corynebacterium species, Dermabacter, Brevibacterium, Microbacterium',VAD,'ถ้าใช้ vancomycin ไม่ได้ พิจารณา linezolid (ใบ จ2) ระวัง daptomycin เพราะเชื้อดื้อระหว่างรักษาได้','แล็บไม่ทดสอบ sense ให้เลย'],
 ['Corynebacterium diphtheriae','','<b>Penicillin G</b> ร่วมกับ diphtheria antitoxin โดยไม่ต้องรอผล','โทรหาแพทย์ ID และทีม IC ทันที แยกผู้ป่วยแบบ droplet และรายงานโรค'],
 ['Bacillus spp.','B. cereus, B. pumilus, Priestia, Paenibacillus (ไม่ใช่ B. anthracis)',VAD,'Hemoculture ขึ้นขวดเดียวมักเป็น contamination ให้เจาะซ้ำ B. cereus ดื้อ penicillin และ cephalosporin'],
 ['Listeria monocytogenes','','<b>Ampicillin</b> 2 g q4h ถ้าแพ้ penicillin ใช้ Bactrim','Cephalosporin ใช้ไม่ได้','แล็บรายงานผล sense ราว 17% ของตัวอย่าง'],
 ['Nocardia','N. asteroides, partially acid-fast branching filament','<b>Bactrim</b> TMP 320 mg q12h (ไตปกติ)<br>อาการหนัก ลุกลาม หรือเข้าสมอง ให้ร่วมกับ <b>Imipenem</b> 500 mg q6h และ/หรือ <b>Amikacin</b> 15 mg/kg q24h (เข้าสมองใช้ meropenem 2 g q8h แทน imipenem ได้)','ตรวจ CT หรือ MRI สมองแม้ไม่มีอาการ ส่งแยกชนิดและ sense เพราะแต่ละชนิดดื้อยาไม่เหมือนกัน รักษานาน 6–12 เดือน'],
 ['Rhodococcus','R. equi','<b>ต้องให้อย่างน้อย 2 ตัวร่วมกัน</b><br>อาการหนักหรือภูมิคุ้มกันต่ำ: '+VAD+' ร่วมกับ <b>Imipenem</b> 500 mg q6h<br>อาการไม่หนักและภูมิคุ้มกันปกติ: <b>Azithromycin</b> 500 mg q24h ร่วมกับ <b>Ciprofloxacin</b> 500–750 mg กินวันละ 2 ครั้ง','ตรวจ anti-HIV และแยก TB ก่อนใช้ยาที่มี rifampicin เพราะติดสี AFB จาง ๆ และมีโพรงในปอดคล้ายกัน Penicillin และ cephalosporin มักไม่ได้ผล ภูมิคุ้มกันต่ำให้ยาฉีดอย่างน้อย 2 สัปดาห์ รวมอย่างน้อย 6 เดือน'],
 ['Lactobacillus','Weissella, Pediococcus, Limosilactobacillus','<b>Ampicillin</b> 2 g q4–6h หรือ <b>Tazocin</b> 4.5 g q6h','<b>Vancomycin มักใช้ไม่ได้</b> (ดื้อโดยธรรมชาติ) ใน urine และช่องคลอดมักเป็นเชื้อประจำถิ่น'],
 ['Gardnerella vaginalis','','<b>Metronidazole</b> 500 mg กินวันละ 2 ครั้ง 7 วัน เมื่อมีอาการ bacterial vaginosis','พบในช่องคลอดปกติได้ ไม่มีอาการไม่ต้องรักษา'],
 ['Arcanobacterium','','<b>Penicillin G</b> หรือ '+CR,'']]],
['Gram-positive cocci',[
 ['Coagulase-negative Staphylococcus','S. epidermidis, S. hominis, S. capitis, S. caprae, S. ureilyticus, Mammaliicoccus',VAD+' เมื่อขึ้น ≥ 2 ชุด หรือมีสายสวน/อุปกรณ์เทียม','ขึ้นขวดเดียวมักเป็น contamination แล็บไม่ทดสอบ sense ให้ทุกราย','แล็บรายงานผล sense ราว 23% ของตัวอย่าง'],
 ['Micrococcus','Kocuria, Rothia, Dermacoccus, Kytococcus',VAD+' ถ้าเป็นเชื้อจริง','ส่วนใหญ่เป็น contamination จากผิวหนัง เจาะ hemoculture ซ้ำก่อน'],
 ['Granulicatella','G. adiacens, G. elegans, Gemella, viridans streptococci',CR+' หรือ '+VAD,'Hemoculture ขึ้นหลายขวดให้คิดถึง endocarditis และทำ echo'],
 ['Lactococcus','L. garvieae, Vagococcus','<b>Ampicillin</b> 2 g q4–6h หรือ '+CR,'Hemoculture ขึ้นหลายขวดให้คิดถึง endocarditis']]],
['Gram-negative bacilli',[
 ['Burkholderia cepacia complex','B. cenocepacia, B. multivorans, B. contaminans','<b>Ceftazidime</b> 2 g q8h หรือ '+SX+' หรือ <b>Meropenem</b> 1–2 g q8h','CLSI ยกเลิกเกณฑ์แปลผลแล้วในปี 2025 แล็บจึงบอก S/R ไม่ได้ Colistin และ aminoglycoside ใช้ไม่ได้<br>พบหลายรายใกล้กันให้แจ้งทีม IC เพราะอาจมาจากน้ำยาปนเปื้อน','ceftazidime S 92%, Bactrim 92%, meropenem 83% (เกณฑ์เก่าที่ยกเลิกแล้ว)<br>แล็บรายงานผล sense ราว 63% ของตัวอย่าง'],
 ['Elizabethkingia','E. meningoseptica, E. anophelis',LV+' หรือ '+SX,'Carbapenem, cephalosporin, aminoglycoside และ colistin มักไม่ได้ผล','levofloxacin S 88%, Bactrim 83%, Tazocin 2%, meropenem 1%<br>แล็บรายงานผล sense ราว 71% ของตัวอย่าง'],
 ['Chryseobacterium','C. indologenes, C. gleum',SX+' หรือ '+LV,'Carbapenem และ colistin มักไม่ได้ผล','Bactrim S 74%, levofloxacin 67%, Tazocin 5%, meropenem 4%<br>แล็บรายงานผล sense ราว 71% ของตัวอย่าง'],
 ['Flavobacterium','',SX+' หรือ '+LV,'Carbapenem มักไม่ได้ผล','Bactrim S 86%, ceftazidime 78%, Tazocin 78%, levofloxacin 76%, meropenem 4%<br>แล็บรายงานผล sense ราว 37% ของตัวอย่าง'],
 ['Myroides','','<b>ไม่มียาที่ครอบคลุมดี</b> ปรึกษา ID ก่อนเริ่มยา','ใน urine และแผลมักเป็น colonization','ดื้อเกือบทุกตัว: meropenem S 0%, Tazocin 0%, amikacin 0%, Bactrim 26%<br>แล็บรายงานผล sense ราว 73% ของตัวอย่าง'],
 ['Achromobacter','A. xylosoxidans, A. denitrificans','<b>Tazocin</b> 4.5 g q6h หรือ '+MM,'Ceftriaxone และ aminoglycoside ใช้ไม่ได้','Tazocin S 74%, meropenem 74%, Bactrim 69%, ceftazidime 69%<br>แล็บรายงานผล sense ราว 75% ของตัวอย่าง'],
 ['Ochrobactrum','O. anthropi, O. intermedium',MM+' หรือ '+LV,'Tazocin และ cephalosporin ใช้ไม่ได้','meropenem S 95%, levofloxacin 95%, ciprofloxacin 82%, Tazocin 0%<br>แล็บรายงานผล sense ราว 39% ของตัวอย่าง'],
 ['Roseomonas','R. gilardii, R. mucosa',MM+' หรือ '+LV,'Tazocin และ ceftazidime มักไม่ได้ผล','meropenem S 100%, amikacin 100%, levofloxacin 100%, Tazocin 22% (ทดสอบราว 10 ราย)<br>แล็บรายงานผล sense ราว 26% ของตัวอย่าง'],
 ['Ralstonia','R. pickettii, R. mannitolilytica, Cupriavidus',LV+' หรือ '+CR,'Meropenem, Tazocin และ ceftazidime มักไม่ได้ผล พบหลายรายให้แจ้งทีม IC (น้ำหรือสารละลายปนเปื้อน)','levofloxacin S 100%, ceftriaxone 96%, meropenem 28%, Tazocin 24%<br>แล็บรายงานผล sense ราว 45% ของตัวอย่าง'],
 ['Pandoraea','P. apista','<b>Imipenem</b> 500 mg q6h','เชื้อดื้อหลายตัว และ meropenem ได้ผลน้อยกว่า imipenem','imipenem S 83%, meropenem 58%, Tazocin 50%, levofloxacin 9% (ทดสอบ 12 ราย)<br>แล็บรายงานผล sense ราว 46% ของตัวอย่าง'],
 ['Chromobacterium violaceum','','<b>Ciprofloxacin</b> 400 mg q8–12h ร่วมกับ '+MM+' ถ้าอาการหนัก','ลุกลามเร็วและมีฝีหลายที่ อาการคล้าย melioidosis Cephalosporin ใช้ไม่ได้','ciprofloxacin S 5 จาก 6 ราย'],
 ['Shewanella','','<b>Ceftazidime</b> 2 g q8h หรือ <b>Tazocin</b> 4.5 g q6h','ถามประวัติแผลสัมผัสน้ำทะเล','Tazocin S 100%, ceftazidime 95%, ciprofloxacin 95%, imipenem 75%<br>แล็บรายงานผล sense ราว 51% ของตัวอย่าง'],
 ['Comamonas','','<b>Tazocin</b> 4.5 g q6h หรือ '+CR,'','Tazocin S 93%, ceftriaxone 85%, ciprofloxacin 27%<br>แล็บรายงานผล sense ราว 59% ของตัวอย่าง'],
 ['HACEK','Aggregatibacter, Eikenella',CR,'Hemoculture ขึ้นให้คิดถึง endocarditis'],
 ['Brucella','','<b>Doxycycline</b> ร่วมกับ rifampicin หรือ aminoglycoside','โทรหาแพทย์ ID และแจ้งแล็บทันที เพราะติดเจ้าหน้าที่แล็บได้ ถามประวัติสัมผัสแพะหรือดื่มนมดิบ'],
 ['Gram-negative ที่พบน้อย','Agrobacterium, Bordetella, Kerstersia','ให้ยาตามตำแหน่งติดเชื้อและความรุนแรงก่อน','ข้อมูลน้อยเกินกว่าจะแนะนำยาเฉพาะเชื้อ']]],
['ยีสต์',[
 ['Candida ใน blood','C. albicans, C. tropicalis, C. parapsilosis, C. orthopsilosis, C. dubliniensis, Yeast with budding','<b>Micafungin</b> 100 mg q24h (ต้องขอใบ จ2)<br>ระหว่างรอ: '+AMB+' หรือ <b>Fluconazole</b> 800 mg แล้ว 400 mg q24h ถ้าอาการคงที่และไม่เคยได้ azole','ถอดสายสวน เจาะ hemoculture ซ้ำทุกวัน ตรวจตา และให้ยาอย่างน้อย 14 วันหลัง hemoculture ไม่ขึ้น','fluconazole S: albicans 99%, tropicalis 92%, parapsilosis 90% (แล็บทดสอบเฉพาะบางราย)'],
 ['Candida ใน urine หรือ sputum','','<b>ส่วนใหญ่ไม่ต้องให้ยา</b> ถอดหรือเปลี่ยนสายสวน','ให้ยาเมื่อมีอาการ neutropenia หรือจะทำหัตถการทางเดินปัสสาวะ'],
 ['Candida ที่ fluconazole ไม่ได้ผล','C. glabrata (Nakaseomyces), C. krusei (Pichia kudriavzevii), C. duobushaemulonis','<b>Micafungin</b> 100 mg q24h (ใบ จ2) หรือ '+AMB,'C. krusei ดื้อ fluconazole โดยธรรมชาติ C. duobushaemulonis มักดื้อ amphotericin B ด้วย','C. glabrata: micafungin S 100%, amphotericin B 100%'],
 ['Candida auris','','<b>Micafungin</b> 100 mg q24h (ใบ จ2)','แยกผู้ป่วยและแจ้งทีม IC ทันที'],
 ['Trichosporon','T. asahii, T. inkin','<b>Voriconazole</b> (ใบ จ2) 6 mg/kg q12h 2 ครั้ง แล้ว 4 mg/kg q12h','<b>Micafungin ใช้ไม่ได้</b> (ดื้อโดยธรรมชาติ) ใน urine มักเป็น colonization'],
 ['Cryptococcus','C. neoformans, encapsulated yeast','<b>Amphotericin B</b> 1 mg/kg/วัน ร่วมกับ <b>Flucytosine</b> 25 mg/kg q6h (ปรับตามไต) 2 สัปดาห์','ถ้าไม่มี flucytosine ใช้ fluconazole 800–1,200 mg/วัน แทน ผู้ที่ไม่ใช่ HIV และไม่ได้ปลูกถ่ายอวัยวะ ให้อย่างน้อย 4 สัปดาห์ ตรวจ CSF, opening pressure และ anti-HIV Micafungin ใช้ไม่ได้ (C. laurentii พบน้อย ดูว่าเป็นเชื้อจริงไหม)'],
 ['Rhodotorula / Kodamaea','R. species, K. ohmeri',AMB,'Rhodotorula ดื้อ fluconazole และ micafungin ถอดสายสวน'],
 ['Yeast, not C. albicans','','รักษาแบบ Candida ถ้าขึ้นใน blood','ขอให้แล็บแยกชนิดต่อ']]],
['ราและรา 2 รูป',[
 ['Aspergillus','septate hyphae','<b>Voriconazole</b> (ใบ จ2) 6 mg/kg q12h 2 ครั้ง แล้ว 4 mg/kg q12h','ใน sputum แยก colonization ก่อนด้วย CT และ galactomannan'],
 ['Fusarium','','<b>Voriconazole</b> (ใบ จ2) และ/หรือ <b>Amphotericin B</b> 1 mg/kg/วัน','ถ้าเป็นกระจกตาอักเสบ ปรึกษาจักษุแพทย์'],
 ['Talaromyces marneffei','','<b>Amphotericin B</b> 0.7–1 mg/kg/วัน 2 สัปดาห์ แล้ว itraconazole','ตรวจ anti-HIV และ anti-interferon-gamma antibody'],
 ['Histoplasma capsulatum','','อาการหนัก: '+AMB+' แล้ว itraconazole<br>อาการน้อย: <b>Itraconazole</b>','ตรวจ anti-HIV'],
 ['Sporothrix','S. schenckii','<b>Itraconazole</b> 200 mg/วัน อาการหนักใช้ amphotericin B','ถามประวัติแมวข่วน'],
 ['Fonsecaea','','<b>Itraconazole</b> 200–400 mg/วัน','Chromoblastomycosis รักษานาน มักต้องผ่าตัดร่วม'],
 ['ราอื่น','Penicillium, Curvularia, Cladosporium, mold ที่แยกชนิดไม่ได้','<b>ยังไม่ต้องให้ยา</b> ส่วนใหญ่เป็น contamination','ส่งชิ้นเนื้อถ้าสงสัยว่าเป็นเชื้อจริง']]],
['Mycobacteria',[
 ['Nontuberculous mycobacteria','M. abscessus (Mycobacteroides), M. avium, M. intracellulare, M. kansasii, Mycolicibacterium','<b>ไม่ให้ยาแบบ empiric</b>','ต้องยืนยันว่าเป็นโรคจริง ส่ง sense เฉพาะ และใช้ยาหลายตัวร่วมกัน']]]];
const orgBox=x=>`<details class="ru" data-q="${(x[0]+' '+x[1]).toLowerCase()}"><summary>${x[0]}</summary>${x[1]?`<div class="sm">รวม ${x[1]}</div>`:''}${x[2]?`<ol><li><b>ยาที่ควร empiric</b><br>${x[2]}</li><li><b>แนะนำปรึกษา ID ถ้าจะรักษา</b>${x[3]?'<br>'+x[3]:''}</li></ol>`:`<div>${x[3]}</div>`}${x[4]?`<div class="sm">ข้อมูลของ รพ. 2022–2026: ${x[4]}</div>`:''}</details>`;
document.getElementById('orgs').innerHTML=ORG.map(([g,l])=>`<div class="og"><h3>${g}</h3>${l.map(orgBox).join('')}</div>`).join('')+'<p id="onone" hidden>ไม่พบชื่อนี้ในรายการ ปรึกษา ID</p>';
document.getElementById('oq').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();let n=0;document.querySelectorAll('#orgs .og').forEach(g=>{let k=0;g.querySelectorAll('details').forEach(d=>{const h=!q||d.dataset.q.includes(q);d.hidden=!h;k+=h});g.hidden=!k;n+=k});document.getElementById('onone').hidden=n>0});
