import {useEffect,useState} from 'react';
import {reviewStep,feedbackLabels} from '../services/clarity';
import './Improvements.css';

export function ClarityReview({step}){
 const suggestions=reviewStep(step);
 return <details className="rit-clarity"><summary>Revisão de clareza {suggestions.length>0?'· '+suggestions.length+' pontos para revisar':''}</summary>
 <p>Sugestões automáticas baseadas em regras. Não substituem a revisão humana.</p>
 {suggestions.length?<ul>{suggestions.map(s=><li key={s}>{s}</li>)}</ul>:<p>Nenhum ponto identificado pelas regras atuais. Confira a instrução com sua equipe.</p>}
 </details>
}

export function StepFeedback({api,taskId,version,stepIndex}){
 const [choice,setChoice]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[sent,setSent]=useState(false);
 async function submit(e){e.preventDefault();if(!choice||busy||sent)return;setBusy(true);setError('');try{const result=await api.stepFeedback(taskId,{version,stepIndex,category:choice});setSent(true);setMessage(result.recorded?'Obrigado! Sua avaliação foi registrada.':'Você já avaliou esta etapa nesta versão.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <details className="rit-step-feedback"><summary>Avaliar esta etapa (opcional)</summary>
 <p>Ajude a melhorar as instruções. A equipe vê apenas sinais coletivos quando pelo menos três pessoas escolhem a mesma opção. Sua identidade não aparece no painel; o servidor registra uma resposta por pessoa.</p>
 {sent?<p role="status">{message}</p>:<form onSubmit={submit}><fieldset disabled={busy}><legend>Como foi entender esta etapa?</legend>{Object.entries(feedbackLabels).map(([id,label])=><label key={id}><input type="radio" name="step-feedback" checked={choice===id} onChange={()=>setChoice(id)}/>{label}</label>)}</fieldset><button type="submit" className="rt-secondary" disabled={!choice||busy}>{busy?'Enviando…':'Enviar avaliação'}</button></form>}
 {error&&<p role="alert">{error}</p>}</details>
}

export function Improvements({api,onReview}){
 const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;api.improvementSignals().then(d=>{if(active)setData(d)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 return <section className="wk-stack rit-improvements"><div className="wk-title"><div><h2>Melhoria contínua</h2><p>Descubra quais instruções precisam de revisão a partir da percepção coletiva.</p></div></div>
 <div className="wk-card"><h3>Como funciona</h3><p>As avaliações são voluntárias. Um sinal só aparece quando pelo menos três pessoas escolhem a mesma opção na mesma etapa e versão. Nomes e quantidades exatas não são exibidos. Revise o procedimento com a equipe, não avalie o funcionário.</p></div>
 {loading&&<p role="status">Carregando sinais…</p>}{error&&<p role="alert">{error}</p>}
 {data&&(!data.signals.length?<div className="wk-empty">Ainda não há sinais coletivos suficientes nas versões publicadas. Isso não significa que todas as instruções estão claras.</div>:data.signals.map(s=><article className="wk-card" key={s.procedureId+'-'+s.version+'-'+s.stepIndex+'-'+s.category}><small>{s.name} · Versão {s.version} · Etapa {s.stepIndex+1}</small><h3>{s.title}</h3><span className="rit-signal">{feedbackLabels[s.category]}</span><p>{s.category==='clear'?'Mantenha o que funciona.':'Revise o conteúdo no editor, incluindo exemplos ou explicações complementares quando necessário.'}</p>{onReview&&<button className="wk-soft" onClick={()=>onReview(s.procedureId)}>Revisar procedimento</button>}</article>))}
 </section>
}

export function ProcedureHistory({api,procedureId}){
 const [open,setOpen]=useState(false),[items,setItems]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState('');
 async function toggle(){if(open){setOpen(false);return}setOpen(true);setLoading(true);setError('');try{setItems(await api.procedureRevisions(procedureId))}catch(e){setError(e.message)}finally{setLoading(false)}}
 return <section className="ra-panel rit-history"><h3>Histórico de instruções</h3><p>Consulte as versões anteriores registradas. Mudanças de título do procedimento ou setor não criam uma versão de instruções.</p><button className="ra-secondary" aria-expanded={open} onClick={toggle}>{open?'Ocultar histórico':'Abrir histórico'}</button>
 {open&&<div>{loading&&<p role="status">Carregando histórico…</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&items.map(r=><details key={r.version}><summary>Versão {r.version}{r.capturedAt?' · registrada em '+new Date(r.capturedAt).toLocaleDateString('pt-BR'):''}</summary><ol>{r.steps.map((s,i)=><li key={i}><strong>{s.title}</strong>{s.detail&&<p>{s.detail}</p>}{s.checklist?.length>0&&<ul>{s.checklist.map((item,i)=><li key={i}>{item}</li>)}</ul>}{s.plain&&<p>Explicação: {s.plain}</p>}{s.altText&&<p>Descrição: {s.altText}</p>}{s.transcript&&<p>Transcrição: {s.transcript}</p>}{s.media&&<p>Mídia: {s.media}</p>}</li>)}</ol></details>)}</div>}
 </section>
}
