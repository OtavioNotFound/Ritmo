import {ManagerAccess,LaunchChecklist} from './Launch';
import {ScreenCapture} from './ScreenCapture';
import {ProcedureGovernance} from './ProcedureGovernance';
import {ClarityReview,ProcedureHistory} from './Improvements';
import {PillarSwitcher,OperationsHub,AccessHub} from './Pillars';
import {Teams,Questions,Assistant} from './Workspace';
import { Brand as RitmoBrand } from "./Brand";
import { useState, useEffect, useRef } from "react";
import "./RitmoAdmin.css";
import {addDemoMedia} from '../services/media.js';
import {demoAccessCode} from '../services/demoStore.js';
import { Billing } from "./Billing";
import { RitmoIcon, Doodle, Sticker } from "./Expressive";
function I({n, size = 20}) { return <RitmoIcon n={n === "home" ? "grid" : n} size={size} />; }
function Brand() {
  return <RitmoBrand className="ra-brand" company />;
}
function employeeCode(e) { return demoAccessCode(e); }
const starting = [{
  id: "p1",
  name: "Organizar os materiais",
  sector: "Opera\xE7\xF5es",
  status: "Publicado",
  icon: "box",
  assigned: ["e1", "e2"],
  steps: [{
    title: "Pegue uma caixa vazia.",
    detail: "Escolha uma caixa limpa e sem danos.",
    media: ""
  }, {
    title: "Coloque os materiais na caixa.",
    detail: "Junte os materiais da mesma categoria.",
    media: ""
  }, {
    title: "Guarde a caixa na prateleira.",
    detail: "Use a prateleira marcada para esses materiais.",
    media: ""
  }]
}, {
  id: "p2",
  name: "Conferir o estoque",
  sector: "Estoque",
  status: "Publicado",
  icon: "layers",
  assigned: ["e1", "e3"],
  steps: [{
    title: "Localize a prateleira.",
    detail: "Confira a etiqueta.",
    media: ""
  }, {
    title: "Conte os itens.",
    detail: "Conte com calma.",
    media: ""
  }, {
    title: "Informe a quantidade.",
    detail: "Confirme com o respons\xE1vel.",
    media: ""
  }]
}, {
  id: "p3",
  name: "Preparar o posto de trabalho",
  sector: "Opera\xE7\xF5es",
  status: "Publicado",
  icon: "clip",
  assigned: ["e1"],
  steps: [{
    title: "Limpe sua \xE1rea.",
    detail: "Retire o que n\xE3o vai usar.",
    media: ""
  }, {
    title: "Separe seus materiais.",
    detail: "Deixe os materiais ao alcance.",
    media: ""
  }]
}, {
  id: "p4",
  name: "Receber novos produtos",
  sector: "Estoque",
  status: "Rascunho",
  icon: "box",
  assigned: [],
  steps: [{
    title: "Confira a identifica\xE7\xE3o da caixa.",
    detail: "Leia ou veja a etiqueta.",
    media: ""
  }]
}];
const startEmployees = [{
  id: "e1",
  name: "Alex Martins",
  role: "Jovem aprendiz",
  sector: "Opera\xE7\xF5es",
  initials: "AM"
}, {
  id: "e2",
  name: "Marina Silva",
  role: "Jovem aprendiz",
  sector: "Opera\xE7\xF5es",
  initials: "MS"
}, {
  id: "e3",
  name: "Gabriel Costa",
  role: "Assistente",
  sector: "Estoque",
  initials: "GC"
}];
const startRequests = [{
  id: "r1",
  person: "Alex Martins",
  employeeId: "e1",
  initials: "AM",
  procedure: "Organizar os materiais",
  step: "Etapa 2 \xB7 Coloque os materiais na caixa",
  time: "Hoje, 09:42",
  resolved: false
}, {
  id: "r2",
  person: "Marina Silva",
  employeeId: "e2",
  initials: "MS",
  procedure: "Preparar o posto de trabalho",
  step: "Etapa 1 \xB7 Limpe sua \xE1rea",
  time: "Hoje, 08:15",
  resolved: false
}];
const baseNavs = [{
  id: "overview",
  label: "Vis\xE3o geral",
  icon: "home"
}, {
  id: "procedures",
  label: "Procedimentos",
  icon: "book"
}, {
  id: "team",
  label: "Colaboradores",
  icon: "users"
}, {
  id: "requests",
  label: "Solicita\xE7\xF5es",
  icon: "message"
}, {
  id: "billing",
  label: "Assinatura",
  icon: "card"
}, {
  id: "settings",
  label: "Prefer\xEAncias",
  icon: "settings"
}];
const blankStep = () => ({
  title: "",
  detail: "",
  media: ""
});
const Admin = ({
  procedures,
  setProcedures,
  employees,
  setEmployees,
  requests,
  setRequests,
  dark,
  setDark,
  onExit,
  plan,
  setPlan,
  onProcedureRevised, remote, profile, company, productionAccounts, accessPrefs={}, onAccessPreference
}) => {
  const owner=profile?.accessLevel!=='operator';
  const navs = remote?.workspace ? [...baseNavs.slice(0,1),{id:"operations",label:"Ritmo Operações",icon:"layers"},{id:"access",label:"Ritmo Acesso",icon:"person"},...baseNavs.slice(1,3),{id:"groups",label:"Equipes",icon:"users"},{id:"questions",label:"Central de dúvidas",icon:"message"},{id:"assistant",label:"Ritmo AI",icon:"spark"},...baseNavs.slice(3),...(owner?[{id:'managers',label:'Administradores',icon:'person'}]:[])].filter(n=>owner||n.id!=='billing') : baseNavs;
  const [page, setPage] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");
  const [draft, setDraft] = useState(null);
  const [preview, setPreview] = useState(false);
  const [previewStep, setPreviewStep] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [modalId, setModalId] = useState("");
  const [chosen, setChosen] = useState([]);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Jovem aprendiz");
  const [newSector, setNewSector] = useState("Opera\xE7\xF5es");
  const [requestNote, setRequestNote] = useState("");
  const pending = useRef(false);
  const modalRef = useRef(null);
  const focusReturn = useRef(null);
  const mainRef = useRef(null);
  const menuRef = useRef(null);
  const menuToggle = useRef(null);
  const initialNav = useRef(true);
  const editing = Boolean(draft);
  useEffect(() => {
    if (initialNav.current) {initialNav.current=false;return;}
    mainRef.current?.focus({preventScroll:true});
  }, [page, editing]);
  useEffect(() => {
    if (!mobileMenu) return;
    menuRef.current?.querySelector('nav button[aria-current="page"]')?.focus();
    const onKey = e => {
      if(e.key==='Escape'){setMobileMenu(false);requestAnimationFrame(()=>menuToggle.current?.focus());return;}
      if(e.key==='Tab'){
        const items=[...menuRef.current.querySelectorAll('nav button:not([disabled])')];
        if(items.length && (e.shiftKey&&document.activeElement===items[0]||!e.shiftKey&&document.activeElement===items.at(-1))){e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus();}
      }
    };
    const mq=window.matchMedia('(max-width: 710px)');
    const onResize=e=>{if(!e.matches)setMobileMenu(false)};
    mq.addEventListener?.('change',onResize);
    document.addEventListener('keydown',onKey);
    return ()=>{document.removeEventListener('keydown',onKey);mq.removeEventListener?.('change',onResize)};
  },[mobileMenu]);
  const openCount = requests.filter((r) => !r.resolved).length;
  const published = procedures.filter((p) => p.status === "Publicado").length;
  useEffect(() => {
    if (!modal) return;
    modalRef.current?.querySelector("button")?.focus();
    const k = (e) => {
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        const elems = Array.from(modalRef.current?.querySelectorAll("button:not([disabled]), input, select, textarea") || []);
        if (elems.length && (e.shiftKey && document.activeElement === elems[0] || !e.shiftKey && document.activeElement === elems[elems.length - 1])) {
          e.preventDefault();
          (e.shiftKey ? elems[elems.length - 1] : elems[0]).focus();
        }
      }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [modal]);
  function visit(p) {
    setPage(p);
    setDraft(null);
    setSearch("");
    setFilter("Todos");
    setError("");
    setNotice("");
    setMobileMenu(false);
    if(p===page&&!draft)requestAnimationFrame(()=>mainRef.current?.focus({preventScroll:true}));
    window.scrollTo(0, 0);
  }
  function edit(p) {
    setDraft(p ? {
      ...p,
      steps: p.steps.map((s) => ({
        ...s
      })),
      assigned: [...p.assigned]
    } : {
      id: "p" + Date.now().toString(36),
      name: "",
      sector: "Opera\xE7\xF5es",
      status: "Rascunho",
      icon: "clip",
      steps: [blankStep()],
      assigned: []
    });
    setPage("procedures");
    setPreview(false);
    setPreviewStep(0);
    setNotice("");
    setError("");
    window.scrollTo(0, 0);
  }
  function updateStep(i, patch) {
    setDraft((d) => d ? {
      ...d,
      steps: d.steps.map((s, j) => j === i ? {
        ...s,
        ...patch
      } : s)
    } : d);
  }
  async function save(publish) {
    if (!draft) return;
    if (!draft.name.trim()) {
      setError("Informe um nome para o procedimento.");
      return;
    }
    if (publish && draft.steps.some((s) => !s.title.trim())) {
      setError("Escreva a instru\xE7\xE3o de cada etapa antes de publicar.");
      return;
    }
    const next = {
      ...draft,
      steps:draft.steps.map(s=>({...s,checklist:(s.checklist||[]).map(x=>x.trim()).filter(Boolean)})),
      name: draft.name.trim(),
      status: publish ? "Publicado" : "Rascunho"
    };
    const previous=procedures.find(p=>p.id===next.id);
    if(remote){
      if(pending.current)return;pending.current=true;try{await remote.saveProcedure(next,!!previous);setDraft(null);setPage("procedures");setNotice(publish?"Procedimento publicado.":"Rascunho salvo.");setError("");}catch(e){setError(e.message)}finally{pending.current=false}return;
    }
    if(previous)onProcedureRevised?.(next.id,previous.steps,next.steps);
    setProcedures((ps) => ps.some((p) => p.id === next.id) ? ps.map((p) => p.id === next.id ? next : p) : [next, ...ps]);
    setDraft(null);
    setPage("procedures");
    setNotice(publish ? "Procedimento publicado na demonstra\xE7\xE3o." : "Rascunho salvo na demonstra\xE7\xE3o.");
    setError("");
  }
  function openModal(kind, id = "") {
    if(!owner&&kind==="employee"){setError("Somente administradores podem cadastrar colaboradores.");return;}
    focusReturn.current = document.activeElement;
    setModalId(id);
    setModal(kind);
    setError("");
    if (kind === "assign") setChosen(procedures.find((p) => p.id === id)?.assigned || []);
    if (kind === "employee") {
      setNewName("");
      setNewRole("Jovem aprendiz");
      setNewSector("Opera\xE7\xF5es");
    }
    if (kind === "request") setRequestNote("");
  }
  function closeModal() {
    setModal(null);
    setError("");
    focusReturn.current?.focus();
  }
  async function assign() {
    if(remote){if(pending.current)return;pending.current=true;try{await remote.assign(modalId,chosen);closeModal();setNotice("Atribuições atualizadas.")}catch(e){setError(e.message)}finally{pending.current=false}return;}
    setProcedures((ps) => ps.map((p) => p.id === modalId ? {
      ...p,
      assigned: chosen
    } : p));
    closeModal();
    setNotice("Atribui\xE7\xF5es atualizadas na demonstra\xE7\xE3o.");
  }
  async function addEmployee() {
    const limit = plan === "essencial" ? 10 : plan === "equipe" ? 30 : Infinity;
    if (!remote && employees.length >= limit) {
      setError("Limite de colaboradores atingido. Veja o plano na se\xE7\xE3o Assinatura.");
      return;
    }
    if (!newName.trim()) {
      setError("Informe o nome do colaborador.");
      return;
    }
    if(remote){if(pending.current)return;pending.current=true;try{const e=await remote.createEmployee({name:newName.trim(),role:newRole,sector:newSector});closeModal();setNotice("Colaborador cadastrado. Código: "+e.accessCode)}catch(e){setError(e.message)}finally{pending.current=false}return;}
    setEmployees((es) => [...es, {
      id: "e" + Date.now().toString(36),
      name: newName.trim(),
      role: newRole,
      sector: newSector,
      initials: newName.trim().split(/\s+/).slice(0, 2).map((n) => n[0].toUpperCase()).join("")
    }]);
    closeModal();
    setNotice("Colaborador cadastrado na demonstra\xE7\xE3o.");
  }
  async function resolve() {
    if(remote){if(pending.current)return;pending.current=true;try{await remote.resolve(modalId,requestNote.trim());closeModal();setNotice("Solicitação resolvida.")}catch(e){setError(e.message)}finally{pending.current=false}return;}
    setRequests((rs) => rs.map((r) => r.id === modalId ? {
      ...r,
      resolved: true,
      note: requestNote.trim()
    } : r));
    closeModal();
    setNotice("Solicita\xE7\xE3o marcada como resolvida na demonstra\xE7\xE3o.");
  }
  const shown = procedures.filter((p) => (filter === "Todos" || p.status === filter) && [p.name, p.sector].some((v) => v.toLowerCase().includes(search.toLowerCase())));
  function StateTag({
    value
  }) {
    return <span className={"ra-tag " + (value === "Publicado" || value === "Resolvida" ? "ra-green" : value === "Rascunho" ? "ra-neutral" : "ra-orange")}><span />{value}</span>;
  }
  function ProcedureTable({
    items,
    compact = false
  }) {
    return <div className="ra-table-wrap"><table className="ra-table"><thead><tr><th>Procedimento</th><th>Setor</th><th>Etapas</th><th>Status</th>{!compact && <th>Colaboradores</th>}<th><span className="ra-sr">Ações</span></th></tr></thead><tbody>{items.map((p) => <tr key={p.id}><td><button onClick={() => edit(p)} className="ra-procedure-name"><span className={"ra-mini-icon " + (p.icon === "layers" ? "mint" : p.icon === "clip" ? "sand" : "purple")}><I n={p.icon} size={18} /></span><span>{p.name}</span></button></td><td>{p.sector}</td><td>{p.steps.length}</td><td><StateTag value={p.status} /></td>{!compact && <td><span className="ra-member-stack">{p.assigned.slice(0, 3).map((id) => {
      const e = employees.find((e2) => e2.id === id);
      return <span key={id} title={e?.name}>{e?.initials || "?"}</span>;
    })}</span>{p.assigned.length === 0 ? "\u2014" : ""}</td>}<td><div className="ra-row-actions"><button aria-label={"Editar " + p.name} title="Editar" onClick={() => edit(p)}><I n="edit" size={17} /></button>{!compact && p.status === "Publicado" && <button title="Atribuir" aria-label={"Atribuir " + p.name} onClick={() => openModal("assign", p.id)}><I n="users" size={17} /></button>}</div></td></tr>)}</tbody></table>{items.length === 0 && <div className="ra-empty"><I n="book" size={28} /><h3>Nenhum procedimento encontrado</h3><p>Altere os filtros ou crie um procedimento.</p></div>}</div>;
  }
  function RequestList({
    full = false
  }) {
    const list = full ? requests : requests.filter((r) => !r.resolved).slice(0, 2);
    return <div className="ra-requests-list">{list.map((r) => <div className="ra-request" key={r.id}><div className="ra-request-top"><span className="ra-avatar small">{r.initials}</span><div><strong>{r.person}</strong><small>{r.time}</small></div><StateTag value={r.resolved ? "Resolvida" : "Aberta"} /></div><div className="ra-request-body"><strong>{r.procedure}</strong><p>{r.step}</p></div><button className="ra-text-btn" onClick={() => openModal("request", r.id)}>{r.resolved ? "Ver solicita\xE7\xE3o" : "Abrir solicita\xE7\xE3o"}<I n="arrow" size={16} /></button></div>)}{list.length === 0 && <div className="ra-empty"><I n="check" /><h3>Tudo em dia</h3><p>Nenhuma solicitação aberta.</p></div>}</div>;
  }
  const selectedRequest = requests.find((r) => r.id === modalId);
  return <div className={"ra " + (dark ? "ra-dark" : "")}><a className="rit-skip" href="#ra-content">Pular para o conteúdo</a><aside id="ra-menu" ref={menuRef} className={"ra-sidebar " + (mobileMenu ? "is-open" : "")}><Brand /><div className="ra-workspace"><span className="ra-workspace-logo"><I n="building" size={20} /></span><div><strong>{company?.name||"Equipe Horizonte"}</strong><small>{remote?"Espaço conectado":"Espaço de demonstração"}</small></div></div><div className="ra-side-label">GERENCIAMENTO</div><nav aria-label="Menu empresarial">{navs.map((n) => <button key={n.id} onClick={() => visit(n.id)} className={"ra-nav " + (page === n.id ? "selected" : "")} aria-current={page === n.id ? "page" : void 0}><I n={n.icon} /><span>{n.label}</span>{n.id === "requests" && openCount > 0 && <span className="ra-nav-count">{openCount}</span>}</button>)}</nav><div className="ra-side-end"><div className="ra-side-message"><I n="help" size={19} /><div><strong>Apoio, não vigilância.</strong><small>Facilite o trabalho de cada pessoa.</small></div></div><div className="ra-side-user"><div className="ra-avatar">CR</div><div><strong>Camila Rocha</strong><small>Gestora de equipe</small></div></div></div></aside>{mobileMenu && <button className="ra-menu-overlay" aria-label="Fechar menu" tabIndex={-1} onClick={() => {setMobileMenu(false);requestAnimationFrame(()=>menuToggle.current?.focus())}} />}
 <div className="ra-main" inert={mobileMenu||undefined}><header className="ra-top"><div className="ra-top-left"><button className="ra-mobile-toggle" ref={menuToggle} onClick={() => setMobileMenu(!mobileMenu)} aria-label={mobileMenu?"Fechar menu":"Abrir menu"} aria-expanded={mobileMenu} aria-controls="ra-menu"><I n="menu" /></button><span className="ra-breadcrumb">Espaço empresarial <span>/</span> {draft ? "Editor de procedimento" : navs.find((n) => n.id === page)?.label}</span><span className="ra-mobile-brand"><Brand /></span></div><div className="ra-top-actions">{!productionAccounts&&<span className="ra-demo"><span /> Demonstração</span>}<button className="ra-theme" aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"} onClick={() => setDark(!dark)}><I n={dark ? "sun" : "moon"} size={19} /></button><button className="ra-theme rit-exit" onClick={onExit} aria-label={productionAccounts?"Sair":"Trocar perfil da demonstração"} title={productionAccounts?"Sair":"Trocar perfil"}><I n="back" size={17} /><span>{productionAccounts?"Sair":"Trocar perfil"}</span></button><span className="ra-avatar small">CR</span></div></header>
 <main className="ra-content" id="ra-content" ref={mainRef} tabIndex={-1}>
 {notice && <div className="ra-notice" role="status"><I n="check" /><span>{notice}</span><button aria-label="Dispensar aviso" onClick={() => setNotice("")}><I n="close" size={17} /></button></div>}
 {draft ? <section className="ra-editor"><button className="ra-text-btn" onClick={() => visit("procedures")}><I n="back" size={18} /> Voltar aos procedimentos</button><div className="ra-heading"><div><div className="ra-eyebrow">EDITOR DE CONTEÚDO</div><h1>{procedures.some((p) => p.id === draft.id) ? "Editar procedimento" : "Novo procedimento"}</h1><p>Divida a tarefa em instruções curtas, uma ação por etapa.</p></div><div className="ra-heading-actions"><button className="ra-secondary" onClick={() => {
    setPreview(!preview);
    setPreviewStep(0);
    window.scrollTo(0, 0);
  }}><I n="eye" size={18} />{preview ? "Voltar ao editor" : "Pr\xE9via"}</button><button className="ra-primary" onClick={() => save(true)}><I n="check" size={18} /> Publicar</button></div></div>{error && <div className="ra-error" role="alert">{error}</div>}
 <div className={"ra-editor-grid " + (preview ? "ra-preview-mode" : "")}><div className="ra-editor-main"><section className="ra-panel ra-form-panel"><div className="ra-panel-heading"><div><h2>Informações do procedimento</h2><p>Identificação e setor responsável.</p></div><StateTag value={draft.status} /></div><div className="ra-form-fields"><label>Nome do procedimento<input value={draft.name} onChange={(e) => setDraft({
    ...draft,
    name: e.target.value
  })} placeholder="Ex.: Organizar os materiais" required /></label><label>Setor<select value={draft.sector} onChange={(e) => setDraft({
    ...draft,
    sector: e.target.value
  })}><option>Operações</option><option>Estoque</option><option>Administrativo</option><option>Atendimento</option></select></label></div></section>
 <section className="ra-panel ra-form-panel"><h2>Regras de publicação e execução</h2><label className="rit-checklist"><input type="checkbox" checked={!!draft.requiresReview} onChange={e=>setDraft({...draft,requiresReview:e.target.checked})}/> Exigir revisão antes de publicar</label><label className="rit-checklist"><input type="checkbox" checked={!!draft.requiresAck} onChange={e=>setDraft({...draft,requiresAck:e.target.checked})}/> Exigir confirmação de ciência na conclusão</label><p>Se exigir revisão, salve o rascunho, registre a revisão da versão salva e depois publique.</p></section><div className="ra-editor-section"><h2>Etapas da tarefa</h2><p>Use frases diretas e imagens que correspondam à ação.</p></div>
 {draft.steps.map((s, i) => <section className="ra-panel ra-step-edit" key={i}><header><span className="ra-step-number">{i + 1}</span><strong>Etapa {i + 1}</strong><button aria-label={"Remover etapa " + (i + 1)} disabled={draft.steps.length === 1} className="ra-icon-btn" onClick={() => {
    setDraft({
      ...draft,
      steps: draft.steps.filter((_, j) => j !== i)
    });
    setPreviewStep(0);
  }}><I n="trash" size={19} /></button></header><label>Instrução principal<input value={s.title} onChange={(e) => updateStep(i, {
    title: e.target.value
  })} placeholder="Ex.: Pegue uma caixa vazia." /></label><label>Detalhe opcional<textarea rows={2} value={s.detail} onChange={(e) => updateStep(i, {
    detail: e.target.value
  })} placeholder="Acrescente somente o necessário." /></label><label>Explicação complementar em linguagem simples (opcional)<textarea rows={3} maxLength={1200} value={s.plain||""} onChange={e=>updateStep(i,{plain:e.target.value})} placeholder="Escreva um exemplo ou explique a mesma ação com palavras mais familiares."/><small>Revise para manter todas as condições e cuidados. A instrução original continuará visível.</small></label><label>Checklist da etapa (opcional; um item por linha)<textarea rows={3} value={(s.checklist||[]).join("\n")} onChange={e=>updateStep(i,{checklist:e.target.value.split("\n")})} placeholder="Conferir a etiqueta\nVerificar a quantidade"/></label><ClarityReview step={s}/><label className="ra-file"><I n="upload" size={20} /><span>{s.media || "Selecionar foto ou \xE1udio (opcional)"}<small>{remote?"Arquivo protegido no servidor · até 4 MB na hospedagem.":"Arquivo salvo neste navegador · até 8 MB."}</small></span><input type="file" accept="image/*,audio/*" aria-label={"Selecionar m\xEDdia da etapa " + (i + 1)} onChange={async(e) => {
    const f=e.target.files?.[0];
    if(!f)return;
    try{const media=await (remote?remote.uploadMedia(f):addDemoMedia(f));updateStep(i,{...media,altText:"",transcript:""});setError('')}
    catch(err){setError(err.message||'Não foi possível selecionar o arquivo.')}
  }} /></label>{remote&&<ScreenCapture onAttach={async file=>{const media=await remote.uploadMedia(file);updateStep(i,{...media,altText:"",transcript:""})}}/>}{s.mediaType?.startsWith("image/")&&<label>Descrição da imagem<textarea maxLength={600} rows={2} value={s.altText||""} onChange={e=>updateStep(i,{altText:e.target.value})} placeholder="Descreva o que é importante observar na imagem."/></label>}{s.mediaType?.startsWith("audio/")&&<label>Transcrição do áudio<textarea maxLength={3000} rows={4} value={s.transcript||""} onChange={e=>updateStep(i,{transcript:e.target.value})} placeholder="Escreva todas as informações importantes faladas no áudio."/></label>}</section>)}
 <button className="ra-add-step" onClick={() => setDraft({
    ...draft,
    steps: [...draft.steps, blankStep()]
  })}><I n="plus" /> Adicionar etapa</button><div className="ra-editor-bottom"><button className="ra-secondary" onClick={() => save(false)}>Salvar rascunho</button><button className="ra-primary" onClick={() => save(true)}>Publicar procedimento<I n="arrow" /></button></div></div>
 <aside className="ra-editor-aside">{remote?.workspace&&procedures.some(p=>p.id===draft.id)&&<ProcedureGovernance key={"governance-"+draft.id} api={remote.workspace()} procedure={procedures.find(p=>p.id===draft.id)}/>}{remote?.workspace&&procedures.some(p=>p.id===draft.id)&&<ProcedureHistory key={"history-"+draft.id} api={remote.workspace()} procedureId={draft.id}/>}<section className="ra-panel ra-guide"><div className="ra-guide-icon"><I n="help" size={23} /></div><h3>Uma boa instrução</h3><p>Mais fácil de lembrar, entender e executar.</p><ul><li><I n="check" size={16} />Uma ação de cada vez.</li><li><I n="check" size={16} />Palavras simples.</li><li><I n="check" size={16} />Foto do ambiente, quando possível.</li><li><I n="check" size={16} />Apoio humano sempre disponível.</li></ul></section><section className="ra-panel ra-preview"><span className="ra-eyebrow">PRÉVIA DO JOVEM</span><h3>{draft.name || "Nome do procedimento"}</h3><div className="ra-preview-inner"><div className="ra-preview-progress"><span>Etapa {Math.min(previewStep + 1, draft.steps.length)} de {draft.steps.length}</span><span>{Math.min(previewStep + 1, draft.steps.length)} / {draft.steps.length}</span></div><div className="ra-preview-art">{draft.steps[Math.min(previewStep, draft.steps.length - 1)]?.mediaType?.startsWith("image/") ? <img src={draft.steps[Math.min(previewStep, draft.steps.length - 1)]?.mediaUrl} alt="Prévia da imagem da etapa" style={{
    width: "100%",
    height: "100%",
    objectFit: "contain"
  }} /> : <I n={draft.icon} size={62} />}</div>{draft.steps[Math.min(previewStep, draft.steps.length - 1)]?.mediaType?.startsWith("audio/") && <audio controls src={draft.steps[Math.min(previewStep, draft.steps.length - 1)]?.mediaUrl} style={{
    width: "100%"
  }} />}<h3>{draft.steps[Math.min(previewStep, draft.steps.length - 1)]?.title || "Sua instru\xE7\xE3o aparecer\xE1 aqui."}</h3><p>{draft.steps[Math.min(previewStep, draft.steps.length - 1)]?.detail || "Detalhe opcional."}</p><div className="ra-preview-buttons"><button className="ra-preview-back" disabled={previewStep === 0} onClick={() => setPreviewStep((i) => Math.max(0, i - 1))} aria-label="Etapa anterior"><I n="back" size={17} /></button><button className="ra-preview-cta" onClick={() => setPreviewStep((i) => (i + 1) % draft.steps.length)}>{previewStep >= draft.steps.length - 1 ? "Rever do in\xEDcio" : "Pr\xF3xima etapa"}<I n="arrow" size={17} /></button></div></div><p className="ra-caption">Visualização ilustrativa. {preview ? "A pr\xE9via \xE9 atualizada enquanto voc\xEA edita." : "Use a pr\xE9via para conferir a clareza da instru\xE7\xE3o."}</p></section></aside></div></section> : page === "overview" ? <><div className="ra-heading"><div><div className="ra-eyebrow">ESPAÇO EMPRESARIAL</div><h1>Visão geral</h1><p>Organize procedimentos e ofereça apoio à sua equipe.</p></div><button className="ra-primary" onClick={() => edit()}><I n="plus" size={20} /> Novo procedimento</button></div>
 <div className="ra-welcome"><div><span className="ra-welcome-label"><span /> ACESSIBILIDADE NA PRÁTICA</span><h2>Trabalho com mais autonomia.</h2><p>Transforme rotinas em instruções que cada pessoa possa acompanhar.</p></div><div className="ra-welcome-art rit-admin-art" aria-hidden="true"><Doodle name="reading-side" /><span><Sticker name="checklist" /></span></div></div>
 <div className="ra-metrics"><button className="ra-stat" onClick={() => visit("procedures")}><span className="ra-stat-icon purple"><I n="book" size={22} /></span><div><span>Procedimentos publicados</span><strong>{published}</strong><small>{procedures.length - published} em rascunho</small></div><I n="arrow" size={17} /></button><button className="ra-stat" onClick={() => visit("team")}><span className="ra-stat-icon mint"><I n="users" size={22} /></span><div><span>Colaboradores</span><strong>{employees.length}</strong><small>Cadastrados na equipe</small></div><I n="arrow" size={17} /></button><button className="ra-stat" onClick={() => visit("requests")}><span className="ra-stat-icon sand"><I n="message" size={22} /></span><div><span>Solicitações abertas</span><strong>{openCount}</strong><small>Aguardando apoio</small></div><I n="arrow" size={17} /></button></div>
 {remote?.workspace&&<PillarSwitcher onOperations={()=>visit("operations")} onAccess={()=>visit("access")}/>}<LaunchChecklist employees={employees} procedures={procedures} onPage={visit} owner={owner}/><div className="ra-overview-grid"><section className="ra-panel"><div className="ra-panel-heading"><div><h2>Procedimentos</h2><p>Materiais de apoio da equipe.</p></div><button className="ra-text-btn" onClick={() => visit("procedures")}>Ver todos <I n="arrow" size={16} /></button></div><ProcedureTable items={procedures.slice(0, 4)} compact /></section><section className="ra-panel ra-support-panel"><div className="ra-panel-heading"><div><h2>Pedidos de ajuda</h2><p>Responda a quem precisa de apoio.</p></div><span className="ra-count-badge">{openCount}</span></div><RequestList /><button className="ra-panel-link" onClick={() => visit("requests")}>Todas as solicitações<I n="arrow" size={17} /></button></section></div></> : page === "procedures" ? <><div className="ra-heading"><div><div className="ra-eyebrow">BIBLIOTECA DE APOIO</div><h1>Procedimentos</h1><p>Crie, edite e atribua instruções acessíveis.</p></div><button className="ra-primary" onClick={() => edit()}><I n="plus" /> Novo procedimento</button></div><section className="ra-panel"><div className="ra-filterbar"><div className="ra-search"><I n="search" size={19} /><input aria-label="Buscar procedimento" placeholder="Buscar procedimento" value={search} onChange={(e) => setSearch(e.target.value)} /></div><div className="ra-segment">{["Todos", "Publicado", "Rascunho"].map((x) => <button key={x} className={filter === x ? "selected" : ""} onClick={() => setFilter(x)}>{x === "Publicado" ? "Publicados" : x === "Rascunho" ? "Rascunhos" : x}</button>)}</div></div><ProcedureTable items={shown} /><div className="ra-table-footer">{shown.length} procedimento(s)</div></section></> : page === "team" ? <><div className="ra-heading"><div><div className="ra-eyebrow">SUA EQUIPE</div><h1>Colaboradores</h1><p>Organize o acesso aos procedimentos, sem coletar diagnósticos. O administrador pode gerar códigos de acesso para os colaboradores.</p></div>{owner&&<button className="ra-primary" onClick={() => openModal("employee")}><I n="plus" /> Cadastrar colaborador</button>}</div><section className="ra-panel"><div className="ra-filterbar"><div className="ra-search"><I n="search" /><input placeholder="Buscar colaborador" aria-label="Buscar colaborador" value={search} onChange={(e) => setSearch(e.target.value)} /></div></div><div className="ra-table-wrap"><table className="ra-table"><thead><tr><th>Colaborador</th><th>Função</th><th>Setor</th><th>Procedimentos atribuídos</th><th>Acesso</th></tr></thead><tbody>{employees.filter((e) => [e.name, e.role, e.sector].some((x) => x.toLowerCase().includes(search.toLowerCase()))).map((e) => <tr key={e.id}><td><div className="ra-employee-name"><span className="ra-avatar">{e.initials}</span><strong>{e.name}</strong></div></td><td>{e.role}</td><td>{e.sector}</td><td>{procedures.filter((p) => p.assigned.includes(e.id)).length}</td><td>{remote?(e.disabled?<span>Acesso revogado</span>:owner?<><button className="ra-text-btn" onClick={async()=>{if(!window.confirm("Gerar um novo código? O antigo deixará de funcionar."))return;try{const result=await remote.rotateCode(e.id);setNotice("Novo código de "+e.name+": "+result.accessCode)}catch(error){setNotice(error.message)}}}>Gerar código</button>{productionAccounts&&<button className="ra-text-btn" onClick={async()=>{if(!window.confirm("Revogar o acesso de "+e.name+"? O histórico será preservado."))return;try{await remote.revokeEmployee(e.id);setNotice("Acesso revogado. Conta liberada.")}catch(error){setNotice(error.message)}}}>Revogar acesso</button>}</>:<span>Restrito ao administrador</span>):<code className="ra-code">{employeeCode(e)}</code>}</td></tr>)}</tbody></table></div></section></> : page === "requests" ? <><div className="ra-heading"><div><div className="ra-eyebrow">APOIO HUMANO</div><h1>Solicitações de ajuda</h1><p>Acompanhe pedidos feitos voluntariamente pelos colaboradores.</p></div><span className="ra-count-badge big">{openCount} abertas</span></div><section className="ra-panel ra-all-requests"><div className="ra-panel-heading"><div><h2>Solicitações recebidas</h2><p>Contexto da atividade em que a pessoa solicitou ajuda.</p></div></div><RequestList full /></section></> : page === "operations" ? <OperationsHub remote={remote} manager employees={employees} procedures={procedures} onTasks={()=>visit("procedures")} onQuestions={()=>visit("questions")} onAssistant={()=>visit("assistant")} onTeams={()=>visit("groups")} onReview={id=>{const p=procedures.find(x=>x.id===id);if(p)edit(p);else visit("procedures")}}/> : page === "access" ? <AccessHub prefs={accessPrefs} onPreference={onAccessPreference} onTasks={()=>visit("procedures")} onQuestions={()=>visit("questions")} onHelp={()=>visit("requests")}/> : page === "groups" ? <Teams remote={remote} manager employees={employees} procedures={procedures}/> : page === "questions" ? <Questions remote={remote} manager/> : page === "assistant" ? <Assistant remote={remote} onQuestions={()=>visit("questions")}/> : page === "managers" ? <ManagerAccess api={remote.workspace()} enabled={productionAccounts}/> : page === "billing" ? <Billing api={remote?.workspace?.()} employeeCount={employees.length} /> : <><div className="ra-heading"><div><div className="ra-eyebrow">SEU ESPAÇO</div><h1>Preferências</h1><p>Personalize a aparência do painel.</p></div></div><section className="ra-panel ra-preferences"><label><span><strong>Modo escuro</strong><small>Use o tema escuro no painel empresarial.</small></span><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /></label></section></>}
 <footer className="ra-footer"><span>ritmo. empresas</span><span>{productionAccounts?"Ritmo · Espaço empresarial":"Protótipo · Dados ilustrativos"}</span></footer>
 </main></div>
 {modal && <div className="ra-modal-backdrop" onClick={closeModal}><div className="ra-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="ra-modal-title" onClick={(e) => e.stopPropagation()}><button className="ra-close" onClick={closeModal} aria-label="Fechar"><I n="close" /></button>
 {modal === "assign" ? <><h2 id="ra-modal-title">Atribuir procedimento</h2><p>Selecione os colaboradores que poderão consultar esta tarefa.</p><div className="ra-options">{employees.map((e) => <label key={e.id}><input type="checkbox" checked={chosen.includes(e.id)} onChange={(ev) => setChosen((xs) => ev.target.checked ? [...xs, e.id] : xs.filter((x) => x !== e.id))} /><span className="ra-avatar small">{e.initials}</span><span><strong>{e.name}</strong><small>{e.role}</small></span></label>)}</div>{error && <div className="ra-error" role="alert">{error}</div>}<button className="ra-primary" onClick={assign}>Salvar atribuições<I n="check" /></button></> : modal === "employee" ? <><h2 id="ra-modal-title">Cadastrar colaborador</h2><p>Preencha apenas as informações necessárias.</p><label>Nome<input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nome completo" /></label><label>Função<select value={newRole} onChange={(e) => setNewRole(e.target.value)}><option>Jovem aprendiz</option><option>Assistente</option><option>Colaborador</option></select></label><label>Setor<select value={newSector} onChange={(e) => setNewSector(e.target.value)}><option>Operações</option><option>Estoque</option><option>Administrativo</option><option>Atendimento</option></select></label>{error && <div className="ra-error" role="alert">{error}</div>}<button className="ra-primary" onClick={addEmployee}>Cadastrar<I n="check" /></button></> : selectedRequest ? <><h2 id="ra-modal-title">Solicitação de ajuda</h2><p>{selectedRequest.person} · {selectedRequest.time}</p><StateTag value={selectedRequest.resolved ? "Resolvida" : "Aberta"} /><div className="ra-request-context"><strong>{selectedRequest.procedure}</strong><p>{selectedRequest.step}</p></div>{!selectedRequest.resolved ? <><label>Nota de atendimento (opcional)<textarea rows={3} placeholder="Ex.: A orientação foi realizada pessoalmente." value={requestNote} onChange={(e) => setRequestNote(e.target.value)} /></label>{error && <div className="ra-error" role="alert">{error}</div>}<button className="ra-primary" onClick={resolve}>Marcar como resolvida<I n="check" /></button></> : <><p>A solicitação já foi atendida.</p>{selectedRequest.note && <div className="ra-request-context"><strong>Nota de atendimento</strong><p>{selectedRequest.note}</p></div>}</>}</> : null}
 <button className="ra-secondary" onClick={closeModal}>Fechar</button></div></div>}
 </div>;
};
export {
  Admin,
  employeeCode,
  startEmployees,
  startRequests,
  starting
};
