/* Built by Umer Tools — expansion tools (2026-12-17). All client-side. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function out(id,html){var e=$(id);if(e)e.innerHTML=html}
function copyText(t,btn){if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){if(btn){var o=btn.textContent;btn.textContent="Copied ✓";setTimeout(function(){btn.textContent=o},1500)}})}
function dl(name,href){var a=document.createElement("a");a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove()}
var tool=document.body.getAttribute("data-tool");

/* ---------- WhatsApp QR ---------- */
if(tool==="whatsapp-qr"){
 var gen=function(){
  var num=($("wa-num").value||"").replace(/\D/g,""),msg=$("wa-msg").value||"";
  if(num.length<7){out("wa-out","Enter your WhatsApp number with country code, e.g. 923001234567.");return}
  var link="https://wa.me/"+num+(msg?"?text="+encodeURIComponent(msg):"");
  $("wa-link").value=link;$("wa-qr").innerHTML="";
  new QRCode($("wa-qr"),{text:link,width:260,height:260,correctLevel:QRCode.CorrectLevel.M});
  out("wa-out","Your WhatsApp QR is ready. Anyone who scans it opens a chat with you"+(msg?" with your message pre-filled":"")+".");
 };
 $("wa-gen").onclick=gen;$("wa-num").oninput=gen;$("wa-msg").oninput=gen;
 $("wa-copy").onclick=function(){copyText($("wa-link").value,this)};
 $("wa-dl").onclick=function(){var img=$("wa-qr").querySelector("img"),cv=$("wa-qr").querySelector("canvas");
  if(cv)dl("whatsapp-qr.png",cv.toDataURL("image/png"));else if(img)dl("whatsapp-qr.png",img.src)};
 gen();
}

/* ---------- QR / Barcode scanner ---------- */
if(tool==="qr-scanner"||tool==="barcode-scanner"){
 var scanner=null,running=false;
 var formats=tool==="qr-scanner"?[Html5QrcodeSupportedFormats.QR_CODE]:
  [Html5QrcodeSupportedFormats.EAN_13,Html5QrcodeSupportedFormats.EAN_8,Html5QrcodeSupportedFormats.UPC_A,Html5QrcodeSupportedFormats.UPC_E,Html5QrcodeSupportedFormats.CODE_128,Html5QrcodeSupportedFormats.CODE_39,Html5QrcodeSupportedFormats.ITF,Html5QrcodeSupportedFormats.CODABAR,Html5QrcodeSupportedFormats.QR_CODE];
 function show(text,fmt){
  var isUrl=/^https?:\/\//i.test(text);
  out("scan-out","<strong>Result ("+esc(fmt||"code")+ "):</strong><br>"+esc(text)+(isUrl?'<br><a class="btn small" style="margin-top:10px" href="'+esc(text)+'" target="_blank" rel="noopener noreferrer">Open link</a>':""));
  $("scan-copy").style.display="inline-block";$("scan-copy").onclick=function(){copyText(text,this)};
 }
 function ensure(){if(!scanner)scanner=new Html5Qrcode("reader",{formatsToSupport:formats,verbose:false});return scanner}
 $("scan-start").onclick=function(){
  ensure().start({facingMode:"environment"},{fps:10,qrbox:{width:260,height:260}},
   function(t,r){show(t,r&&r.result&&r.result.format&&r.result.format.formatName);stop()},
   function(){})
  .then(function(){running=true;$("scan-start").style.display="none";$("scan-stop").style.display="inline-block";out("scan-out","Camera is on. Point it at the code…")})
  .catch(function(e){out("scan-out","Camera could not start ("+esc(e)+"). Allow camera permission, or upload an image below instead.")});
 };
 function stop(){if(scanner&&running){scanner.stop().catch(function(){});running=false;$("scan-start").style.display="inline-block";$("scan-stop").style.display="none"}}
 $("scan-stop").onclick=stop;
 $("scan-file").onchange=function(){
  var f=this.files[0];if(!f)return;stop();
  ensure().scanFile(f,true).then(function(t){show(t,"image")})
   .catch(function(){out("scan-out","No code found in that image. Try a sharper, closer photo with the whole code visible.")});
 };
}

