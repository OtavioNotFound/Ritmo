export async function importDocument(file){
 if(/\.(txt|md)$/i.test(file.name)){
  if(file.size>160000)throw Error('Arquivo de texto maior que 160 KB.');
  const text=await file.text();if(text.length>40000)throw Error('O documento tem mais de 40 mil caracteres.');return text;
 }
 if(!/\.pdf$/i.test(file.name)||file.size>5*1024*1024)throw Error('Use PDF de até 5 MB ou texto de até 160 KB.');
 const {getDocument,GlobalWorkerOptions}=await import('pdfjs-dist');
 const {default:workerUrl}=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
 GlobalWorkerOptions.workerSrc=workerUrl;
 const task=getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,enableXfa:false,disableFontFace:true,stopAtErrors:true});
 try{const pdf=await task.promise;if(pdf.numPages>50)throw Error('PDF com mais de 50 páginas. Divida em documentos menores.');
  const pages=[];let count=0;
  for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i),content=await page.getTextContent();const text=content.items.map(x=>typeof x.str==='string'?x.str+(x.hasEOL?'\n':' '):'').join('').trim();if(text){pages.push('Página '+i+'\n'+text);count+=text.length}if(count>39000)throw Error('O PDF excede o limite de texto. Divida o documento.');}
  if(!pages.length)throw Error('Nenhum texto encontrado. PDFs escaneados precisam de OCR antes de importar.');
  const result=pages.join('\n\n');if(result.length>40000)throw Error('O PDF excede o limite de texto.');return result;
 }finally{await task.destroy()}
}
