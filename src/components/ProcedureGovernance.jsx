import {useEffect,useState} from 'react';
import QRCode from 'qrcode';
import './ProcedureGovernance.css';
export function ProcedureGovernance({api,procedure}){
 const [data,setData]=useState(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[days,setDays]=useState(90),[qr,setQr]=useState('');
 const url=new URL('/',window.location.origin);url.searchParams.set('procedimento',procedure.id);
 async function load(){try{setData(await api.procedureGovernance(procedure.id));setError('')}catch(e){setError(e.message)}}
 useEffect(()=>{load();if(procedure.status==='Publicado')QRCode.toDataURL(url.href,{width:260,margin:4,errorCorrectionLevel:'M'}).then(setQr).catch(()=>setError('Não foi possível gerar o QR Code.'));},[procedure.id,procedure.version,procedure.status]);
 async function review(){setBusy(true);setNotice('');try{await api.reviewProcedure(procedure.id,{version:procedure.version,days});await load();setNotice('Revisão registrada para a versão salva.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <section className="ra-panel rit-governance"><h3>Revisão e distribuição</h3><p>Este painel considera somente a versão salva ({procedure.version}). Salve as alterações antes de revisar.</p>
 {data?<><p>{data.review?<>Revisado por {data.review.reviewer} · próxima revisão: {String(data.review.due_on).slice(0,10)}{data.review.overdue?' · Vencida':''}</>:'Ainda sem revisão registrada.'}</p><label>Revisar novamente em (dias)<input type="number" min={7} max={365} value={days} onChange={e=>setDays(Number(e.target.value))}/></label><button className="ra-secondary" disabled={busy||!Number.isInteger(days)||days<7||days>365} onClick={review}>Registrar revisão da versão salva</button>
 <details><summary>Ciências registradas ({data.receipts.length})</summary><p>Confirmações identificadas da versão atual, não avaliações individuais.</p>{data.receipts.length?<ul>{data.receipts.map((r,i)=><li key={i}>{r.name} · {new Date(r.acknowledged_at).toLocaleDateString('pt-BR')}</li>)}</ul>:<p>Nenhuma confirmação registrada.</p>}</details></>:<p role="status">Carregando revisão…</p>}
 {procedure.status==='Publicado'&&<div className="rit-qr"><h4>QR Code do procedimento</h4><p>Abre o procedimento após login, somente se atribuído ao colaborador. Não concede acesso.</p>{qr&&<><img src={qr} alt="QR Code para abrir este procedimento"/><a href={qr} download="ritmo-procedimento.png">Baixar QR Code</a></>}<label>Link individual<input readOnly value={url.href} onFocus={e=>e.target.select()}/></label></div>}
 {notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}</section>
}

export function ReviewQueue({api,onReview}){
 const [items,setItems]=useState(null),[error,setError]=useState('');
 useEffect(()=>{api.reviewQueue().then(setItems).catch(e=>setError(e.message))},[]);
 const labels={overdue:'Revisão vencida',soon:'Vence em até 14 dias',pending:'Aguardando revisão',current:'Revisão em dia'};
 return <section className="wk-stack"><h2>Agenda de revisões</h2><p>Controle os procedimentos que precisam de revisão. O prazo é informativo para versões já publicadas.</p>{error&&<p role="alert">{error}</p>}{!items&&!error&&<p role="status">Carregando agenda…</p>}{items?.length===0&&<div className="wk-empty">Nenhum procedimento com revisão configurada.</div>}{items?.map(p=><article className="wk-card" key={p.id}><h3>{p.name}</h3><p>Versão {p.version} · {p.status} · {labels[p.review_status]}</p>{p.due_on&&<p>Prazo: {String(p.due_on).slice(0,10)}</p>}<button className="wk-soft" onClick={()=>onReview(p.id)}>Abrir procedimento</button></article>)}</section>
}
