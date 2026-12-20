import {LaunchLanding,AccountAccess} from './Launch';
import { Brand as RitmoBrand } from "./Brand";
import {useEffect,useState,useRef} from 'react';
import {createApiClient} from '../services/api.js';
import {Admin} from './Admin';
import {EmployeeView} from './Employee';
import {RitmoIcon as Icon,EntryArt} from './Expressive';
import './Entry.css';

export function ConnectedApp(){
 const [role,setRole]=useState(null),[session,setSession]=useState(null),[approach,setApproach]=useState(false);
 const [online,setOnline]=useState(navigator.onLine!==false);
 useEffect(()=>{const sync=()=>setOnline(navigator.onLine!==false);window.addEventListener('online',sync);window.addEventListener('offline',sync);return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync)}},[]);
 const [signup,setSignup]=useState(false),[companyName,setCompanyName]=useState(''),[managerName,setManagerName]=useState('');
 const [publicBeta,setPublicBeta]=useState(import.meta.env.VITE_PUBLIC_BETA==='1');
 const betaWorkspace=useRef(null);
 const [signupEnabled,setSignupEnabled]=useState(false),[verifiedSignup,setVerifiedSignup]=useState(false);
 const [landing,setLanding]=useState(new URLSearchParams(window.location.search).get('inicio')==='1');
 const [authAction,setAuthAction]=useState(()=>{const p=new URLSearchParams(window.location.hash.slice(1));const purpose=p.get('auth'),token=p.get('token');return ['registration','reset','invite'].includes(purpose)&&token?{purpose,token}:null;});
 const [accountMode,setAccountMode]=useState(null);
 useEffect(()=>{if(authAction)window.history.replaceState(null,'',window.location.pathname+window.location.search)},[]);
 const initialProcedure=new URLSearchParams(window.location.search).get('procedimento');
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[code,setCode]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0);
 const [demo,setDemo]=useState(false),[fileLimitMB,setFileLimitMB]=useState(8),[prefs,setPrefs]=useState({dark:false,large:false,calm:false});
 const [procedures,setProcedures]=useState([]),[employees,setEmployees]=useState([]),[requests,setRequests]=useState([]),[progress,setProgress]=useState({});
 const urls=useRef(new Map()),sessionRef=useRef(null);
 const api=()=>createApiClient({token:sessionRef.current?.token});
 useEffect(()=>{fetch(import.meta.env.VITE_API_URL.replace(/\/$/,'')+'/health').then(r=>r.ok?r.json():Promise.reject()).then(r=>{setDemo(r.demo);setPublicBeta(!!r.publicBeta);setSignupEnabled(!!r.signupEnabled);setVerifiedSignup(!!r.verifiedSignup);if((r.environment==='production'||r.environment==='public-beta')&&!initialProcedure&&!authAction&&!new URLSearchParams(window.location.search).has('entrar'))setLanding(true);setFileLimitMB(r.fileLimitMB||8)}).catch(()=>setError('Não foi possível acessar o servidor. Confira a conexão.'))},[]);
 async function hydrate(client,p){
  return {...p,steps:await Promise.all(p.steps.map(async s=>{
   if(!s.mediaId)return s;
   try{let url=urls.current.get(s.mediaId);if(!url){url=URL.createObjectURL(await client.getMedia(s.mediaId));urls.current.set(s.mediaId,url)}return {...s,mediaUrl:url}}catch{return s}
  }))};
 }
 async function refresh(client,kind){
  if(kind==='manager'){const [ps,es,rs]=await Promise.all([client.listProcedures(),client.listEmployees(),client.listHelpRequests()]);setProcedures(await Promise.all(ps.map(p=>hydrate(client,p))));setEmployees(es);setRequests(rs)}
  else{const [ps,rs]=await Promise.all([client.listMyTasks(),client.listHelpRequests()]);setProcedures(await Promise.all(ps.map(p=>hydrate(client,p))));setProgress(Object.fromEntries(ps.map(p=>[p.id,p.completedSteps])));setRequests(rs)}
 }
 async function login(e){
  e.preventDefault();if(busy)return;setBusy(true);setError('');
  try{const c=createApiClient();const s=publicBeta?await c.signInBeta({kind:role,workspaceToken:betaWorkspace.current||undefined}):role==='manager'?await c.signInCompany({email,password}):await c.signInEmployee({code});if(publicBeta)betaWorkspace.current=s.workspaceToken;sessionRef.current=s;const client=createApiClient({token:s.token});const me=await client.me();await refresh(client,s.kind);setPrefs(s.preferences);setSession({...s,company:me.company});setApproach(true);setPassword('');setCode('');setEmail('')}
  catch(e){sessionRef.current=null;setError(e.message||'Não foi possível entrar.')}finally{setBusy(false)}
 }
 async function register(e){e.preventDefault();if(busy)return;setBusy(true);setError('');try{await createApiClient().registerCompany({company:companyName,name:managerName,email,password});setSignup(false);setPassword('');setNotice('Conta piloto criada. Entre com sua senha.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function exit(){const c=api();sessionRef.current=null;setSession(null);setApproach(false);setRole(null);setProcedures([]);setEmployees([]);setRequests([]);setProgress({});setNotice('');for(const u of urls.current.values())URL.revokeObjectURL(u);urls.current.clear();try{await c.signOut()}catch{}}
 useEffect(()=>{if(!session)return;let live=true;const interval=setInterval(()=>{api().listHelpRequests().then(rs=>{if(live)setRequests(rs)}).catch(e=>{if(live)setNotice(e.message)})},publicBeta?30000:8000);return()=>{live=false;clearInterval(interval)}},[session]);
 async function preference(key,value){const v=typeof value==='function'?value(prefs[key]):value;try{setPrefs(await api().setPreferences({[key]:v}))}catch(e){setNotice(e.message)}}
 const updateProc=async p=>{const h=await hydrate(api(),p);setProcedures(xs=>xs.some(x=>x.id===h.id)?xs.map(x=>x.id===h.id?h:x):[h,...xs]);return h};
 const remote={
  workspace:()=>api(),
  refreshProcedures:()=>api().listProcedures().then(ps=>Promise.all(ps.map(p=>hydrate(api(),p)))).then(setProcedures),
  saveProcedure:(p,exists)=> (exists?api().updateProcedure(p.id,p):api().createProcedure(p)).then(updateProc),
  assign:(id,ids)=>api().assignProcedure(id,ids).then(updateProc),
  createEmployee:async b=>{const e=await api().createEmployee(b);setEmployees(xs=>[...xs,e]);return e},
  rotateCode:id=>api().rotateCode(id),
  revokeEmployee:async id=>{await api().revokeEmployee(id);setEmployees(xs=>xs.map(e=>e.id===id?{...e,disabled:true}:e))},
  resolve:async(id,note)=>{const r=await api().resolveHelp(id,note);setRequests(rs=>rs.map(x=>x.id===r.id?r:x));return r},
  uploadMedia:async file=>{if(file.size>fileLimitMB*1024*1024)throw new Error("Selecione um arquivo de até "+fileLimitMB+" MB.");const m=await api().uploadMedia(file);const mediaUrl=URL.createObjectURL(file);urls.current.set(m.mediaId,mediaUrl);return {...m,mediaUrl}},
  complete:async(id,n,confirmation)=>{const version=procedures.find(p=>p.id===id)?.version;const r=await api().setProgress(id,n,version,confirmation);setProgress(old=>({...old,[id]:r.completedSteps}));return r},
  help:async b=>{const r=await api().requestHelp(b);setRequests(rs=>[r,...rs]);return r}
 };
 if(session&&!approach)return <div className={[prefs.contrast&&"rit-access-contrast",prefs.spacing&&"rit-access-spacing",prefs.large&&"rit-access-large",prefs.calm&&"rit-access-calm"].filter(Boolean).join(" ")}>
  {!online&&<div className="rit-offline" role="status">Sem conexão. As instruções já carregadas continuam visíveis. Nenhuma alteração é confirmada até reconectar. Tente novamente quando voltar.</div>}<div className="rit-connected-bar"><span>{publicBeta?'Beta público · dados fictícios · sessão de 2 horas':demo?'Ambiente de teste conectado':'Ritmo conectado'}</span><button onClick={async()=>{try{await refresh(api(),session.kind);setRevision(r=>r+1);setNotice('Dados atualizados.')}catch(e){setNotice(e.message)}}}>Atualizar dados</button>{notice&&<span role="status">{notice}</span>}</div>
  {session.kind==='manager'?<Admin key={revision} procedures={procedures} employees={employees} requests={requests} dark={prefs.dark} setDark={v=>preference('dark',v)} onExit={exit} plan={session.company?.plan||"pilot"} remote={remote} company={session.company} profile={session.profile} productionAccounts={verifiedSignup} accessPrefs={prefs} onAccessPreference={preference}/>:<EmployeeView initialProcedure={initialProcedure} key={revision} employee={session.profile} procedures={procedures} requests={requests} progress={progress} dark={prefs.dark} large={prefs.large} calm={prefs.calm} setDark={v=>preference('dark',v)} setLarge={v=>preference('large',v)} setCalm={v=>preference('calm',v)} onExit={exit} remote={remote} accessPrefs={prefs} onAccessPreference={preference}/>}
 </div>;
 if(landing&&!session&&!authAction&&!accountMode)return <LaunchLanding pilot={demo||!verifiedSignup} onEnter={()=>{setLanding(false);window.history.replaceState(null,'',window.location.pathname+'?entrar=1')}}/>;
 if((authAction||accountMode)&&!session)return <div className="rx"><a href="#rx-main" className="rit-skip">Pular para o conteúdo</a><header className="rx-header"><RitmoBrand className="rx-logo"/></header><main className="rx-layout" id="rx-main" tabIndex={-1}><div className="rx-content"><AccountAccess api={createApiClient()} mode={authAction?'complete':accountMode} action={authAction} onBack={()=>{setAuthAction(null);setAccountMode(null);setLanding(false);setRole('manager')}} onComplete={()=>{setAuthAction(null);setAccountMode(null);setLanding(false);setRole('manager');setNotice('Acesso confirmado. Entre com sua senha.')}}/></div></main></div>;
 return <div className={'rx '+(prefs.dark?'rx-dark':'')}><a className="rit-skip" href="#rx-main">Pular para o conteúdo</a><header className="rx-header"><RitmoBrand className="rx-logo"/><span className="rx-demo"><i/>{publicBeta?'Beta público · somente dados fictícios':demo?'Piloto conectado · dados fictícios':'Ritmo conectado'}</span></header>
 <main id="rx-main" tabIndex={-1} className={'rx-layout '+(role?'rx-welcome-layout':'')}><div className="rx-content"><section className="rx-section">
 {approach&&session?<><span className="rx-kicker"><i/>SEU ESPAÇO</span><h1>Oi, {session.profile.name.split(' ')[0]}!</h1><p className="rx-lead">{session.kind==='employee'?'Faça suas tarefas uma etapa de cada vez e peça ajuda quando precisar.':'Organize equipes, compartilhe conhecimento e ofereça apoio a todas as pessoas.'}</p><button className="rx-primary" onClick={()=>setApproach(false)}>Começar <Icon n="arrow"/></button></>:!role?<><span className="rx-kicker"><i/>SEU ESPAÇO DE TRABALHO</span><h1>Oi! Vamos começar.</h1><p className="rx-lead">Escolha como você quer entrar no Ritmo.</p><div className="rx-roles"><button className="rx-role" onClick={()=>{setRole('employee');setError('')}}><span className="rx-role-icon purple"><Icon n="person" size={28}/></span><span><strong>Sou colaborador</strong><small>Acesse suas tarefas e instruções.</small></span><Icon n="arrow"/></button><button className="rx-role" onClick={()=>{setRole('manager');setError('')}}><span className="rx-role-icon green"><Icon n="building" size={28}/></span><span><strong>Sou da empresa</strong><small>Organize equipes, procedimentos e conhecimento.</small></span><Icon n="arrow"/></button></div></>:<><button className="rx-back" onClick={()=>{setRole(null);setSignup(false);setError('');setPassword('');setCode('')}}><Icon n="back"/> Voltar</button><span className="rx-kicker"><i/>{role==='employee'?'MEU ESPAÇO':'ESPAÇO EMPRESARIAL'}</span><h1>{role==='employee'?'Entre no seu espaço.':'Bem-vindo de volta.'}</h1><p className="rx-lead">{role==='employee'?'Use o código entregue pela sua equipe.':'Entre com o acesso da sua empresa.'}</p>{publicBeta?<form className="rx-form" onSubmit={login}><p>Experimente um espaço fictício individual, válido por 2 horas. Não use informações reais; anexos e cadastro estão desativados.</p><button className="rx-primary" disabled={busy}>{busy?'Preparando…':'Entrar na demonstração'}<Icon n="arrow"/></button></form>:signup?<form className="rx-form" onSubmit={register}><label>Empresa fictícia<input required value={companyName} onChange={e=>setCompanyName(e.target.value)}/></label><label>Seu nome<input required value={managerName} onChange={e=>setManagerName(e.target.value)}/></label><label>E-mail de teste<input required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Senha (mínimo 12 caracteres)<input required type="password" minLength={12} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label><button className="rx-primary" disabled={busy}>Criar conta piloto</button><button type="button" className="rx-use" onClick={()=>{setSignup(false);setError('')}}>Voltar ao login</button></form>:<form className="rx-form" onSubmit={login}>{role==='employee'?<label>Código de acesso<input value={code} onChange={e=>setCode(e.target.value)} required maxLength={64} autoComplete="off"/></label>:<><label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label><label>Senha<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label></>}<button className="rx-primary" type="submit" disabled={busy}>{busy?'Entrando…':'Entrar'}<Icon n="arrow"/></button>{demo&&<div className="rx-demo-login"><div><strong>Teste sem conta real</strong><small>{role==='employee'?'RITMO26':'camila@exemplo.com · ritmo-demo'}</small></div><button type="button" className="rx-use" onClick={()=>role==='employee'?setCode('RITMO26'):(setEmail('camila@exemplo.com'),setPassword('ritmo-demo'))}>Usar exemplo</button></div>}{role==='manager'&&verifiedSignup&&<button type="button" className="rx-use" onClick={()=>setAccountMode('reset')}>Esqueci minha senha</button>}{role==="manager"&&signupEnabled&&<button type="button" className="rx-use" onClick={()=>{if(verifiedSignup)setAccountMode('register');else setSignup(true);setError("");setNotice("")}}>{verifiedSignup?'Cadastrar empresa':'Cadastrar empresa piloto'}</button>}</form>}</>}
 {notice&&<p role="status">{notice}</p>}{error&&<p className="rx-error" role="alert">{error}</p>}{demo&&<p className="rx-privacy">Use apenas dados fictícios neste ambiente piloto.</p>}
 </section></div><div className="rx-visual rit-expressive-entry"><div className="rx-visual-heading"><span><i/> TRABALHO COM AUTONOMIA</span><h2>Cada equipe tem<br/>o seu ritmo.</h2><p>Apoio para aprender, fazer e pedir ajuda.</p></div><EntryArt/><div className="rx-visual-foot">CLAREZA · ACESSIBILIDADE · APOIO HUMANO</div></div></main><footer className="rx-footer">Ritmo · {demo?"Piloto empresarial":"Beta"} · <a href="/conheca/">Conheça o Ritmo</a> · <a href="/privacidade.html">Privacidade</a> · <a href="/termos.html">Termos</a></footer></div>
}
