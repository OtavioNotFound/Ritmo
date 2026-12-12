const DB='ritmo-demo-media-v1', STORE='files';
const urls=new Map();
function connect(){
  return new Promise((resolve,reject)=>{
    if(!('indexedDB' in globalThis)){reject(new Error('Armazenamento de arquivos indisponível.'));return;}
    const request=indexedDB.open(DB,1);
    request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE)};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error('Não foi possível abrir o armazenamento local.'));
  });
}
async function withStore(mode,callback){
  const db=await connect();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode);const request=callback(tx.objectStore(STORE));
    tx.oncomplete=()=>{db.close();resolve(request?.result)};
    tx.onerror=()=>{db.close();reject(tx.error||new Error('Não foi possível salvar o arquivo.'))};
    tx.onabort=()=>{db.close();reject(tx.error||new Error('Operação interrompida.'))};
  });
}
function objectUrl(id,file){if(urls.has(id))return urls.get(id);const url=URL.createObjectURL(file);urls.set(id,url);return url;}
export async function addDemoMedia(file) {
  if(!file||!(/^(image|audio)\//.test(file.type)))throw new Error('Selecione uma foto ou arquivo de áudio.');
  if(file.size>8*1024*1024)throw new Error('Escolha um arquivo de até 8 MB.');
  const mediaId=crypto.randomUUID();
  await withStore('readwrite',store=>store.put(file,mediaId));
  return {mediaId,media:file.name,mediaType:file.type,mediaUrl:objectUrl(mediaId,file)};
}
export async function restoreDemoMedia(procedures) {
  return Promise.all(procedures.map(async p=>({...p, steps:await Promise.all(p.steps.map(async s=>{
    if(!s.mediaId)return s;
    try{const file=await withStore('readonly',store=>store.get(s.mediaId));return file?{...s,mediaUrl:objectUrl(s.mediaId,file)}:{...s,mediaUrl:undefined,mediaId:undefined,mediaType:undefined,media:''};}
    catch{return {...s,mediaUrl:undefined,mediaId:undefined,mediaType:undefined,media:''};}
  }))})));
}
export async function clearDemoMedia(){
  for(const url of urls.values())URL.revokeObjectURL(url);
  urls.clear();
  try{await withStore('readwrite',store=>store.clear());return true;}catch{return false}
}
