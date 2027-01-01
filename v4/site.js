const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const menu=$('#nav');$('#toggle').onclick=()=>{let on=menu.classList.toggle('open');$('#toggle').setAttribute('aria-expanded',String(on))};
menu.onclick=()=>{menu.classList.remove('open');$('#toggle').setAttribute('aria-expanded','false')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.onclick()});
let active=0,photos=all('.hero figure');
function change(n){active=(n+photos.length)%photos.length;photos.forEach((f,i)=>{f.classList.toggle('show',i===active);f.setAttribute('aria-hidden',String(i!==active))});$('#counter').textContent='0'+(active+1)+' / 03';$('#caption').textContent=photos[active].querySelector('img').alt;$('#line').style.width=(active+1)*100/3+'%'}
$('#prev').onclick=()=>change(active-1);$('#next').onclick=()=>change(active+1);
let start;$('.hero').addEventListener('touchstart',e=>start=e.touches[0],{passive:true});$('.hero').addEventListener('touchend',e=>{if(!start)return;let t=e.changedTouches[0],dx=t.clientX-start.clientX;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(t.clientY-start.clientY)*2)change(active+(dx<0?1:-1));start=null},{passive:true});
all('img').forEach(im=>{function recover(){if(im.dataset.alt){im.src=im.dataset.alt;delete im.dataset.alt}else im.hidden=true}im.onerror=recover;if(im.complete&&!im.naturalWidth)recover()});
all('.refbtn').forEach((b,i)=>b.onclick=()=>{all('.refbtn').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));all('.case').forEach((el,k)=>el.hidden=i!==k)});
all('.service').forEach(el=>el.ontoggle=()=>{if(el.open)all('.service').forEach(d=>{if(el!==d)d.open=false})});
if($('#print'))$('#print').onclick=()=>window.print();
const form=$('#request'),statusBox=$('#status'),submit=$('#submit');
const topic=$('#topic'), brand=document.body.dataset.brand, sector=form.elements.namedItem('sector'), customer=form.elements.namedItem('customer_type'), company=form.elements.namedItem('company');
const residentialTopics=['Családi ház','OETP ügyintézés','NPP ügyintézés'];
function audienceFor(value){return residentialTopics.includes(value)?'Lakossági':value==='Telephelyi napelem'?'Vállalkozás':''}
function setVisible(field,visible){if(!field)return;field.closest('label').hidden=!visible;field.disabled=!visible}
function syncSolar(resetSector=false, explicitSector=''){
 if(!sector||!customer)return;
 const forced=audienceFor(topic.value);
 if(forced)customer.value=forced;
 for(const o of customer.options)o.disabled=!!forced&&o.value!==forced;
 const home=customer.value==='Lakossági', business=customer.value==='Vállalkozás';
 if(resetSector)sector.value='';
 if(explicitSector)sector.value=explicitSector;
 if(home){sector.value='Lakóingatlan';company.value=''}
 else if(sector.value==='Lakóingatlan')sector.value='';
 setVisible(sector,business);setVisible(company,!home);
}
function selectTopic(value,explicitSector=''){
 if(![...topic.options].some(o=>o.value===value))return;
 const changed=topic.value!==value;
 topic.value=value;
 if(customer&&sector){customer.value=explicitSector?'Vállalkozás':audienceFor(value);sector.value='';syncSolar(true,explicitSector)}
 statusBox.textContent='';
}
topic.addEventListener('change',()=>{if(sector&&customer){customer.value=audienceFor(topic.value);syncSolar(true)}});
customer?.addEventListener('change',()=>{if(sector)syncSolar(true)});
all('[data-topic]').forEach(b=>b.addEventListener('click',()=>selectTopic(b.dataset.topic,b.dataset.sector||'')));
syncSolar();
form.addEventListener('reset',()=>setTimeout(()=>syncSolar(true),0));
function openTarget(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}let target=document.getElementById(id);if(target?.matches('details.service'))target.open=true}
window.addEventListener('hashchange',openTarget);openTarget();
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{let target=document.getElementById(a.hash.slice(1));if(target?.matches('details.service'))target.open=true}));;
form.addEventListener('input',()=>{if(!submit.disabled)statusBox.textContent=''});

