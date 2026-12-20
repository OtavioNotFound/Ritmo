import {useEffect,useState} from 'react';
import {BILLING,seatQuote} from '../../shared/billing.js';
import './Billing.css';
const currency=cents=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
export function Billing({api,employeeCount=0}){
 const [data,setData]=useState(null),[error,setError]=useState(''),[quote,setQuote]=useState(null),[seats,setSeats]=useState(''),[busy,setBusy]=useState(false);
 const occupied=data?.occupied??employeeCount+1;
 const pricing=data?.pricing??BILLING;
 const minimum=Math.max(pricing.minSeats,occupied);
 const value=Number(seats);
 const valid=seats!==''&&Number.isSafeInteger(value)&&value>=minimum&&value<=pricing.maxSeats;
 const estimate=valid?value*pricing.unitPriceCents:0;
 useEffect(()=>{
  let alive=true;
  if(api){api.getSubscription().then(d=>{if(alive){setData(d);setSeats(String(Math.max(d.occupied,d.seatLimit??pricing.trialSeats)))}}).catch(e=>{if(alive)setError(e.message)})}
  else setSeats(String(Math.max(occupied,pricing.trialSeats)));
  return()=>{alive=false};
 },[]);
 function change(v){setSeats(String(v));setQuote(null);setError('')}
 async function review(){
  setBusy(true);setQuote(null);setError('');
  try{setQuote(api?await api.quoteSubscription(value):seatQuote(value,occupied))}catch(e){setError(e.message)}finally{setBusy(false)}
 }
 const ready=!api||data;
 return <section className="rb"><div className="ra-heading"><div><h1>Plano e assinatura</h1><p>Uma assinatura para sua empresa. Escolha quantas contas sua equipe precisa.</p></div><span className="rb-pilot-tag">Simulação</span></div>
 {api&&!data&&!error&&<p role="status">Carregando assinatura…</p>}
 {error&&<p className="ra-notice" role="alert">{error}</p>}
 {ready&&<><div className="rb-current ra-panel"><div><span className="ra-eyebrow">SEU ACESSO ATUAL</span><h2>{data?.mode==='trial'?'Acesso inicial':'Beta de demonstração'}</h2><p>Pagamento desativado. Nenhum valor será cobrado.</p></div><div className="rb-current-price"><strong>{occupied}</strong><span>contas em uso</span></div><div className="rb-usage"><div><strong>Contas ativas</strong><span>{data?.usage?.managers??1} gestores · {data?.usage?.employees??employeeCount} colaboradores</span></div>{data?.seatLimit!=null&&<><progress value={occupied} max={data.seatLimit} aria-label="Contas ocupadas"/><small>{Math.max(0,data.seatLimit-occupied)} contas disponíveis de {data.seatLimit}</small></>}</div></div>
 <div className="rb-heading"><div><h2>Monte sua assinatura</h2><p>Gestores e colaboradores têm uma conta individual. Todos têm acesso aos dois pilares.</p></div></div>
 <div className="rb-seat-grid"><article className="rb-plan ra-panel"><h3>Quantidade de contas</h3><p>Inclua cada pessoa que vai utilizar o Ritmo.</p><label htmlFor="rb-seats">Contas na assinatura</label><div className="rb-stepper"><button type="button" className="ra-secondary" aria-label="Diminuir quantidade" disabled={!valid||value<=minimum||busy} onClick={()=>change(value-1)}>−</button><input id="rb-seats" type="number" inputMode="numeric" min={minimum} max={pricing.maxSeats} step="1" value={seats} disabled={busy} onChange={e=>change(e.target.value)} aria-describedby="rb-limits"/><button type="button" className="ra-secondary" aria-label="Aumentar quantidade" disabled={!valid||value>=pricing.maxSeats||busy} onClick={()=>change(value+1)}>+</button></div><small id="rb-limits">Mínimo: {minimum} · Máximo: {pricing.maxSeats}</small><div className="rb-quick">{[10,25,50,100].filter(n=>n>=minimum&&n<=pricing.maxSeats).map(n=><button key={n} className="ra-secondary" type="button" disabled={busy} aria-pressed={value===n} onClick={()=>change(n)}>{n} contas</button>)}</div><div className="rb-divider"/><ul><li>✓ Ritmo Operações e Ritmo Acesso</li><li>✓ Equipes, procedimentos e treinamentos</li><li>✓ Central de dúvidas e busca inteligente</li><li>✓ Recursos de acessibilidade para todos</li></ul></article>
 <article className="rb-plan ra-panel recommended"><h3>Resumo mensal</h3><p>Preço por conta: {currency(pricing.unitPriceCents)}/mês</p><div className="rb-price" aria-live="polite"><strong>{valid?currency(estimate):'—'}</strong><span>/mês</span></div><div className="rb-divider"/><p>{valid?value+' contas individuais':'Informe uma quantidade válida.'}</p><small>Valor experimental, sujeito a validação comercial. IA generativa e pagamento ainda não estão incluídos nesta simulação.</small><button className="ra-primary" disabled={!valid||busy} onClick={review}>{busy?'Calculando…':'Conferir simulação'}</button>{quote&&<p role="status" className="rb-confirm">Simulação conferida: {quote.seats} contas por {currency(quote.totalCents)}/mês. Não altera seu acesso e não gera cobrança.</p>}</article></div>
 <aside className="rb-note"><div><strong>Sem cobranças no beta</strong><p>A quantidade escolhida é apenas uma estimativa comercial. Nenhum dado bancário é solicitado.</p></div></aside>
 </>}</section>
}
