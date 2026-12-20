import {useEffect,useState} from 'react';
export function ScreenCapture({onAttach}){
 const [capture,setCapture]=useState(null),[preview,setPreview]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview]);
 if(!navigator.mediaDevices?.getDisplayMedia)return null;
 async function take(){setBusy(true);setError('');let stream;
  try{
   stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
   const video=document.createElement('video');video.muted=true;video.srcObject=stream;
   await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('A captura não ficou disponível.')),8000);video.onloadeddata=()=>{clearTimeout(timer);resolve()};video.onerror=()=>{clearTimeout(timer);reject(Error('Falha ao capturar tela.'))};video.play().catch(e=>{clearTimeout(timer);reject(e)})});
   const canvas=document.createElement('canvas'),scale=Math.min(1,1600/video.videoWidth);canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Falha ao criar imagem.');
   setCapture(blob);setPreview(URL.createObjectURL(blob));
  }catch(e){setError(e.name==='NotAllowedError'?'Captura cancelada ou não permitida.':e.message)}finally{stream?.getTracks().forEach(t=>t.stop());setBusy(false)}
 }
 return <div className="rit-capture"><button type="button" className="ra-secondary" disabled={busy} onClick={take}>Capturar tela</button><small>Escolha uma janela sem dados pessoais ou senhas. Revise a imagem antes de anexar.</small>
 {preview&&<><img src={preview} alt="Prévia da captura de tela selecionada"/><button type="button" className="ra-secondary" disabled={busy} onClick={async()=>{setBusy(true);try{await onAttach(new File([capture],'captura-ritmo.png',{type:'image/png'}));setPreview('');setCapture(null)}catch(e){setError(e.message)}finally{setBusy(false)}}}>Anexar imagem revisada</button><button type="button" className="ra-secondary" onClick={()=>{setPreview('');setCapture(null)}}>Descartar captura</button></>}{error&&<p role="alert">{error}</p>}</div>
}
