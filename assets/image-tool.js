/* ContaCerta: comprimir/redimensionar/converter imagem via canvas, 100% no navegador. */
(function(){
  "use strict";
  var input=document.getElementById("img-file"),info=document.getElementById("img-info"),
      preview=document.getElementById("img-preview"),status=document.getElementById("img-status"),
      widthEl=document.getElementById("img-width"),qualityEl=document.getElementById("img-quality"),
      formatEl=document.getElementById("img-format");
  if(!input) return;
  var bitmap=null,fileName="imagem";
  function fmt(n){return n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(2)+" MB";}
  input.addEventListener("change",function(){
    var f=input.files&&input.files[0];
    if(!f)return;
    fileName=f.name.replace(/\.[^.]+$/,"")||"imagem";
    var url=URL.createObjectURL(f);
    var img=new Image();
    img.onload=function(){
      bitmap=img;
      preview.src=url;preview.style.display="block";
      info.textContent=f.name+" — "+img.naturalWidth+"×"+img.naturalHeight+" px, "+fmt(f.size)+".";
      if(img.naturalWidth<Number(widthEl.value))widthEl.value=img.naturalWidth;
      status.textContent="Imagem pronta. Ajuste largura, qualidade e formato, depois baixe.";
    };
    img.onerror=function(){status.textContent="Não foi possível abrir essa imagem. Use JPG, PNG ou WebP.";};
    img.src=url;
  });
  document.getElementById("img-run").addEventListener("click",function(){
    if(!bitmap){status.textContent="Escolha uma imagem primeiro.";return;}
    var maxW=Math.min(8000,Math.max(16,Number(widthEl.value)||1600));
    var q=Math.min(100,Math.max(1,Number(qualityEl.value)||80))/100;
    var scale=Math.min(1,maxW/bitmap.naturalWidth);
    var w=Math.max(1,Math.round(bitmap.naturalWidth*scale));
    var h=Math.max(1,Math.round(bitmap.naturalHeight*scale));
    var canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    var ctx=canvas.getContext("2d");
    if(formatEl.value==="image/jpeg"){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,w,h);}
    ctx.drawImage(bitmap,0,0,w,h);
    canvas.toBlob(function(blob){
      if(!blob){status.textContent="Seu navegador não conseguiu gerar esse formato. Tente JPG.";return;}
      var ext=formatEl.value==="image/png"?"png":formatEl.value==="image/webp"?"webp":"jpg";
      var a=document.createElement("a");
      a.href=URL.createObjectURL(blob);a.download=fileName+"-contacerta."+ext;
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
      status.textContent="Pronto! Nova imagem "+w+"×"+h+" px, "+fmt(blob.size)+". Download iniciado.";
    },formatEl.value,q);
  });
})();