const attachmentInput=$('#quote-files'),attachmentList=$('#quote-files-status');
const MAX_LOCAL=20*1024*1024,MAX_FILES=5,MAX_PAGES=10,MAX_UPLOAD=4900000;
function validateFiles(files){
 if(files.length>MAX_FILES)throw Error('Legfeljebb 5 fájl választható.');
 if(files.reduce((n,f)=>n+f.size,0)>MAX_LOCAL)throw Error('A kiválasztott fájlok összesen legfeljebb 20 MB-osak lehetnek.');
 for(const f of files){if(!f.size||!['application/pdf','image/jpeg','image/png'].includes(f.type)||!/\.(pdf|jpg|jpeg|png)$/i.test(f.name))throw Error('PDF, JPG vagy PNG dokumentumot válasszon.')}
}
if(attachmentInput)attachmentInput.addEventListener('change',()=>{
 let files=[...attachmentInput.files];try{validateFiles(files);attachmentList.textContent=files.length?files.map(f=>f.name+' ('+Math.ceil(f.size/1024)+' KB)').join(' · '):'Nincs kiválasztott melléklet.'}
 catch(e){attachmentList.textContent=e.message;statusBox.textContent=e.message}
});
let pdfLibrary;
// Native file chooser stays accessible; a localized visible button is used on all browsers.
const picker=$('#pick-quote-files');if(picker&&attachmentInput){picker.hidden=false;attachmentInput.classList.add('localized-picker');attachmentInput.tabIndex=-1;picker.addEventListener('click',()=>attachmentInput.click());}
async function renderAttachment(file,append,remaining){
 let head=new Uint8Array(await file.slice(0,8).arrayBuffer());
 if(file.type==='application/pdf'){
  if(String.fromCharCode(...head.slice(0,5))!=='%PDF-')throw Error('A PDF fájl nem olvasható.');
  const cdn='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
  pdfLibrary=pdfLibrary||await import(cdn+'pdf.min.mjs');
  pdfLibrary.GlobalWorkerOptions.workerSrc=cdn+'pdf.worker.min.mjs';
  const task=pdfLibrary.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,enableXfa:false,stopAtErrors:true});
  let doc;try{doc=await task.promise;if(doc.numPages>remaining())throw Error('A mellékletek és az ajánlatkérő együtt legfeljebb 10 PDF-oldalt tartalmazhatnak.');
   for(let p=1;p<=doc.numPages;p++){let page=await doc.getPage(p),raw=page.getViewport({scale:1}),v=page.getViewport({scale:Math.min(2400/raw.width,2400/raw.height,Math.sqrt(4500000/(raw.width*raw.height)))}),c=document.createElement('canvas');c.width=Math.max(1,Math.floor(v.width));c.height=Math.max(1,Math.floor(v.height));await page.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:v,background:'white'}).promise;await append(c);page.cleanup();c.width=c.height=1}
  }finally{await task.destroy().catch(()=>{})}
 }else{
  if(file.type==='image/jpeg'&&!(head[0]===255&&head[1]===216)||file.type==='image/png'&&!(head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71))throw Error('A képfájl nem olvasható.');
  if(remaining()<1)throw Error('A mellékletek és az ajánlatkérő együtt legfeljebb 10 oldalasak lehetnek.');
  const image=typeof createImageBitmap==='function'?await createImageBitmap(file):await new Promise((resolve,reject)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);resolve(im)};im.onerror=()=>{URL.revokeObjectURL(u);reject(Error('A képfájl nem olvasható.'))};im.src=u});try{const scale=Math.min(1,2400/image.width,2400/image.height,Math.sqrt(4500000/(image.width*image.height)));const c=document.createElement('canvas');c.width=Math.max(1,Math.floor(image.width*scale));c.height=Math.max(1,Math.floor(image.height*scale));let g=c.getContext('2d',{alpha:false});g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(image,0,0,c.width,c.height);await append(c);c.width=c.height=1}finally{image.close?.()}
 }
}

