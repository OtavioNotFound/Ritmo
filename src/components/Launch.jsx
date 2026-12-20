import {useEffect,useState} from 'react';
import {Brand} from './Brand';
import {RitmoIcon as Icon,EntryArt} from './Expressive';
import './Launch.css';

export function LaunchLanding({onEnter,pilot}){
 return <div className="rl"><a href="#rl-main" className="rit-skip">Pular para o conteúdo</a><header className="rl-header"><Brand className="rl-brand"/><nav aria-label="Navegação principal"><a href="#pilares">Produto</a><a href="/conheca/">Conheça os recursos</a><button className="rl-outline" onClick={onEnter}>Entrar</button></nav></header>
 <main id="rl-main" tabIndex={-1}><section className="rl-hero"><div className="rl-copy"><span className="rl-kicker">{pilot?'Apresentação do beta':'Beta empresarial'}</span><h1>Deixe o trabalho mais fácil de entender.</h1><p>Organize procedimentos, treine equipes e transforme dúvidas em melhorias, com acessibilidade para todas as pessoas.</p><button className="rl-primary" onClick={onEnter}>Conhecer o Ritmo <Icon n="arrow"/></button><small>{pilot?'Ambiente demonstrativo com dados fictícios.':'Acesse sua equipe ou solicite seu cadastro.'}</small></div><div className="rl-hero-art"><EntryArt/></div></section>
 <section className="rl-section" id="pilares"><div className="rl-heading"><h2>Dois pilares. Uma equipe.</h2><p>O mesmo conhecimento, disponível para quem precisa.</p></div><div className="rl-grid"><article><Icon n="layers" size={36}/><h3>Ritmo Operações</h3><p>Procedimentos versionados, equipes, trilhas de treinamento, checklists e revisão contínua.</p></article><article><Icon n="person" size={36}/><h3>Ritmo Acesso</h3><p>Instruções claras, leitura em voz alta, ajustes de acessibilidade e apoio humano quando necessário.</p></article></div></section>
 <section className="rl-section rl-final"><h2>Conhecimento que melhora com a sua equipe.</h2><p>Encontre dúvidas recorrentes, avalie a clareza de cada etapa e revise os pontos que precisam de atenção.</p><button className="rl-primary" onClick={onEnter}>Entrar no Ritmo <Icon n="arrow"/></button></section></main>
 <footer className="rl-footer"><Brand className="rl-brand"/><div><a href="/privacidade.html">Privacidade do piloto</a><a href="/termos.html">Termos do piloto</a></div><small>Ritmo · Beta</small></footer></div>
}

export function AccountAccess({api,mode,action,onBack,onComplete}){
 const [name,setName]=useState(''),[company,setCompany]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('');
 const finish=mode==='complete';
 const title=finish?({registration:'Confirme seu cadastro',reset:'Crie uma nova senha',invite:'Aceite o convite'}[action?.purpose]||'Concluir acesso'):mode==='reset'?'Recupere sua senha':'Crie sua empresa no Ritmo';
 async function submit(e){e.preventDefault();setBusy(true);setError('');setNotice('');try{
  if(finish){if(password!==confirm)throw Error('As senhas não coincidem.');await api.completeAuthAction({purpose:action.purpose,token:action.token,password});onComplete();return}
  const r=mode==='reset'?await api.startReset(email):await api.startRegistration({name,company,email});setNotice(r.message);
 }catch(e){setError(e.message)}finally{setBusy(false)}}
 return <section className="rx-section"><button className="rx-back" onClick={onBack}>Voltar ao login</button><h1>{title}</h1>{notice?<p role="status">{notice}</p>:<form className="rx-form" onSubmit={submit}>
 {mode==='register'&&<><label>Empresa<input required maxLength={160} value={company} onChange={e=>setCompany(e.target.value)}/></label><label>Seu nome<input required maxLength={160} value={name} onChange={e=>setName(e.target.value)}/></label></>}
 {!finish&&<label>E-mail<input required type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>}
 {finish&&<><label>Senha (12 a 128 caracteres)<input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirme a senha<input required type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></>}
 <button className="rx-primary" disabled={busy}>{busy?'Processando…':finish?'Concluir acesso':'Enviar link por e-mail'}</button></form>}{error&&<p className="rx-error" role="alert">{error}</p>}</section>
}

export function ManagerAccess({api,enabled}){
 const [confirmRevoke,setConfirmRevoke]=useState(null);
 const [items,setItems]=useState([]),[email,setEmail]=useState(''),[name,setName]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{api.listManagers().then(setItems).catch(e=>setError(e.message))},[]);
 return <section className="wk-stack"><h1>Administradores e operadores</h1><p>Administradores gerenciam contas e convites. Operadores cuidam dos procedimentos, treinamentos, equipes e dúvidas, mas não alteram acessos ou planos.</p>
 <div className="wk-card"><h2>Convidar operador</h2>{enabled?<form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');try{const r=await api.inviteManager({name,email});setNotice(r.message);setName('');setEmail('')}catch(e){setError(e.message)}finally{setBusy(false)}}}><label>Nome<input required maxLength={160} value={name} onChange={e=>setName(e.target.value)}/></label><label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button className="wk-primary" disabled={busy}>Enviar convite</button></form>:<p>Convites por e-mail serão habilitados no ambiente isolado após configurar o remetente.</p>}{notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}</div>
 {items.map(m=><article className="wk-card" key={m.id}><h3>{m.name}</h3><p>{m.email} · {m.access_level==='operator'?'Operador':'Administrador'}{m.disabled_at?' · Acesso revogado':''}</p>{enabled&&m.access_level==='operator'&&!m.disabled_at&&(confirmRevoke===m.id?<><p>Revogar acesso e encerrar sessões deste operador?</p><div className="rp-actions"><button className="wk-primary" disabled={busy} onClick={async()=>{setBusy(true);try{await api.revokeManager(m.id);setItems(await api.listManagers());setNotice('Acesso revogado.');setConfirmRevoke(null)}catch(e){setError(e.message)}finally{setBusy(false)}}}>Confirmar revogação</button><button className="wk-soft" onClick={()=>setConfirmRevoke(null)}>Cancelar</button></div></>:<button className="wk-soft" onClick={()=>setConfirmRevoke(m.id)}>Revogar acesso</button>)}</article>)}</section>
}

export function LaunchChecklist({employees,procedures,onPage,owner}){
 if(employees.length&&procedures.some(p=>p.status==='Publicado'&&p.assigned?.length))return null;
 const steps=[{done:employees.length>0,label:'Cadastre seu primeiro colaborador',page:'team'},{done:procedures.some(p=>p.status==='Publicado'),label:'Crie e publique um procedimento',page:'procedures'},{done:procedures.some(p=>p.status==='Publicado'&&p.assigned?.length),label:'Atribua o procedimento à equipe',page:'procedures'}];
 return <section className="ra-panel rl-checklist"><h2>Comece por aqui</h2><p>Prepare sua empresa para a primeira tarefa no Ritmo.</p>{steps.map(s=><button className="ra-secondary" key={s.label} onClick={()=>onPage(s.page)} disabled={s.done||(!owner&&s.page==='team')}><Icon n={s.done?'check':'arrow'} size={20}/>{s.label}{s.done?' · concluído':''}</button>)}</section>
}
