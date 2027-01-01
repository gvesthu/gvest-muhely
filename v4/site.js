const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const menu=$('#nav');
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
const MAX_LOCAL=30*1024*1024,MAX_FILES=10,MAX_PAGES=4,MAX_UPLOAD=2000000;
function validateFiles(files){
 if(files.length>MAX_FILES)throw Error('Legfeljebb 10 fájl választható.');
 if(files.reduce((n,f)=>n+f.size,0)>MAX_LOCAL)throw Error('A kiválasztott fájlok összesen legfeljebb 30 MB-osak lehetnek.');
 for(const f of files){if(!f.size||f.name.length>180||!/\.(pdf|jpg|jpeg|png|xlsx)$/i.test(f.name))throw Error('PDF, JPG, PNG vagy XLSX dokumentumot válasszon.')}
}
if(attachmentInput)attachmentInput.addEventListener('change',()=>{
 let files=[...attachmentInput.files];try{validateFiles(files);attachmentList.textContent=files.length?files.map(f=>f.name+' ('+Math.ceil(f.size/1024)+' KB)').join(' · '):'Nincs kiválasztott melléklet.'}
 catch(e){attachmentList.textContent=e.message;statusBox.textContent=e.message}
});
let pdfLibrary;
// Native file chooser stays accessible; a localized visible button is used on all browsers.
const picker=$('#pick-quote-files');if(picker&&attachmentInput){picker.hidden=false;attachmentInput.classList.add('localized-picker');attachmentInput.tabIndex=-1;picker.addEventListener('click',()=>attachmentInput.click());}
form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;
 let d=new FormData(form);if(['client','place','message'].some(k=>!d.get(k).trim())){statusBox.textContent='Kérjük, töltse ki a nevet, a települést és a feladatot.';return}
 const controller=new AbortController();let timer; const selected=attachmentInput?[...attachmentInput.files]:[];
 if(sector&&customer){d.set('customer_type',customer.value);if(customer.value==='Lakossági')d.set('sector','Lakóingatlan');else if(customer.value!=='Vállalkozás')d.delete('sector')}
 const fd=new FormData();fd.append('kind','quote');fd.append('website',d.get('website'));
 form.querySelector('fieldset').disabled=true;submit.disabled=true;form.setAttribute('aria-busy','true');statusBox.textContent='Dokumentumok előkészítése…';
 try{
 validateFiles(selected);let sentPages=0,bytes=0;async function append(canvas){if(sentPages>=MAX_PAGES)throw Error('Az ajánlatkérő adatlap legfeljebb 4 oldalas lehet.');let blob;for(let quality of [.86,.73,.60,.48,.36]){blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',quality));if(blob&&blob.size<=475000)break}if(!blob||bytes+blob.size>MAX_UPLOAD)throw Error('A tömörített dokumentum túl nagy. Kérjük, válasszon kevesebb oldalt vagy kisebb dokumentumot.');bytes+=blob.size;sentPages++;fd.append('page',blob,'page.jpg')}let y,c,g;function page(){c=document.createElement('canvas');c.width=1240;c.height=1754;g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1240,1754);g.fillStyle='#102331';g.fillRect(0,0,1240,160);g.fillStyle='white';g.font='bold 43px Arial';g.fillText(document.body.dataset.brand+'   /   V4 ajánlatkérés',65,100);y=245}
 async function sendPage(){await append(c)}
 page();g.font='23px Arial';g.fillStyle='#122536';g.fillText('Forrás: '+brand+' · weboldal V4',65,205,1100);for(let [k,label] of [['customer_type','Ügyféltípus'],['topic','Munkarész'],['company','Cég'],['client','Kapcsolattartó'],['email','E-mail'],['tel','Telefon'],['place','Település'],['quote_deadline','Ajánlatadási határidő'],['start_date','Tervezett kezdés'],['sector','Telephely típusa'],['annual_kwh','Éves fogyasztás (kWh)'],['load_profile','Fogyasztási időszak'],['inverter','Meglévő inverter'],['existing_kwp','Meglévő napelem (kWp)'],['backup','Áramszüneti ellátási igény'],['building_type','Épület típusa'],['build_stage','Építési szakasz'],['floor_area','Alapterület (m²)'],['message','Feladat és határidő'],['technical_detail','Kiegészítő műszaki tartalom'],['attachments','Mellékletek']]){
 let v=k==='attachments'?selected.map(f=>f.name).join(' · '):d.get(k)?.trim();if(!v)continue;
 for(let line of (label+' – '+v).split(/\n+/)){let t=line.trim();while(t){if(y>1660){await sendPage();page()}g.font='32px Arial';g.fillStyle='#122536';let n=Math.min(62,t.length);if(t.length>n&&t.lastIndexOf(' ',n)>32)n=t.lastIndexOf(' ',n);g.fillText(t.slice(0,n),65,y,1100);y+=46;t=t.slice(n).trim()}}y+=14}
 if(selected.length){if(y>1570){await sendPage();page()}g.font='25px Arial';g.fillStyle='#122536';g.fillText('Az eredeti fájlok a letöltött PDF mellékletei között találhatók.',65,y,1100)}
 await sendPage();
 for(const file of selected)fd.append('original',file,file.name);
 statusBox.textContent='Beküldés folyamatban… Kérjük, ne zárja be az oldalt.';timer=setTimeout(()=>controller.abort(),145000);
 const publicKey='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpdGl4dXhra2hudHRreWh0aGFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3OTU3MzIsImV4cCI6MjExMzM3MTczMn0.X5hI6QxrOKp8Q0OvShEQGpYp9l4WqKeX0tY7uKrOYKM';
 let resp=await fetch('https://yitixuxkkhnttkyhthao.supabase.co/functions/v1/gvest-quote-v4',{method:'POST',headers:{apikey:publicKey,Authorization:'Bearer '+publicKey},body:fd,signal:controller.signal});
 if(!resp.ok)throw Error(resp.status===400?'A fájl formátuma nem megfelelő vagy a dokumentum sérült.':resp.status===413?'A dokumentum túl nagy.':resp.status===429?'Az ajánlatkérő átmenetileg elérte a fogadási korlátot. Kérjük, próbálja később vagy keressen minket telefonon.':'Nem érkezett visszaigazolás. Kérjük, próbálja újra vagy keressen minket telefonon.');
 let reply=await resp.json();if(!reply.id)throw Error('Nem érkezett azonosító. Kérjük, ellenőrizze telefonon a beküldést, mielőtt újra próbálkozik.');
 form.reset();if(attachmentList)attachmentList.textContent='Nincs kiválasztott melléklet.';statusBox.textContent='Köszönjük! Az ajánlatkérés megérkezett. Azonosító: '+reply.id;
 }catch(err){const msg=String(err?.message||'');statusBox.textContent=(err?.name==='AbortError'||err instanceof TypeError?'Nem érkezett biztos visszaigazolás. Kérjük, telefonon ellenőrizze, hogy megérkezett-e az ajánlatkérés, mielőtt újra elküldi.':/^(A |Legfeljebb|PDF,|Az ajánlatkérő|Nem érkezett)/.test(msg)?msg:'Nem sikerült feldolgozni vagy beküldeni a dokumentumot. Ellenőrizze a fájlokat, majd próbálja újra.')+' Az adatok megmaradtak.'}
 finally{clearTimeout(timer);form.querySelector('fieldset').disabled=false;submit.disabled=false;form.removeAttribute('aria-busy');statusBox.focus({preventScroll:true})}
};
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');o.unobserve(e.target)}}),{threshold:0.02});all('.reveal').forEach(el=>{el.classList.add('watch');o.observe(el)})}

const toggleMenu=$('#toggle');
function closeNav(){menu.classList.remove('open');toggleMenu.setAttribute('aria-expanded','false');toggleMenu.textContent='Menü'}
toggleMenu.onclick=()=>{if(menu.classList.contains('open'))return closeNav();menu.classList.add('open');toggleMenu.setAttribute('aria-expanded','true');toggleMenu.textContent='Bezárás'};
menu.onclick=closeNav;
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeNav()});
const projectView=$('.project-view'),pager=$('.project-pager');
if(projectView&&pager){
 const choices=all('.refbtn'),available=()=>choices.filter(b=>!b.hidden);
 function updatePager(){
  const group=available(),idx=group.findIndex(el=>el.getAttribute('aria-pressed')==='true');
  pager.hidden=group.length<2;
  pager.querySelector('span').textContent=(idx+1)+' / '+group.length;
 }
 choices.forEach(b=>b.addEventListener('click',e=>{
  updatePager();
  if(e.isTrusted&&matchMedia('(max-width:980px)').matches)projectView.scrollIntoView({block:'start'});
 }));
 pager.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  const group=available(),idx=group.findIndex(el=>el.getAttribute('aria-pressed')==='true');
  if(group.length)group[(idx+(i?1:-1)+group.length)%group.length].click()
 });
 updatePager()
}
if(attachmentInput&&attachmentList){
 const clear=document.createElement('button');
 clear.type='button';clear.className='clear-files';clear.textContent='Mellékletek eltávolítása';clear.hidden=true;
 attachmentList.after(clear);
 attachmentInput.addEventListener('change',()=>{clear.hidden=attachmentInput.files.length===0});
 clear.onclick=()=>{attachmentInput.value='';attachmentInput.dispatchEvent(new Event('change'));statusBox.textContent='';(picker||attachmentInput).focus()};
 form.addEventListener('reset',()=>{clear.hidden=true});
}