form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;
 let d=new FormData(form);if(['client','place','message'].some(k=>!d.get(k).trim())){statusBox.textContent='Kérjük, töltse ki a nevet, a települést és a feladatot.';return}
 const controller=new AbortController();let timer; const selected=attachmentInput?[...attachmentInput.files]:[];
 if(sector&&customer){d.set('customer_type',customer.value);if(customer.value==='Lakossági')d.set('sector','Lakóingatlan');else if(customer.value!=='Vállalkozás')d.delete('sector')}
 const fd=new FormData();fd.append('kind','quote');fd.append('website',d.get('website'));
 form.querySelector('fieldset').disabled=true;submit.disabled=true;form.setAttribute('aria-busy','true');statusBox.textContent='Dokumentumok előkészítése…';
 try{
 validateFiles(selected);let sentPages=0,bytes=0;async function append(canvas){if(sentPages>=MAX_PAGES)throw Error('Legfeljebb 10 oldal küldhető az ajánlatkérővel együtt.');let blob;for(let quality of [.86,.73,.60,.48,.36]){blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',quality));if(blob&&blob.size<=475000)break}if(!blob||bytes+blob.size>MAX_UPLOAD)throw Error('A tömörített dokumentum túl nagy. Kérjük, válasszon kevesebb oldalt vagy kisebb dokumentumot.');bytes+=blob.size;sentPages++;fd.append('page',blob,'page.jpg')}let y,c,g;function page(){c=document.createElement('canvas');c.width=1240;c.height=1754;g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1240,1754);g.fillStyle='#102331';g.fillRect(0,0,1240,160);g.fillStyle='white';g.font='bold 43px Arial';g.fillText(document.body.dataset.brand+'   /   V4 ajánlatkérés',65,100);y=245}
 async function sendPage(){await append(c)}
 page();g.font='23px Arial';g.fillStyle='#122536';g.fillText('Forrás: '+brand+' · weboldal V4',65,205,1100);for(let [k,label] of [['customer_type','Ügyféltípus'],['topic','Munkarész'],['company','Cég'],['client','Kapcsolattartó'],['email','E-mail'],['tel','Telefon'],['place','Település'],['quote_deadline','Ajánlatadási határidő'],['start_date','Tervezett kezdés'],['sector','Telephely típusa'],['annual_kwh','Éves fogyasztás (kWh)'],['load_profile','Fogyasztási időszak'],['inverter','Meglévő inverter'],['existing_kwp','Meglévő napelem (kWp)'],['backup','Áramszüneti ellátási igény'],['building_type','Épület típusa'],['build_stage','Építési szakasz'],['floor_area','Alapterület (m²)'],['message','Feladat és határidő'],['technical_detail','Kiegészítő műszaki tartalom'],['attachments','Mellékletek']]){
 let v=k==='attachments'?selected.map(f=>f.name).join(' · '):d.get(k)?.trim();if(!v)continue;
 for(let line of (label+' – '+v).split(/\n+/)){let t=line.trim();while(t){if(y>1660){await sendPage();page()}g.font='32px Arial';g.fillStyle='#122536';let n=Math.min(62,t.length);if(t.length>n&&t.lastIndexOf(' ',n)>32)n=t.lastIndexOf(' ',n);g.fillText(t.slice(0,n),65,y,1100);y+=46;t=t.slice(n).trim()}}y+=14}
 await sendPage();
 for(let [i,file] of selected.entries()){statusBox.textContent='Melléklet előkészítése: '+(i+1)+' / '+selected.length;await renderAttachment(file,append,()=>MAX_PAGES-sentPages)}
 statusBox.textContent='Beküldés folyamatban… Kérjük, ne zárja be az oldalt.';timer=setTimeout(()=>controller.abort(),60000);
 const publicKey='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpdGl4dXhra2hudHRreWh0aGFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3OTU3MzIsImV4cCI6MjExMzM3MTczMn0.X5hI6QxrOKp8Q0OvShEQGpYp9l4WqKeX0tY7uKrOYKM';
 let resp=await fetch('https://yitixuxkkhnttkyhthao.supabase.co/functions/v1/gvest-plan-inbox',{method:'POST',headers:{apikey:publicKey,Authorization:'Bearer '+publicKey},body:fd,signal:controller.signal});
 if(!resp.ok)throw Error(resp.status===413?'A dokumentum túl nagy.':resp.status===429?'Az ajánlatkérő átmenetileg elérte a fogadási korlátot. Kérjük, próbálja később vagy keressen minket telefonon.':'Nem érkezett visszaigazolás. Kérjük, próbálja újra vagy keressen minket telefonon.');
 let reply=await resp.json();if(!reply.id)throw Error('Nem érkezett azonosító. Kérjük, ellenőrizze telefonon a beküldést, mielőtt újra próbálkozik.');
 form.reset();if(attachmentList)attachmentList.textContent='Nincs kiválasztott melléklet.';statusBox.textContent='Köszönjük! Az ajánlatkérés megérkezett. Azonosító: '+reply.id;
 }catch(err){const msg=String(err?.message||'');statusBox.textContent=(err?.name==='AbortError'||err instanceof TypeError?'Nem érkezett biztos visszaigazolás. Kérjük, telefonon ellenőrizze, hogy megérkezett-e az ajánlatkérés, mielőtt újra elküldi.':/^(A |Legfeljebb|PDF,|Az ajánlatkérő|Nem érkezett)/.test(msg)?msg:'Nem sikerült feldolgozni vagy beküldeni a dokumentumot. Ellenőrizze, hogy a PDF nem jelszóvédett, majd próbálja újra.')+' Az adatok megmaradtak.'}
 finally{clearTimeout(timer);form.querySelector('fieldset').disabled=false;submit.disabled=false;form.removeAttribute('aria-busy');statusBox.focus({preventScroll:true})}
};
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');o.unobserve(e.target)}}),{threshold:0.02});all('.reveal').forEach(el=>{el.classList.add('watch');o.observe(el)})}
