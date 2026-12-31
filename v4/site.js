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
all('[data-topic]').forEach(b=>b.onclick=()=>{$('#topic').value=b.dataset.topic;statusBox.textContent=''});
form.addEventListener('input',()=>{if(!submit.disabled)statusBox.textContent=''});
form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;
 let d=new FormData(form);if(['client','place','message'].some(k=>!d.get(k).trim())){statusBox.textContent='Kérjük, töltse ki a nevet, a települést és a feladatot.';return}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000);
 const fd=new FormData();fd.append('kind','quote');fd.append('website',d.get('website'));
 form.querySelector('fieldset').disabled=true;submit.disabled=true;statusBox.textContent='Beküldés folyamatban…';
 try{
 let y,c,g;function page(){c=document.createElement('canvas');c.width=1240;c.height=1754;g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1240,1754);g.fillStyle='#102331';g.fillRect(0,0,1240,160);g.fillStyle='white';g.font='bold 43px Arial';g.fillText(document.body.dataset.brand+'   /   Ajánlatkérés',65,100);y=245}
 async function sendPage(){let blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(!blob)throw Error();fd.append('page',blob,'page.jpg')}
 page();for(let [k,label] of [['topic','Munkarész'],['company','Cég'],['client','Kapcsolattartó'],['email','E-mail'],['tel','Telefon'],['place','Település'],['message','Feladat és határidő']]){
 let v=d.get(k)?.trim();if(!v)continue;
 for(let line of (label+' – '+v).split(/\n+/)){let t=line.trim();while(t){if(y>1660){await sendPage();page()}g.font='32px Arial';g.fillStyle='#122536';let n=Math.min(62,t.length);if(t.length>n&&t.lastIndexOf(' ',n)>32)n=t.lastIndexOf(' ',n);g.fillText(t.slice(0,n),65,y,1100);y+=46;t=t.slice(n).trim()}}y+=14}
 await sendPage();
 const publicKey='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpdGl4dXhra2hudHRreWh0aGFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3OTU3MzIsImV4cCI6MjExMzM3MTczMn0.X5hI6QxrOKp8Q0OvShEQGpYp9l4WqKeX0tY7uKrOYKM';
 let resp=await fetch('https://yitixuxkkhnttkyhthao.supabase.co/functions/v1/gvest-plan-inbox',{method:'POST',headers:{apikey:publicKey,Authorization:'Bearer '+publicKey},body:fd,signal:controller.signal});
 if(!resp.ok)throw Error(resp.status===413?'size':'transfer');
 let reply=await resp.json();if(!reply.id)throw Error('transfer');
 qs.textContent='Köszönjük! Megérkezett az ajánlatkérésed. Azonosító: '+reply.id;
 if(snapshot===body()){for(const id of ['qName','qEmail','city','note','tel'])document.getElementById(id).value=''}
 }catch{qs.textContent='Nem érkezett visszaigazolás. Másold ki az üzenetet, és írj az info@gvest.hu címre.'}
 finally{clearTimeout(timer);fields.forEach(el=>el.disabled=false);if($('#quote').open)qs.focus()}
};
quick.addEventListener('input',()=>{if(!send.disabled)qs.textContent=''});
$('#quote').addEventListener('close',()=>{if(!send.disabled)qs.textContent=''});
form.onsubmit=async e=>{
 e.preventDefault();if(busy||posted||!doc)return;
 if(!form.elements.client.value.trim()||!form.elements.place.value.trim()){status.textContent='Add meg a neved és a települést.';return}
 job(true);status.textContent='Összesítés és beküldés folyamatban…';let controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),60000);
 const controls=all('#delivery button,#delivery input,#delivery textarea');
 try{
 const pending=bundle(true,new FormData(form));controls.forEach(b=>b.disabled=true);
 const pages=await pending,fd=new FormData();fd.append('website',form.elements.website.value);
 if(pages.reduce((s,p)=>s+p.bytes.length,0)>5150000)throw Error('size');
 for(const p of pages)fd.append('page',new Blob([p.bytes],{type:'image/jpeg'}),'page.jpg');
 const publicKey='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpdGl4dXhra2hudHRreWh0aGFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3OTU3MzIsImV4cCI6MjExMzM3MTczMn0.X5hI6QxrOKp8Q0OvShEQGpYp9l4WqKeX0tY7uKrOYKM';
 let resp=await fetch('https://yitixuxkkhnttkyhthao.supabase.co/functions/v1/gvest-plan-inbox',{method:'POST',headers:{apikey:publicKey,Authorization:'Bearer '+publicKey},body:fd,signal:controller.signal});
 if(!resp.ok)throw Error(resp.status===413?'size':'transfer');
 let reply=await resp.json();if(!reply.id)throw Error('transfer');
 form.reset();statusBox.textContent='Köszönjük! Az ajánlatkérés megérkezett. Azonosító: '+reply.id;
 }catch{statusBox.textContent='Nem érkezett visszaigazolás. Kérjük, írjon az info@gvest.hu címre vagy hívjon minket.'}
 finally{clearTimeout(timer);form.querySelector('fieldset').disabled=false;submit.disabled=false;statusBox.focus()}
};
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');o.unobserve(e.target)}}),{threshold:0.02});all('.reveal').forEach(el=>{el.classList.add('watch');o.observe(el)})}
