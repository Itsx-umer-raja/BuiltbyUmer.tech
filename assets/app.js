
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

 if(['cgpa','gpa'].includes(tool)){const calc=()=>{let pts=0,cr=0;$('#inp').value.split('\n').forEach(l=>{let m=l.match(/([\d.]+)\s*[, ]\s*([\d.]+)/);if(m){pts+=parseFloat(m[1])*parseFloat(m[2]);cr+=parseFloat(m[2])}});let g=cr?pts/cr:0,msg=`${tool.toUpperCase()}: ${g.toFixed(2)}\nTotal credit hours: ${cr}\nTotal grade points: ${pts.toFixed(2)}`;
   if(tool==='cgpa'){let pc=parseFloat($('#pcgpa').value),ph=parseFloat($('#phours').value);if(pc>0&&ph>0){let nc=(pc*ph+pts)/(ph+cr);msg+=`\nPrevious CGPA: ${pc} (${ph} credit hours)\nNew cumulative CGPA: ${nc.toFixed(2)}`}}
   out.textContent=cr?msg:'Enter subjects as grade point, credit hours — one per line.'};$('#inp').addEventListener('input',calc);$$('input').forEach(i=>i.addEventListener('input',calc));calc()}
 if(tool==='percentage'){const calc=()=>{let o=parseFloat($('#obt').value),t=parseFloat($('#tot').value),a=parseFloat($('#from').value),b=parseFloat($('#to').value),lines=[];
   if(t>0)lines.push(`Result: ${o} / ${t} = ${(o/t*100).toFixed(2)}%`);
   if(a)lines.push(`Change from ${a} to ${b}: ${(((b-a)/Math.abs(a))*100).toFixed(2)}% (${b>=a?'increase':'decrease'})`);
   out.textContent=lines.join('\n')||'Enter values above.'};$$('input').forEach(i=>i.addEventListener('input',calc));calc()}
 if(tool==='grade'){const calc=()=>{let o=parseFloat($('#obt').value),t=parseFloat($('#tot').value);if(!(t>0)){out.textContent='Enter obtained and total marks.';return}let pc=o/t*100,g=pc>=90?'A+':pc>=80?'A':pc>=70?'B':pc>=60?'C':pc>=50?'D':pc>=40?'E':'F';
   out.textContent=`Percentage: ${pc.toFixed(2)}%\nGrade: ${g}\nMarks: ${o} / ${t}\nResult: ${pc>=40?'Pass':'Fail'} (40% pass mark — check your institution rule)`};$$('input').forEach(i=>i.addEventListener('input',calc));calc()}
 if(tool==='attendance'){const calc=()=>{let a=parseFloat($('#att').value),t=parseFloat($('#tot').value),tg=parseFloat($('#target').value)||75;if(!(t>0)){out.textContent='Enter attended and total classes.';return}let pc=a/t*100,msg=`Attendance: ${pc.toFixed(2)}% (${a} / ${t} classes)\nTarget: ${tg}%`;
   if(pc>=tg){let miss=Math.floor(a/(tg/100)-t);msg+=`\nYou can miss ${Math.max(0,miss)} more class(es) and stay at or above ${tg}%.`}
   else{let need=Math.ceil((tg/100*t-a)/(1-tg/100));msg+=`\nAttend the next ${need} class(es) in a row to reach ${tg}%.`}
   out.textContent=msg};$$('input').forEach(i=>i.addEventListener('input',calc));calc()}
 if(tool==='age'){const calc=()=>{let d1=$('#dob').value,d2=$('#end').value;if(!d1){out.textContent='Pick a date of birth / start date.';return}let s=new Date(d1+'T00:00:00'),e=d2?new Date(d2+'T00:00:00'):new Date();e.setHours(0,0,0,0);
   let days=Math.round((e-s)/864e5),y=e.getFullYear()-s.getFullYear(),m=e.getMonth()-s.getMonth(),dd=e.getDate()-s.getDate();if(dd<0){m--;dd+=new Date(e.getFullYear(),e.getMonth(),0).getDate()}if(m<0){y--;m+=12}
   out.textContent=days<0?'End date is before start date.':`Age / duration: ${y} years, ${m} months, ${dd} days\nTotal days: ${days.toLocaleString()}\nTotal weeks: ${(days/7).toFixed(1)}\nTotal months: ${(days/30.44).toFixed(1)}`};$$('input').forEach(i=>i.addEventListener('input',calc));calc()}
 if(tool==='password'){const gen=()=>{let len=+$('#len').value,sets='abcdefghjkmnpqrstuvwxyz';if($('#up').checked)sets+='ABCDEFGHJKMNPQRSTUVWXYZ';if($('#num').checked)sets+='23456789';if($('#sym').checked)sets+='!@#$%^&*()-_=+';let arr=new Uint32Array(len);crypto.getRandomValues(arr);out.textContent=[...arr].map(n=>sets[n%sets.length]).join('')};$('#gen').onclick=gen;gen()}
 if(tool==='palette'){const gen=()=>{let h=Math.floor(Math.random()*360);$('#sw').innerHTML=[0,40,80,180,220].map((d,i)=>{let hh=(h+d)%360,ss=55+i*8,ll=32+i*11;let c=`hsl(${hh} ${ss}% ${ll}%)`;let hex=hslHex(hh,ss,ll);return `<button class="sw" style="background:${c}" data-c="${hex}">${hex}</button>`}).join('');$$('.sw').forEach(s=>s.onclick=()=>copyText(s.dataset.c,s))};$('#gen').onclick=gen;gen()}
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

function hslHex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('').toUpperCase()}
// Tool search filter (homepage)
const ts=document.querySelector('#tool-search');
if(ts){ts.addEventListener('input',()=>{const q=ts.value.toLowerCase();document.querySelectorAll('.grid .card').forEach(c=>{c.style.display=c.textContent.toLowerCase().includes(q)?'':'none'})})}
// Unit converter
if(tool==='unit'){const U={km:1000,m:1,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254,kg:1,g:.001,lb:.453592,oz:.0283495,l:1,ml:.001,gal:3.78541};
 const runU=()=>{const v=parseFloat($('#uval').value)||0,f=$('#ufrom').value,t=$('#uto').value;const r=v*U[f]/U[t];$('#out').textContent=`${v} ${f} = ${(+r.toPrecision(8))} ${t}`};
 ['uval','ufrom','uto'].forEach(id=>document.getElementById(id).addEventListener('input',runU));runU()}
// Days between dates
if(tool==='days'){const runD=()=>{const a=new Date($('#d1').value),b=new Date($('#d2').value);if(isNaN(a)||isNaN(b)){$('#out').textContent='Pick both dates.';return}
 const d=Math.round(Math.abs(b-a)/864e5);let wd=0;for(let x=new Date(Math.min(a,b));x<Math.max(a,b);x.setDate(x.getDate()+1)){if(x.getDay()>0&&x.getDay()<6)wd++}
 $('#out').textContent=`${d} days total · ${wd} working days (Mon–Fri) · ${(d/7).toFixed(1)} weeks`};
 ['d1','d2'].forEach(id=>document.getElementById(id).addEventListener('input',runD));runD()}
