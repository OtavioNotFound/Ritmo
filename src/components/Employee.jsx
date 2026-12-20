import {StepFeedback} from './Improvements';
import {PillarSwitcher,OperationsHub,AccessHub} from './Pillars';
import {Teams,Questions,Assistant} from './Workspace';
import { Brand as RitmoBrand } from "./Brand";
import { useState, useEffect, useRef } from "react";
import "./Ritmo.css";
import {procedureAccess} from "../services/demoStore.js";
import { starting } from "./Admin";
import { RitmoIcon as Icon, Doodle, Sticker, HeroArt, SuccessArt } from "./Expressive";
function Brand() {
  return <RitmoBrand className="rt-brand" />;
}
function WorkArt({
  step = 1,
  small = false
}) {
  return <svg className={small ? "rt-small-art" : "rt-work-art"} viewBox="0 0 320 210" role="img" aria-label={step === 0 ? "Ilustra\xE7\xE3o de uma caixa vazia" : step === 2 ? "Ilustra\xE7\xE3o de uma caixa na prateleira" : "Ilustra\xE7\xE3o de materiais organizados em caixas"}>
  <defs><pattern id="rt-grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8875d0" opacity=".19" /></pattern></defs>
  <rect x="13" y="12" width="294" height="185" rx="37" fill="#d8d1f7" /><rect x="13" y="12" width="294" height="185" rx="37" fill="url(#rt-grid)" />
  <circle cx="243" cy="54" r="29" fill="#f1d97c" /><path d="M41 160C17 135 40 112 69 113s31-22 49-19 16 48-9 64-51 19-68 2Z" fill="#b8d9b2" />
  {step === 2 ? <><rect x="72" y="46" width="177" height="128" rx="7" fill="#6956b4" opacity=".18" /><path d="M83 46v128m155-128v128M75 111h175m-175 60h175" stroke="#604eab" strokeWidth="6" strokeLinecap="round" /><rect x="101" y="63" width="58" height="43" rx="6" fill="#f5c674" /><rect x="174" y="63" width="43" height="43" rx="6" fill="#f7f3e8" /><rect x="105" y="122" width="106" height="43" rx="6" fill="#b8d9b2" /><path d="M147 133h23" stroke="#557a51" strokeWidth="5" strokeLinecap="round" /></> : <><path d="m83 99 75-37 83 35-79 42Z" fill="#805fc8" /><path d="m83 99 79 40v52l-79-36Z" fill="#b099ec" /><path d="m162 139 79-42v58l-79 36Z" fill="#8167c3" /><path d="m83 99-27-26 77-34 25 23Zm158-2 25-26-76-33-32 24Z" fill="#f8f1db" /><path d="m83 99 79 40 79-42" fill="none" stroke="#514094" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  {step !== 0 && <><rect x="119" y="58" width="39" height="47" rx="6" fill="#f0c46f" transform="rotate(-12 119 58)" /><path d="M128 65h20" stroke="#a57437" strokeWidth="3" strokeLinecap="round" /><rect x="172" y="58" width="40" height="46" rx="6" fill="#b8d9b2" transform="rotate(10 172 58)" /><path d="M184 75h22" stroke="#6e9668" strokeWidth="3" strokeLinecap="round" /><rect x="151" y="89" width="39" height="23" rx="5" fill="#fff9ee" /></>}
  <rect x="180" y="150" width="38" height="16" rx="5" fill="#fff7e1" transform="rotate(-26 180 150)" /></>}
  <path d="M52 57v18m-9-9h18M260 125v15m-7-7h14" stroke="#6254b7" strokeWidth="3" strokeLinecap="round" />
</svg>;
}
function TaskArt({
  taskId,
  step
}) {
  if (taskId === "materials") return <WorkArt step={step} />;
  const stock = taskId === "stock";
  const desc = stock ? step === 0 ? "Prateleira com caixas e etiqueta" : step === 1 ? "Tr\xEAs caixas para contar" : "Prancheta para anotar a quantidade" : step === 0 ? "Mesa de trabalho com objetos para retirar" : "Mesa organizada com materiais ao alcance";
  return <svg className="rt-work-art" viewBox="0 0 320 210" role="img" aria-label={desc}>
 <rect x="13" y="12" width="294" height="185" rx="35" fill={stock ? "#dcebd6" : "#f4e3d3"} /><circle cx="259" cy="54" r="27" fill="#f1d881" /><circle cx="51" cy="151" r="34" fill="#cfbfef" />
 {stock ? step === 2 ? <><rect x="105" y="37" width="110" height="145" rx="12" fill="#7763b5" /><rect x="115" y="51" width="90" height="119" rx="6" fill="#fffdf5" /><rect x="138" y="31" width="44" height="24" rx="6" fill="#efc66e" /><path d="M135 81h50m-50 25h50m-50 25h30" stroke="#9b8bc9" strokeWidth="5" strokeLinecap="round" /><path d="m176 137 7 7 16-19" stroke="#437448" strokeWidth="5" fill="none" strokeLinecap="round" /></> : <><path d="M77 47v126m166-126v126M76 112h167m-167 58h167" stroke="#527751" strokeWidth="6" strokeLinecap="round" />{[0, 1, 2].map((i) => <g key={i}><rect x={91 + i * 49} y="69" width="42" height="38" rx="5" fill={["#f4cf82", "#cab9ed", "#fdf9ed"][i]} /><rect x={102 + i * 49} y="78" width="20" height="6" rx="3" fill="#6a665f" opacity=".35" />{step === 1 && <><circle cx={112 + i * 49} cy="51" r="13" fill="#5746bc" /><text x={112 + i * 49} y="56" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{i + 1}</text></>}</g>)}<rect x="93" y="129" width="91" height="35" rx="5" fill="#a9cca1" />{step === 0 && <><rect x="188" y="123" width="48" height="20" rx="4" fill="#fffdf5" /><path d="M196 133h31" stroke="#766e61" strokeWidth="3" strokeLinecap="round" /></>}</> : <><rect x="60" y="93" width="206" height="25" rx="8" fill="#b38965" /><path d="M79 117v53m166-53v53" stroke="#846348" strokeWidth="8" strokeLinecap="round" /><rect x="87" y="48" width="63" height="45" rx="7" fill="#c0afea" /><path d="M98 59h33m-33 11h26" stroke="#7760b5" strokeWidth="4" strokeLinecap="round" />{step === 0 ? <><rect x="178" y="57" width="64" height="42" rx="5" fill="#fffdf6" transform="rotate(10 178 57)" /><path d="m205 40 19 17-20 7" fill="none" stroke="#5746bc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="162" cy="88" r="12" fill="#e8b978" /></> : <><rect x="171" y="51" width="29" height="43" rx="6" fill="#a9cca1" /><path d="m180 51 5-22m5 21 5-18" stroke="#6755b2" strokeWidth="5" strokeLinecap="round" /><rect x="211" y="63" width="39" height="30" rx="5" fill="#f1c677" /><path d="M219 73h23" stroke="#a57437" strokeWidth="3" strokeLinecap="round" /></>}</>}
 </svg>;
}
function mapTask(p) {
  const seed = starting.find((a) => a.id === p.id);
  const artId = p.id === "p1" ? "materials" : p.id === "p2" ? "stock" : p.id === "p3" ? "prepare" : "";
  return {
    id: p.id,
    version: p.version,
    requiresAck:p.requiresAck,
    name: p.name,
    desc: p.sector + " \xB7 Guia de trabalho",
    icon: p.icon === "box" ? "box" : p.icon === "layers" ? "layers" : "clipboard",
    colour: p.icon === "box" ? "lilac" : p.icon === "layers" ? "mint" : "peach",
    artId,
    steps: p.steps.map((s, i) => ({
      title: s.title,
      desc: s.detail,
      plain: s.plain,
      checklist:s.checklist||[],
      altText: s.altText,
      transcript: s.transcript,
      mediaUrl: s.mediaUrl,
      mediaType: s.mediaType,
      illustrated: !!artId && seed?.steps[i]?.title === s.title && seed?.steps[i]?.detail === s.detail
    }))
  };
}
const baseNavItems = [{
  id: "today",
  label: "Meu dia",
  icon: "home"
}, {
  id: "tasks",
  label: "Tarefas",
  icon: "tasks"
}, {
  id: "help",
  label: "Ajuda",
  icon: "help"
}, {
  id: "settings",
  label: "Prefer\xEAncias",
  icon: "settings"
}];
const EmployeeView = ({
  employee,
  procedures,
  requests,
  onRequest,
  dark,
  setDark,
  large,
  setLarge,
  calm,
  setCalm,
  progress,
  setProgress,
  onExit, remote, accessPrefs={}, onAccessPreference, initialProcedure
}) => {
  const navItems=remote?.workspace?[...baseNavItems.slice(0,2),{id:"knowledge",label:"Dúvidas",icon:"help"},{id:"assistant",label:"Ritmo AI",icon:"spark"},...baseNavItems.slice(2)]:baseNavItems;
  const tasks = procedureAccess(procedures,employee.id).map(mapTask);
  const [tab, setTab] = useState("today");
  const [assistantContext,setAssistantContext]=useState(null);
  const [active, setActive] = useState(null);
  const [step, setStep] = useState(0);
  const [checked,setChecked]=useState([]),[ack,setAck]=useState(false);
  const initialOpened=useRef(false);
  useEffect(()=>{if(!initialProcedure||initialOpened.current)return;initialOpened.current=true;if(tasks.some(t=>t.id===initialProcedure))openTask(initialProcedure);else{setTab("tasks");setStatus("Este procedimento não está disponível para sua conta.");}},[initialProcedure]);
  useEffect(()=>{setChecked([]);setAck(false)},[active,step]);
  const [showPlain,setShowPlain]=useState(null);
  const [help, setHelp] = useState(false);
  const [requested, setRequested] = useState(false);
  const [audio, setAudio] = useState(false);
  const [status, setStatus] = useState("");
  const [busy,setBusy]=useState(false);
  const [helpError,setHelpError]=useState("");
  const [finished, setFinished] = useState(null);
  const helpClose = useRef(null);
  const returnHelp = useRef(null);
  const mainRef = useRef(null);
  const initialNav = useRef(true);
  useEffect(()=>{
    if(initialNav.current){initialNav.current=false;return;}
    mainRef.current?.focus({preventScroll:true});
  },[tab,active,step,finished]);
  const task = tasks.find((t) => t.id === active);
  const plainVisible=showPlain??!!accessPrefs.plain;
  const personalRequests = requests.filter((r) => r.employeeId ? r.employeeId === employee.id : r.person === employee.name);
  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  const complete = tasks.filter((t) => (progress[t.id] || 0) >= t.steps.length).length;
  const current = tasks.find((t) => (progress[t.id] || 0) < t.steps.length) || tasks[0];
  useEffect(() => {
    if (help) helpClose.current?.focus();
  }, [help]);
  useEffect(() => {
    if (!help) return;
    const k = (e) => {
      if (e.key === "Escape") {
        setHelp(false);
        returnHelp.current?.focus();
      } else if (e.key === "Tab") {
        const els = Array.from(document.querySelectorAll(".rt-modal button:not([disabled])"));
        if (els.length && (e.shiftKey && document.activeElement === els[0] || !e.shiftKey && document.activeElement === els[els.length - 1])) {
          e.preventDefault();
          (e.shiftKey ? els[els.length - 1] : els[0]).focus();
        }
      }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [help]);
  function stopAudio() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setAudio(false);
  }
  function go(id) {
    setAssistantContext(null);
    window.scrollTo(0, 0);
    stopAudio();
    setActive(null);
    setFinished(null);
    setTab(id);
    setStatus("");
  }
  function openTask(id) {
    stopAudio();
    setShowPlain(null);
    const t = tasks.find((x) => x.id === id);
    setStep((progress[id] || 0) >= t.steps.length ? 0 : progress[id] || 0);
    setActive(id);
    setFinished(null);
    setStatus("");
    setTab("tasks");
    window.scrollTo(0, 0);
  }
  function play() {
    if (!task) return;
    if (audio) {
      stopAudio();
      return;
    }
    if (!("speechSynthesis" in window)) {
      setStatus("A leitura em voz alta n\xE3o est\xE1 dispon\xEDvel neste navegador.");
      return;
    }
    const msg = new SpeechSynthesisUtterance(task.steps[step].title + " " + task.steps[step].desc + (plainVisible && task.steps[step].plain ? " Explicação complementar: "+task.steps[step].plain : ""));
    msg.lang = "pt-BR";
    msg.rate = 0.9;
    msg.onend = () => setAudio(false);
    msg.onerror = () => {
      setAudio(false);
      setStatus("N\xE3o foi poss\xEDvel reproduzir o \xE1udio agora.");
    };
    setAudio(true);
    window.speechSynthesis.speak(msg);
  }
  async function next() {
    if (!task || busy) return;
    stopAudio();
    const done = step + 1;
    if(remote){setBusy(true);try{await remote.complete(task.id,done,{checkedItems:checked,acknowledged:ack})}catch(e){setStatus(e.message);return}finally{setBusy(false)}}
    else setProgress((p) => ({
      ...p,
      [task.id]: Math.max(p[task.id] || 0, done)
    }));
    if (done >= task.steps.length) {
      setFinished(task.name);
      setActive(null);
      setStatus("Tarefa conclu\xEDda.");
    } else {
      setStep(done);
      setStatus("Etapa conclu\xEDda.");
    }
  }
  function ask() {
    returnHelp.current = document.activeElement;
    setRequested(false);
    setHelpError("");
    setHelp(true);
  }
  function closeHelp() {
    setHelp(false);
    returnHelp.current?.focus();
  }
  function renderTasks() {
    return <div className="rt-list">{tasks.map((t) => {
      const p = progress[t.id] || 0, done = p >= t.steps.length;
      return <button key={t.id} className="rt-task" onClick={() => openTask(t.id)}><span className={"rt-task-icon " + t.colour}><Icon name={t.icon} size={27} /></span><span className="rt-task-copy"><strong>{t.name}</strong><small>{t.desc}</small><span className="rt-task-meta">{done ? <><Icon name="check" size={14} /> Concluída</> : p > 0 ? <>{p} de {t.steps.length} etapas</> : <>{t.steps.length} etapas</>}</span></span><span className={"rt-task-action " + (done ? "is-done" : "")}>{done ? <Icon name="check" size={18} /> : <Icon name="arrow" size={19} />}</span></button>;
    })}</div>;
  }
  return <div className={"rt " + (dark ? "rt-dark" : "") + (large ? " rt-large" : "") + (calm ? " rt-calm" : "")}>
  <a href="#rt-content" className="rit-skip">Pular para o conteúdo</a><aside className="rt-sidebar"><Brand /><div className="rt-nav-label">SEU ESPAÇO</div><nav aria-label="Menu principal">{navItems.map((n) => <button key={n.id} className={"rt-nav " + (tab === n.id ? "selected" : "")} aria-current={tab === n.id ? "page" : void 0} onClick={() => go(n.id)}><Icon name={n.icon} /><span>{n.label}</span>{tab === n.id && <span className="rt-nav-mark" />}</button>)}</nav><div className="rt-side-bottom"><div className="rt-side-note"><span className="rt-side-dot" /><span>No seu ritmo.<br /><strong>Um passo de cada vez.</strong></span></div><div className="rt-side-profile"><div className="rt-avatar">{employee.initials}</div><div><strong>{employee.name}</strong><small>{employee.role}</small></div></div></div></aside>
  <div className="rt-main"><header className="rt-top"><div className="rt-mobile-brand"><Brand /></div><span className="rt-desktop-label">Meu espaço <span>/</span> {active ? "Tarefa" : navItems.find((n) => n.id === tab)?.label}</span><div className="rt-top-actions"><button className="rt-theme" onClick={() => setDark(!dark)} aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"} aria-pressed={dark}><Icon name={dark ? "sun" : "moon"} size={20} /><span>{dark ? "Claro" : "Escuro"}</span></button><button className="rt-theme rit-exit" onClick={onExit} aria-label="Trocar perfil da demonstração" title="Trocar perfil"><Icon name="back" size={17} /><span>Trocar perfil</span></button><div className="rt-top-avatar" aria-label={employee.name}>{employee.initials}</div></div></header>
   <main className="rt-content" id="rt-content" ref={mainRef} tabIndex={-1}>
    {active && task ? <section className="rt-detail"><button className="rt-back" onClick={() => go("tasks")}><Icon name="back" size={18} /> Todas as tarefas</button><div className="rt-detail-heading"><span className="rt-eyebrow">GUIA DE TAREFA</span><h1>{task.name}</h1><p>Faça cada etapa no seu tempo.</p></div><div className="rt-detail-grid"><div className="rt-step-card"><div className="rt-step-head"><strong>Etapa {step + 1} de {task.steps.length}</strong><span>{Math.min(progress[task.id] || 0, task.steps.length)} de {task.steps.length} feitas</span></div><div className="rt-step-bar">{task.steps.map((_, i) => <span key={i} className={i < step ? "filled" : i === step ? "current" : ""} />)}</div><div className="rt-detail-art">{task.steps[step].mediaType?.startsWith("image/") ? <img src={task.steps[step].mediaUrl} alt={task.steps[step].altText||task.steps[step].title} style={{
    height: "100%",
    width: "100%",
    objectFit: "contain"
  }} /> : task.steps[step].illustrated ? <TaskArt taskId={task.artId} step={step} /> : <div className="rit-neutral-art"><Icon name="clipboard" size={53} /><span>Etapa {step + 1}</span></div>}</div><h2>{task.steps[step].title}</h2><p>{task.steps[step].desc}</p>{task.steps[step].plain&&<div className="rit-plain"><button className="rt-secondary" aria-expanded={plainVisible} onClick={()=>{stopAudio();setShowPlain(!plainVisible)}}>{plainVisible?"Ocultar explicação complementar":"Ver explicação complementar"}</button>{plainVisible&&<section><h3>Em palavras mais simples</h3><p>{task.steps[step].plain}</p></section>}</div>}{task.steps[step].mediaType?.startsWith("audio/") && <audio controls src={task.steps[step].mediaUrl} style={{
    maxWidth: "100%",
    marginTop: 14
  }} />}{task.steps[step].transcript&&<details className="rit-plain"><summary>Transcrição do áudio</summary><p>{task.steps[step].transcript}</p></details>}{task.steps[step].checklist.length>0&&<fieldset className="rit-checklist"><legend>Confira antes de avançar</legend>{task.steps[step].checklist.map((item,i)=><label key={i}><input type="checkbox" checked={checked.includes(i)} onChange={e=>setChecked(xs=>e.target.checked?[...xs,i]:xs.filter(x=>x!==i))}/>{item}</label>)}</fieldset>}{task.requiresAck&&step===task.steps.length-1&&<fieldset className="rit-checklist"><legend>Confirmação de ciência</legend><label><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/> Li as instruções desta versão. Minha confirmação será registrada para a empresa.</label></fieldset>}<div className="rt-step-tools">{remote?.workspace&&<button className="rt-inline-help" onClick={()=>{const context={procedureId:task.id,title:task.name,stepIndex:step};go("assistant");setAssistantContext(context)}}>Perguntar à IA sobre a etapa</button>}<button className="rt-audio" onClick={play}><Icon name={audio ? "pause" : "audio"} />{audio ? "Parar leitura" : "Ouvir instru\xE7\xE3o"}</button><button className="rt-inline-help" onClick={ask}><Icon name="help" size={20} /> Pedir ajuda</button></div>{remote?.workspace&&<StepFeedback key={task.id+"-"+task.version+"-"+step} api={remote.workspace()} taskId={task.id} version={task.version} stepIndex={step}/>}<div className="rt-status" role="status">{status}</div><div className="rt-step-actions"><button disabled={step === 0} className="rt-secondary" onClick={() => {
    stopAudio();
    setStep((s) => s - 1);
    setStatus("");
  }}><Icon name="back" size={19} /> Voltar</button><button className="rt-primary" disabled={busy||task.steps[step].checklist.some((_,i)=>!checked.includes(i))||(task.requiresAck&&step===task.steps.length-1&&!ack)} onClick={next}>{step === task.steps.length - 1 ? "Concluir tarefa" : "Pr\xF3xima etapa"}<Icon name={step === task.steps.length - 1 ? "check" : "arrow"} size={20} /></button></div></div><aside className="rt-detail-side"><div className="rt-panel"><h3>Suas etapas</h3><div className="rt-step-list">{task.steps.map((s, i) => <div key={i} className={i === step ? "current" : ""} aria-current={i===step?"step":undefined}><span>{i < step ? <Icon name="check" size={15} /> : i + 1}</span><p>{s.title}</p></div>)}</div></div><div className="rt-support"><span className="rt-support-icon"><Icon name="help" size={25} /></span><h3>Precisa de ajuda?</h3><p>Você pode pedir apoio ao seu responsável a qualquer momento.</p><button onClick={ask}>Pedir ajuda <Icon name="arrow" size={18} /></button></div></aside></div></section> : finished ? <section className="rt-finished"><SuccessArt calm={calm} /><h1>Tarefa concluída!</h1><p>Você concluiu: <strong>{finished}.</strong></p><p>Continue quando estiver pronto.</p><button className="rt-primary" onClick={() => go("today")}>Voltar para meu dia <Icon name="arrow" /></button></section> : tab === "today" ? <><div className="rt-greeting"><div><div className="rt-eyebrow"><span className="rt-live-dot" /> SEU TURNO</div><h1>Olá, {employee.name.split(" ")[0]}<span className="rt-wave">.</span></h1><p>Vamos com calma. Você tem {tasks.length - complete} {tasks.length - complete === 1 ? "tarefa" : "tarefas"} para hoje.</p></div><div className="rt-date"><span>Seu espaço</span><strong>Hoje</strong></div></div>
    {remote?.workspace&&<PillarSwitcher onOperations={()=>go("operations")} onAccess={()=>go("access")}/>}<div className="rt-overview"><section className="rt-hero"><div className="rt-hero-copy"><div className="rt-pill"><span /> {complete === tasks.length ? "TURNO CONCLU\xCDDO" : "PR\xD3XIMO PASSO"}</div><h2>{complete === tasks.length ? tasks.length ? "Tudo pronto!" : "Seu espa\xE7o est\xE1 pronto." : "Uma coisa de cada vez."}</h2><p>{complete === tasks.length ? tasks.length ? "Voc\xEA concluiu suas tarefas de hoje." : "As tarefas atribu\xEDdas pela equipe aparecer\xE3o aqui." : current.name + " \xB7 " + (current.steps.length - (progress[current.id] || 0)) + " etapas restantes"}</p><button className="rt-primary" onClick={() => complete === tasks.length ? go("tasks") : openTask(current.id)}>{complete === tasks.length ? "Ver minhas tarefas" : "Continuar tarefa"}<Icon name="arrow" size={20} /></button></div><div className="rt-hero-visual"><HeroArt complete={complete === tasks.length && tasks.length > 0} /></div></section>
    <section className="rt-progress-panel"><div className="rt-progress-label"><span>Meu progresso</span><Sticker name="crown" className="rit-progress-sticker" /></div><div className="rt-ring" style={{
    "--angle": (tasks.length ? complete / tasks.length : 0) * 360 + "deg"
  }}><div><strong>{complete}<small>/{tasks.length}</small></strong><span>tarefas feitas</span></div></div><p>{complete === tasks.length ? "Tudo conclu\xEDdo." : "Cada passo conta."}</p></section></div>
    <section className="rt-lower"><div><div className="rt-section-title"><h2>Minhas tarefas</h2><button onClick={() => go("tasks")}>Ver todas <Icon name="arrow" size={16} /></button></div>{tasks.length ? renderTasks() : <div className="rt-support"><h3>Nenhuma tarefa atribuída.</h3><p>As instruções da sua equipe aparecerão aqui.</p></div>}</div><aside className="rt-lower-side"><div className="rt-support rit-support-illustrated"><div className="rit-support-head"><span className="rt-support-icon"><Icon name="help" size={25} /></span><Doodle name="loving" /></div><h3>Não precisa fazer tudo sozinho.</h3><p>Se tiver uma dúvida, seu responsável pode te ajudar.</p><button onClick={ask}>Pedir ajuda <Icon name="arrow" size={18} /></button></div><div className="rt-tip"><Icon name="spark" size={20} /><div><strong>Do seu jeito</strong><p>Você pode ouvir as instruções ou aumentar o texto nas preferências.</p><button onClick={() => go("settings")}>Ajustar minha experiência <Icon name="arrow" size={14} /></button></div></div></aside></section></> : tab === "tasks" ? <section className="rt-simple"><div className="rt-eyebrow">ORGANIZE SEU DIA</div><h1>Minhas tarefas</h1>{status&&<p role="status">{status}</p>}<p>{complete} de {tasks.length} tarefas concluídas hoje.</p>{tasks.length ? renderTasks() : <div className="rt-support"><h3>Nenhuma tarefa por enquanto.</h3><p>Peça ao seu responsável para atribuir um procedimento.</p></div>}</section> : tab === "operations" ? <OperationsHub remote={remote} procedures={procedures} onTasks={()=>go("tasks")} onQuestions={()=>go("knowledge")} onAssistant={()=>go("assistant")} onTeams={()=>go("groups")}/> : tab === "access" ? <AccessHub prefs={accessPrefs} onPreference={onAccessPreference} onTasks={()=>go("tasks")} onQuestions={()=>go("knowledge")} onHelp={()=>go("help")}/> : tab === "knowledge" ? <Questions remote={remote}/> : tab === "assistant" ? <Assistant remote={remote} context={assistantContext} onQuestions={()=>go("knowledge")}/> : tab === "groups" ? <Teams remote={remote}/> : tab === "help" ? <section className="rt-simple"><div className="rt-eyebrow">ESTAMOS COM VOCÊ</div><h1>Como podemos ajudar?</h1><p>Você pode pedir apoio para realizar uma tarefa.</p><div className="rt-support rt-bigsupport rit-support-illustrated"><div className="rit-support-head"><span className="rt-support-icon"><Icon name="help" size={29} /></span><Doodle name="loving" /></div><h3>Converse com seu responsável.</h3><p>Não é preciso explicar tudo de uma vez.</p><button onClick={ask}>Pedir ajuda <Icon name="arrow" /></button></div><h2 className="rit-request-title">Meus pedidos de ajuda</h2><div className="rt-list">{personalRequests.length ? personalRequests.map((r) => <div key={r.id} className="rit-help-item"><strong>{r.procedure}</strong><span>{r.step}</span><small className={r.resolved ? "rit-resolved" : ""}>{r.resolved ? "Atendido" : "Aguardando apoio"}</small>{r.resolved && <p>{r.note || "Seu respons\xE1vel marcou este pedido como atendido."}</p>}</div>) : <p>Você ainda não fez um pedido de ajuda.</p>}</div></section> : <section className="rt-simple"><div className="rt-eyebrow">DO SEU JEITO</div><h1>Preferências</h1>{remote?.workspace&&<PillarSwitcher onOperations={()=>go("operations")} onAccess={()=>go("access")}/>} {remote?.workspace&&<button className="rt-secondary" onClick={()=>go("groups")}>Minhas equipes</button>}<p>Escolha o que deixa o Ritmo mais confortável para você.</p><div className="rt-preferences"><label><span><strong>Modo escuro</strong><small>Tema com fundo escuro e texto claro.</small></span><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /></label><label><span><strong>Texto maior</strong><small>Aumenta o tamanho das instruções.</small></span><input type="checkbox" checked={large} onChange={(e) => setLarge(e.target.checked)} /></label><label><span><strong>Menos movimento</strong><small>Desativa transições e efeitos de movimento.</small></span><input type="checkbox" checked={calm} onChange={(e) => setCalm(e.target.checked)} /></label></div></section>}
    <footer className="rt-footer">ritmo. <span>•</span> Conhecimento e apoio no trabalho.</footer>
   </main>
  </div>
  <nav className="rt-bottom-nav" aria-label="Menu principal no celular">{navItems.map((n) => <button key={n.id} onClick={() => go(n.id)} aria-current={tab === n.id ? "page" : void 0} className={tab === n.id ? "selected" : ""}><Icon name={n.icon} size={23} /><span>{n.label}</span></button>)}</nav>
  {help && <div className="rt-modal-backdrop" onClick={closeHelp}><div className="rt-modal" role="dialog" aria-modal="true" aria-labelledby="rt-help-title" onClick={(e) => e.stopPropagation()}><button className="rt-modal-close" ref={helpClose} onClick={closeHelp} aria-label="Fechar"><Icon name="close" /></button><span className="rt-support-icon"><Icon name={requested ? "check" : "help"} size={30} /></span><h2 id="rt-help-title">{requested ? "Pedido registrado" : "Pedir ajuda"}</h2>{requested ? <><p>{remote?"Seu pedido foi registrado no painel empresarial.":"Seu pedido está no painel empresarial da demonstração. Nenhuma mensagem real foi enviada."}</p><button className="rt-primary" onClick={closeHelp}>Voltar <Icon name="arrow" /></button></> : <><p>Solicite apoio do responsável.{task ? " O pedido inclui a tarefa e a etapa atual." : ""}</p><div className="rt-modal-info">{task ? task.name + " \xB7 Etapa " + (step + 1) : "Ajuda com as tarefas de hoje"}</div>{helpError&&<p role="alert">{helpError}</p>}<button className="rt-primary" disabled={busy} onClick={async () => {
    if(remote){setBusy(true);try{await remote.help({procedureId:task?.id,stepIndex:task?step:undefined});setRequested(true)}catch(e){setHelpError(e.message)}finally{setBusy(false)}return;}
    onRequest({
      id: "r" + Date.now().toString(36),
      person: employee.name,
      employeeId: employee.id,
      initials: employee.initials,
      procedure: task?.name || "Ajuda no turno",
      step: task ? "Etapa " + (step + 1) + " \xB7 " + task.steps[step].title : "Pedido de apoio geral",
      time: "Agora",
      resolved: false
    });
    setRequested(true);
  }}>Confirmar pedido <Icon name="arrow" /></button><button className="rt-secondary" onClick={closeHelp}>Cancelar</button></>}</div></div>}
 </div>;
};
export {
  EmployeeView,
  WorkArt
};
