/* ContaCerta: juntar/comprimir PDF 100% no navegador (pdf-lib via cdnjs). */
(function(){
  "use strict";
  var input=document.getElementById("pdf-files"),list=document.getElementById("pdf-list"),
      status=document.getElementById("pdf-status");
  if(!input) return;
  function fmt(n){return n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(2)+" MB";}
  function files(){return Array.prototype.slice.call(input.files||[]);}
  input.addEventListener("change",function(){
    list.innerHTML="";
    files().forEach(function(f){
      var li=document.createElement("li");
      li.textContent=f.name+" ("+fmt(f.size)+")";
      list.appendChild(li);
    });
    status.textContent=files().length?files().length+" arquivo(s) selecionado(s).":"";
  });
  function download(bytes,name){
    var blob=new Blob([bytes],{type:"application/pdf"});
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download=name;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
  }
  function ready(){
    if(typeof PDFLib==="undefined"){status.textContent="A biblioteca de PDF ainda está carregando. Aguarde alguns segundos e tente de novo.";return false;}
    if(!files().length){status.textContent="Escolha pelo menos um arquivo PDF primeiro.";return false;}
    return true;
  }
  document.getElementById("pdf-merge").addEventListener("click",function(){
    if(!ready())return;
    if(files().length<2){status.textContent="Para juntar, escolha dois ou mais PDFs. Para um só arquivo, use Comprimir.";return;}
    status.textContent="Juntando os PDFs…";
    (async function(){
      try{
        var out=await PDFLib.PDFDocument.create();
        for(var i=0;i<files().length;i++){
          var src=await PDFLib.PDFDocument.load(await files()[i].arrayBuffer());
          var pages=await out.copyPages(src,src.getPageIndices());
          pages.forEach(function(p){out.addPage(p);});
        }
        var bytes=await out.save({useObjectStreams:true});
        download(bytes,"contacerta-pdf-juntado.pdf");
        status.textContent="Pronto! PDF juntado com "+out.getPageCount()+" páginas ("+fmt(bytes.length)+") baixado.";
      }catch(e){status.textContent="Não foi possível juntar: verifique se todos os arquivos são PDFs válidos e sem senha.";}
    })();
  });
  document.getElementById("pdf-compress").addEventListener("click",function(){
    if(!ready())return;
    var f=files()[0];
    status.textContent="Comprimindo o PDF…";
    (async function(){
      try{
        var doc=await PDFLib.PDFDocument.load(await f.arrayBuffer());
        doc.setTitle("");doc.setAuthor("");doc.setSubject("");doc.setKeywords([]);doc.setProducer("ContaCerta Brasil");doc.setCreator("ContaCerta Brasil");
        var bytes=await doc.save({useObjectStreams:true});
        download(bytes,"contacerta-pdf-comprimido.pdf");
        var pct=f.size?Math.max(0,Math.round((1-bytes.length/f.size)*100)):0;
        status.textContent="Pronto! De "+fmt(f.size)+" para "+fmt(bytes.length)+" ("+pct+"% menor). Download iniciado.";
      }catch(e){status.textContent="Não foi possível comprimir: verifique se o arquivo é um PDF válido e sem senha.";}
    })();
  });
})();
