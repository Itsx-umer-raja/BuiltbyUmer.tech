
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function copyText(t,btn){navigator.clipboard.writeText(t).then(()=>{if(btn){let o=btn.textContent;btn.textContent='Copied ✓';setTimeout(()=>btn.textContent=o,1500)}})}
const tool=document.body.dataset.tool;
if(tool){
 const inp=$('#inp'),out=$('#out');
 const run=()=>{const v=inp?inp.value:'';
  if(tool==='textarea'){let w=(v.trim().match(/\S+/g)||[]).length,c=v.length,cs=v.replace(/\s/g,'').length,s=(v.match(/[.!?]+/g)||[]).length,p=v.trim()?v.trim().split(/\n\s*\n/).length:0;
   $('#stats').innerHTML=`<span class="chip">Words <b>${w}</b></span><span class="chip">Characters <b>${c}</b></span><span class="chip">No spaces <b>${cs}</b></span><span class="chip">Sentences <b>${s}</b></span><span class="chip">Paragraphs <b>${p}</b></span><span class="chip">Reading time <b>${Math.max(0,Math.round(w/200*60))} sec</b></span>`}
  if(tool==='slug'){out.textContent=v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
  if(tool==='hashtag'){let tags=[...new Set(v.split(/[\s,]+/).map(t=>t.replace(/^#+/,'').replace(/[^\p{L}\p{N}_]/gu,'')).filter(Boolean).map(t=>'#'+t))];out.textContent=tags.join(' ')+`\n\n${tags.length} hashtags`}
  if(tool==='caption'){out.textContent=v.split('\n').map(l=>l.trim()===''?'\u2800':l).join('\n')}
 };
 if(inp){inp.addEventListener('input',run);run()}
 $$('[data-act]').forEach(b=>b.onclick=()=>{let v=inp.value,lines=v.split('\n').filter(l=>l.trim()!=='');let a=b.dataset.act;
  if(a==='upper')out.textContent=v.toUpperCase(); if(a==='lower')out.textContent=v.toLowerCase();
  if(a==='title')out.textContent=v.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
  if(a==='sentence')out.textContent=v.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,c=>c.toUpperCase());
  if(a==='dup')out.textContent=[...new Set(lines)].join('\n');
  if(a==='az')out.textContent=lines.sort((x,y)=>x.localeCompare(y)).join('\n');
  if(a==='za')out.textContent=lines.sort((x,y)=>y.localeCompare(x)).join('\n');
  if(a==='shuffle')out.textContent=lines.sort(()=>Math.random()-.5).join('\n');
  if(a==='copy')copyText(out.textContent||v,b);
  if(a==='clear'){inp.value='';out.textContent='';run()}
 });
 if(tool==='password'){const gen=()=>{let len=+$('#len').value,sets='abcdefghjkmnpqrstuvwxyz';if($('#up').checked)sets+='ABCDEFGHJKMNPQRSTUVWXYZ';if($('#num').checked)sets+='23456789';if($('#sym').checked)sets+='!@#$%^&*()-_=+';let arr=new Uint32Array(len);crypto.getRandomValues(arr);out.textContent=[...arr].map(n=>sets[n%sets.length]).join('')};$('#gen').onclick=gen;gen()}
 if(tool==='palette'){const gen=()=>{let h=Math.floor(Math.random()*360);$('#sw').innerHTML=[0,40,80,180,220].map((d,i)=>{let c=`hsl(${(h+d)%360} ${55+i*8}% ${32+i*11}%)`;return `<button class="sw" style="background:${c}" data-c="${c}">${c}</button>`}).join('');$$('.sw').forEach(s=>s.onclick=()=>copyText(s.dataset.c,s))};$('#gen').onclick=gen;gen()}
 if(tool==='qr'){let q;$('#gen').onclick=()=>{let v=$('#inp').value.trim()||'https://www.builtbyumer.tech';$('#qrbox').innerHTML='';q=new QRCode($('#qrbox'),{text:v,width:256,height:256,correctLevel:QRCode.CorrectLevel.M});setTimeout(()=>{let img=$('#qrbox img');if(img)$('#dl').href=img.src},300)};$('#gen').click()}
 if(tool==='image'){let img=new Image(),url;$('#file').onchange=e=>{let f=e.target.files[0];if(!f)return;url=URL.createObjectURL(f);img.onload=()=>{$('#info').textContent=`Original: ${img.width}×${img.height}px, ${(f.size/1024).toFixed(0)} KB`;$('#w').value=Math.min(img.width,1200)};img.src=url};
  $('#gen').onclick=()=>{if(!img.src)return alert('Choose an image first');let w=+$('#w').value||img.width,h=Math.round(img.height*w/img.width),cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);cv.toBlob(b=>{let a=$('#dl');a.href=URL.createObjectURL(b);a.download='builtbyumer-image.jpg';a.style.display='inline-block';$('#info').textContent+=` → New: ${w}×${h}px, ${(b.size/1024).toFixed(0)} KB`},'image/jpeg',+$('#q').value/100)}}
}
// Cookie consent + Consent Mode
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
let consent=localStorage.getItem('bbu-consent');
if(consent==='yes')gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
if(!consent){let c=document.getElementById('cookie');c.style.display='block';
 document.getElementById('cyes').onclick=()=>{localStorage.setItem('bbu-consent','yes');gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});c.style.display='none'};
 document.getElementById('cno').onclick=()=>{localStorage.setItem('bbu-consent','no');c.style.display='none'}}