/* ---------- Barcode generator ---------- */
if(tool==="barcode-gen"){
 var genB=function(){
  var v=$("bc-val").value.trim(),fmt=$("bc-fmt").value;
  try{JsBarcode("#bc-svg",v,{format:fmt,width:2.2,height:110,displayValue:true,fontSize:18,margin:12});
   out("bc-out","Barcode ready — download it as PNG or SVG below.");}
  catch(e){out("bc-out","That value is not valid for "+esc(fmt)+". EAN-13 needs 12–13 digits, UPC-A needs 11–12 digits, CODE128 accepts most text.");}
 };
 $("bc-gen").onclick=genB;$("bc-val").oninput=genB;$("bc-fmt").onchange=genB;
 $("bc-png").onclick=function(){var svg=$("bc-svg"),xml=new XMLSerializer().serializeToString(svg);
  var img=new Image();img.onload=function(){var c=document.createElement("canvas");c.width=img.width*2;c.height=img.height*2;
   var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
   dl("barcode.png",c.toDataURL("image/png"))};img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml)};
 $("bc-svgdl").onclick=function(){var xml=new XMLSerializer().serializeToString($("bc-svg"));
  dl("barcode.svg","data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml))};
 genB();
}

/* ---------- Calendar maker ---------- */
if(tool==="calendar"){
 var names=["January","February","March","April","May","June","July","August","September","October","November","December"];
 function build(){
  var y=parseInt($("cal-year").value,10)||new Date().getFullYear();
  var m=parseInt($("cal-month").value,10);
  var months=m<0?[0,1,2,3,4,5,6,7,8,9,10,11]:[m];
  var html="";
  months.forEach(function(mm){
   var first=new Date(y,mm,1),start=(first.getDay()+6)%7,days=new Date(y,mm+1,0).getDate(),today=new Date();
   html+='<div class="cal-month"><h3>'+names[mm]+" "+y+'</h3><table class="cal"><thead><tr><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr></thead><tbody><tr>';
   for(var i=0;i<start;i++)html+="<td></td>";
   for(var d=1;d<=days;d++){
    var dow=(start+d-1)%7,isToday=today.getFullYear()===y&&today.getMonth()===mm&&today.getDate()===d;
    html+='<td class="'+(dow>=5?"wknd":"")+(isToday?" today":"")+'">'+d+"</td>";
    if(dow===6&&d<days)html+="</tr><tr>";
   }
   html+="</tr></tbody></table></div>";
  });
  out("cal-out",html);
 }
 var now=new Date();$("cal-year").value=now.getFullYear();$("cal-month").value=String(now.getMonth());
 $("cal-gen").onclick=build;$("cal-year").onchange=build;$("cal-month").onchange=build;
 $("cal-print").onclick=function(){window.print()};
 build();
}

/* ---------- Quotation / Invoice ---------- */
if(tool==="quotation"||tool==="invoice"){
 var isInv=tool==="invoice";
 function addRow(desc,qty,price){
  var tr=document.createElement("tr");
  tr.innerHTML='<td><input type="text" class="d" value="'+esc(desc||"")+'" placeholder="Item / service"></td>'+
   '<td><input type="number" class="q" value="'+(qty||1)+'" min="0" step="any"></td>'+
   '<td><input type="number" class="p" value="'+(price||0)+'" min="0" step="any"></td>'+
   '<td class="amt">0.00</td><td><button type="button" class="btn small ghost2 del" aria-label="Remove row">×</button></td>';
  tr.querySelector(".del").onclick=function(){tr.remove();calc()};
  tr.querySelectorAll("input").forEach(function(i){i.oninput=calc});
  $("items").appendChild(tr);calc();
 }
 function money(n){return ($("cur").value||"")+" "+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}
 function calc(){
  var sub=0;
  document.querySelectorAll("#items tr").forEach(function(tr){
   var q=parseFloat(tr.querySelector(".q").value)||0,p=parseFloat(tr.querySelector(".p").value)||0;
   tr.querySelector(".amt").textContent=(q*p).toFixed(2);sub+=q*p;});
  var disc=sub*(parseFloat($("disc").value)||0)/100,tax=(sub-disc)*(parseFloat($("tax").value)||0)/100;
  out("totals","Subtotal: <b>"+money(sub)+"</b><br>Discount: <b>−"+money(disc)+"</b><br>Tax: <b>"+money(tax)+"</b><br><span style='font-size:20px'>Total: <b>"+money(sub-disc+tax)+"</b></span>");
  return{sub:sub,disc:disc,tax:tax,total:sub-disc+tax};
 }
 $("add-row").onclick=function(){addRow("",1,0)};
 ["cur","disc","tax"].forEach(function(id){$(id).oninput=calc});
 $("doc-print").onclick=function(){
  var t=calc(),rows="";
  document.querySelectorAll("#items tr").forEach(function(tr){
   var d=tr.querySelector(".d").value,q=tr.querySelector(".q").value,p=parseFloat(tr.querySelector(".p").value)||0;
   if(d||p)rows+="<tr><td>"+esc(d)+"</td><td>"+esc(q)+"</td><td>"+money(p)+"</td><td>"+money((parseFloat(q)||0)*p)+"</td></tr>";});
  var w=window.open("","_blank");
  w.document.write("<!DOCTYPE html><html><head><title>"+(isInv?"Invoice":"Quotation")+"</title><style>body{font-family:Georgia,serif;color:#17211b;max-width:800px;margin:40px auto;padding:0 24px}h1{color:#004D2C}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #ccc;padding:10px;text-align:left}th{background:#004D2C;color:#fff}.tot{text-align:right;font-size:18px}</style></head><body>"+
   "<h1>"+(isInv?"INVOICE":"QUOTATION")+"</h1><p><b>From:</b> "+esc($("from").value)+"<br><b>To:</b> "+esc($("to").value)+"<br><b>"+(isInv?"Invoice":"Quotation")+" no:</b> "+esc($("docno").value)+" &nbsp; <b>Date:</b> "+esc($("docdate").value)+"</p>"+
   "<table><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr>"+rows+"</table>"+
   "<p class='tot'>Subtotal: "+money(t.sub)+"<br>Discount: −"+money(t.disc)+"<br>Tax: "+money(t.tax)+"<br><b>Total: "+money(t.total)+"</b></p>"+
   "<p>"+esc($("notes").value)+"</p><script>window.print()<\/script></body></html>");
  w.document.close();
 };
 $("docdate").value=new Date().toISOString().slice(0,10);
 addRow(isInv?"Service provided":"Design service",1,100);addRow("",1,0);
}

/* ---------- HTML previewer ---------- */
if(tool==="html-preview"){
 var run=function(){$("hp-frame").srcdoc=$("hp-code").value};
 $("hp-run").onclick=run;$("hp-code").oninput=run;
 $("hp-dl").onclick=function(){dl("page.html","data:text/html;charset=utf-8,"+encodeURIComponent($("hp-code").value))};
 run();
}

/* ---------- Extra space remover ---------- */
if(tool==="space-remover"){
 var clean=function(){
  var t=$("sp-in").value;
  if($("sp-multi").checked)t=t.replace(/[ \t]+/g," ");
  if($("sp-lines").checked)t=t.replace(/\n{3,}/g,"\n\n");
  if($("sp-trim").checked)t=t.split("\n").map(function(l){return l.trim()}).join("\n").trim();
  $("sp-out").value=t;
  out("sp-stats","Before: <b>"+$("sp-in").value.length+"</b> characters → After: <b>"+t.length+"</b> characters (removed "+($("sp-in").value.length-t.length)+")");
 };
 $("sp-in").oninput=clean;["sp-multi","sp-lines","sp-trim"].forEach(function(id){$(id).onchange=clean});
 $("sp-copy").onclick=function(){copyText($("sp-out").value,this)};
 clean();
}

/* ---------- CIDR + IP range ---------- */
function ipToInt(ip){var p=ip.trim().split(".");if(p.length!==4)return null;
 var n=0;for(var i=0;i<4;i++){if(!/^\d+$/.test(p[i]))return null;var v=+p[i];if(v>255)return null;n=n*256+v}return n>>>0}
function intToIp(n){return[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join(".")}
if(tool==="cidr"){
 var calcC=function(){
  var raw=$("cidr-in").value.trim(),m=raw.match(/^([\d.]+)\/(\d{1,2})$/);
  if(!m){out("cidr-out","Enter an address like 192.168.1.10/24");return}
  var ip=ipToInt(m[1]),pre=+m[2];
  if(ip===null||pre>32){out("cidr-out","That is not a valid IPv4 CIDR address.");return}
  var mask=pre===0?0:(0xFFFFFFFF<<(32-pre))>>>0,net=(ip&mask)>>>0,bc=(net|(~mask>>>0))>>>0;
  var total=Math.pow(2,32-pre),usable=pre>=31?total:total-2;
  out("cidr-out",
   "Network address: <b>"+intToIp(net)+"/"+pre+"</b><br>"+
   "Broadcast address: <b>"+intToIp(bc)+"</b><br>"+
   "Subnet mask: <b>"+intToIp(mask)+"</b><br>"+
   "Wildcard mask: <b>"+intToIp((~mask)>>>0)+"</b><br>"+
   "First usable host: <b>"+intToIp(pre>=31?net:net+1)+"</b><br>"+
   "Last usable host: <b>"+intToIp(pre>=31?bc:bc-1)+"</b><br>"+
   "Total addresses: <b>"+total.toLocaleString()+"</b> &nbsp; Usable hosts: <b>"+usable.toLocaleString()+"</b><br>"+
   "The /"+pre+" means the first "+pre+" bits identify the network and the last "+(32-pre)+" bits identify hosts inside it.");
 };
 $("cidr-go").onclick=calcC;$("cidr-in").oninput=calcC;calcC();
}
if(tool==="ip-range"){
 var calcR=function(){
  var a=ipToInt($("range-a").value),b=ipToInt($("range-b").value);
  if(a===null||b===null){out("range-out","Enter two valid IPv4 addresses.");return}
  if(b<a){var t=a;a=b;b=t}
  var count=b-a+1;
  /* smallest covering CIDR */
  var pre=32;while(pre>0){var mask=(0xFFFFFFFF<<(32-pre))>>>0;
   if(((a&mask)>>>0)===a&&((a|(~mask>>>0))>>>0)>=b)break;pre--}
  if(pre===0&&a!==0){/* fallthrough */}
  var mask2=pre===0?0:(0xFFFFFFFF<<(32-pre))>>>0,net=(a&mask2)>>>0;
  out("range-out","Range: <b>"+intToIp(a)+" – "+intToIp(b)+"</b><br>"+
   "Total IP addresses: <b>"+count.toLocaleString()+"</b><br>"+
   "Smallest single CIDR covering it: <b>"+intToIp(net)+"/"+pre+"</b> ("+Math.pow(2,32-pre).toLocaleString()+" addresses)<br>"+
   "First address in binary: <b>"+a.toString(2).padStart(32,"0").replace(/(.{8})/g,"$1 ").trim()+"</b>");
 };
 $("range-go").onclick=calcR;$("range-a").oninput=calcR;$("range-b").oninput=calcR;calcR();
}

/* ---------- Network lookups (free no-key APIs) ---------- */
function fetchJson(url){return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function table(rows){return "<table class='kv'>"+rows.filter(function(r){return r[1]!==undefined&&r[1]!==null&&r[1]!==""})
 .map(function(r){return "<tr><th>"+esc(r[0])+"</th><td>"+esc(r[1])+"</td></tr>"}).join("")+"</table>"}
function geoLookup(ip){
 return fetchJson("https://ipwho.is/"+encodeURIComponent(ip||"")).then(function(d){
  if(d&&d.success===false)throw new Error(d.message||"not found");return d});
}
if(tool==="ip-lookup"||tool==="ip-geo"||tool==="isp-lookup"){
 var runL=function(ip){
  out("net-out","Looking up…");
  geoLookup(ip).then(function(d){
   out("net-out",table([
    ["IP address",d.ip],["Type",d.type],["Country",(d.country||"")+(d.country_code?" ("+d.country_code+")":"")],
    ["Region",d.region],["City",d.city],["Postal code",d.postal],
    ["Latitude / Longitude",(d.latitude!=null?d.latitude+", "+d.longitude:"")],
    ["ISP",d.connection&&d.connection.isp],["Organisation",d.connection&&d.connection.org],
    ["ASN",d.connection&&d.connection.asn?("AS"+d.connection.asn):""],
    ["Timezone",d.timezone&&d.timezone.id],["UTC offset",d.timezone&&d.timezone.utc]
   ])+"<p>Location is approximate (city level) and comes from the IP registry, not GPS.</p>");
  }).catch(function(){
   fetchJson("https://ipapi.co/"+encodeURIComponent(ip||"")+"/json/").then(function(d){
    out("net-out",table([["IP address",d.ip],["Country",d.country_name],["Region",d.region],["City",d.city],
     ["ISP / Organisation",d.org],["ASN",d.asn],["Timezone",d.timezone]]));
   }).catch(function(){out("net-out","Lookup failed. Check the IP address and your connection, then try again.")});
  });
 };
 if(tool==="isp-lookup"){runL("")}
 $("net-go").onclick=function(){runL($("net-in").value.trim())};
 $("net-mine").onclick=function(){runL("")};
}
if(tool==="asn-lookup"){
 var runA=function(){
  var v=$("net-in").value.trim().replace(/^as/i,"");
  if(!/^\d+$/.test(v)){out("net-out","Enter an ASN number, e.g. 15169 for Google or 13335 for Cloudflare.");return}
  out("net-out","Looking up AS"+esc(v)+"…");
  fetchJson("https://rdap.org/autnum/"+v).then(function(d){
   var name=d.name||"",events=(d.events||[]).map(function(e){return e.eventAction+": "+String(e.eventDate).slice(0,10)}).join(" · ");
   var ent=(d.entities||[])[0],org="";
   if(ent&&ent.vcardArray&&ent.vcardArray[1]){ent.vcardArray[1].forEach(function(x){if(x[0]==="fn")org=x[3]})}
   out("net-out",table([["ASN","AS"+v],["Name",name],["Organisation",org],["Status",(d.status||[]).join(", ")],
    ["Handle",d.handle],["Registry events",events]])+
    "<p>Data from the public RDAP registry. An ASN identifies one network (an ISP, cloud provider or large company) in global routing.</p>");
  }).catch(function(){out("net-out","No public RDAP record found for AS"+esc(v)+", or the registry is busy. Try again in a moment.")});
 };
 $("net-go").onclick=runA;
}
if(tool==="whois"){
 var runW=function(){
  var v=$("net-in").value.trim().replace(/^https?:\/\//,"").split("/")[0];
  if(!v){out("net-out","Enter a domain or IP, e.g. example.com");return}
  out("net-out","Looking up "+esc(v)+"…");
  var isIp=/^[\d.]+$/.test(v)||v.indexOf(":")>-1;
  fetchJson("https://rdap.org/"+(isIp?"ip/":"domain/")+encodeURIComponent(v)).then(function(d){
   var events=(d.events||[]).map(function(e){return e.eventAction+": "+String(e.eventDate).slice(0,10)}).join(" · ");
   var ns=(d.nameservers||[]).map(function(n){return n.ldhName}).join(", ");
   var reg="";(d.entities||[]).forEach(function(e){if((e.roles||[]).indexOf("registrar")>-1&&e.vcardArray&&e.vcardArray[1])
    e.vcardArray[1].forEach(function(x){if(x[0]==="fn")reg=x[3]})});
   out("net-out",table([["Name",d.ldhName||d.name||v],["Handle",d.handle],["Status",(d.status||[]).join(", ")],
    ["Registrar",reg],["Nameservers",ns],["Key dates",events],
    ["Network range",d.startAddress?d.startAddress+" – "+d.endAddress:""]])+
    "<p>Public RDAP/WHOIS data. Owner personal details are usually privacy-protected and not shown.</p>");
  }).catch(function(){out("net-out","No public record found for "+esc(v)+", or the registry is busy. Check the spelling and try again.")});
 };
 $("net-go").onclick=runW;
}
})();
