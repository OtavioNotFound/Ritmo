import { useState, useEffect, useRef, useCallback } from "react";
import { Admin, starting, startEmployees, startRequests, employeeCode } from "./Admin";
import { EmployeeView, WorkArt } from "./Employee";
import "./Entry.css";
import {useDemoState} from '../services/useDemoState.js';
import {clearDemo,validPlan,reviseProgress} from '../services/demoStore.js';
import {restoreDemoMedia,clearDemoMedia} from '../services/media.js';
import { RitmoIcon as Icon, EntryArt, Doodle } from "./Expressive";
function Logo() {
  return <div className="rx-logo"><svg aria-hidden="true" width="36" height="35" viewBox="0 0 35 34"><path d="M4 24V12a5 5 0 0 1 10 0v8a5 5 0 0 0 10 0V8" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><circle cx="30" cy="26" r="3.2" fill="currentColor" /></svg><span>ritmo.</span></div>;
}
function Visual() {
  return <div className="rx-visual rit-expressive-entry">
    <div className="rx-visual-heading"><span><i /> TRABALHO COM AUTONOMIA</span><h2>Cada pessoa tem<br />o seu ritmo.</h2><p>Apoio para aprender, fazer e pedir ajuda.</p></div>
    <EntryArt />
    <div className="rx-visual-foot"><span>CLAREZA</span><i /><span>ACESSIBILIDADE</span><i /><span>APOIO HUMANO</span></div>
  </div>;
}
function Preference({
  icon,
  title,
  detail,
  on,
  change
}) {
  return <label className="rx-pref"><span className="rx-pref-icon"><Icon n={icon} /></span><span><strong>{title}</strong><small>{detail}</small></span><input type="checkbox" checked={on} onChange={change} /></label>;
}
const RitmoApp = () => {
  const [screen, setScreen] = useState("choose");
  const [role, setRole] = useState("employee");
  const [storageError,setStorageError]=useState(false);
  const fail=useCallback(()=>setStorageError(true),[]);
  const [onboarded, setOnboarded] = useDemoState('onboarded',{},fail);
  const [step, setStep] = useState(0);
  const [employeeId, setEmployeeId] = useState("e1");
  const [employeePrefs, setEmployeePrefs] = useDemoState('preferences',{},fail);
  const prefs = employeePrefs[employeeId] || { dark: false, large: false, calm: false };
  const { dark: employeeDark, large, calm } = prefs;
  function pref(key, action) {
    setEmployeePrefs((old) => {
      const p = old[employeeId] || { dark: false, large: false, calm: false };
      return { ...old, [employeeId]: { ...p, [key]: typeof action === "function" ? action(p[key]) : action } };
    });
  }
  const setEmployeeDark = (a) => pref("dark", a), setLarge = (a) => pref("large", a), setCalm = (a) => pref("calm", a);
  const [adminDark, setAdminDark] = useDemoState('admin-theme',false,fail);
  const [savedPlan, setPlan] = useDemoState('plan','pilot',fail);
  const plan=validPlan(savedPlan);
  const [procedures, setProcedures] = useDemoState('procedures',starting,fail);
  const [employees, setEmployees] = useDemoState('employees',startEmployees,fail);
  const [requests, setRequests] = useDemoState('requests',startRequests,fail);
  const employee = employees.find((e) => e.id === employeeId) || employees[0];
  const [userProgress, setUserProgress] = useDemoState('progress',{e1:{p1:1,p2:0,p3:2}},fail);
  const progress = userProgress[employeeId] || {};
  const setProgress = (action) => setUserProgress((old) => ({ ...old, [employeeId]: typeof action === "function" ? action(old[employeeId] || {}) : action }));
  const [mediaReady,setMediaReady]=useState(false);
  useEffect(()=>{
    let alive=true;restoreDemoMedia(procedures).then(restored=>{if(alive){setProcedures(restored);setMediaReady(true);}}).catch(()=>{if(alive)setMediaReady(true)});
    return()=>{alive=false}
  },[]);
  function onProcedureRevised(id,oldSteps,newSteps){setUserProgress(previous=>reviseProgress(previous,oldSteps,newSteps,id))}
  async function resetDemo(){
    if(!window.confirm('Restaurar os dados de exemplo? Os procedimentos, registros e arquivos locais criados nesta demonstração serão apagados.'))return;
    await clearDemoMedia();
    if(clearDemo()){window.location.reload()}else{setStorageError(true)}
  }
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [audioStatus, setAudioStatus] = useState("");
  const heading = useRef(null);
  const initial = useRef(true);
  const dark = role === "employee" ? employeeDark : adminDark;
  function toggleTheme() {
    role === "employee" ? setEmployeeDark((v) => !v) : setAdminDark((v) => !v);
  }
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, [screen, step]);
  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  function stop() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }
  function choose(r) {
    setRole(r);
    setCode("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setError("");
    setScreen("login");
  }
  function back() {
    stop();
    setError("");
    setScreen("choose");
  }
  function enter(key) {
    setError("");
    setAudioStatus("");
    setStep(0);
    setScreen(onboarded[key] ? "app" : "welcome");
    setCode("");setEmail("");setPassword("");
  }
  function authenticate(e) {
    e.preventDefault();
    if (role === "employee") {
      const account = employees.find((e2) => employeeCode(e2) === code.trim().toUpperCase());
      if (!account) {
        setError("C\xF3digo n\xE3o encontrado. Confira com sua equipe ou use RITMO26.");
        return;
      }
      setEmployeeId(account.id);
      enter(account.id);
      return;
    }
    if (role === "manager" && (email.trim().toLowerCase() !== "camila@exemplo.com" || password !== "ritmo-demo")) {
      setError("Use os dados de exemplo indicados abaixo.");
      return;
    }
    enter("manager");
  }
  function finish() {
    stop();
    setOnboarded((p) => ({
      ...p,
      [role === "employee" ? employeeId : "manager"]: true
    }));
    setScreen("app");
  }
  function play() {
    if (playing) {
      stop();
      return;
    }
    if (!("speechSynthesis" in window)) {
      setAudioStatus("O \xE1udio depende do navegador. Voc\xEA ainda pode ler a instru\xE7\xE3o.");
      return;
    }
    const u = new SpeechSynthesisUtterance("Pegue uma caixa vazia. Escolha uma caixa limpa.");
    u.lang = "pt-BR";
    u.rate = 0.9;
    u.onend = () => setPlaying(false);
    u.onerror = () => {
      setPlaying(false);
      setAudioStatus("N\xE3o foi poss\xEDvel ler a instru\xE7\xE3o neste navegador.");
    };
    setPlaying(true);
    setAudioStatus("");
    window.speechSynthesis.speak(u);
  }
  if (!mediaReady) return <div className="rit-loading" role="status"><Logo/><p>Preparando seu espaço...</p></div>;
  if (screen === "app") return <>{storageError&&<div className="rit-storage-alert" role="status">Não foi possível salvar neste navegador. As alterações podem ser perdidas ao atualizar.</div>}{role === "employee" ? <EmployeeView key={employeeId} employee={employee} procedures={procedures} requests={requests} onRequest={(r) => setRequests((old) => [r, ...old])} dark={employeeDark} setDark={setEmployeeDark} large={large} setLarge={setLarge} calm={calm} setCalm={setCalm} progress={progress} setProgress={setProgress} onExit={back} /> : <Admin procedures={procedures} setProcedures={setProcedures} employees={employees} setEmployees={setEmployees} requests={requests} setRequests={setRequests} dark={adminDark} setDark={setAdminDark} onExit={back} plan={plan} setPlan={setPlan} onProcedureRevised={onProcedureRevised} />}</>;
  return <div className={"rx " + (dark ? "rx-dark " : "") + (calm ? "rx-calm " : "") + (large ? "rx-large " : "")}><header className="rx-header"><Logo /><div className="rx-header-right"><span className="rx-demo"><i /> Demonstração navegável</span><button className="rx-theme" onClick={toggleTheme} aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}><Icon n={dark ? "sun" : "moon"} size={20} /></button></div></header>
 <main className={"rx-layout " + (screen !== "choose" ? "rx-welcome-layout" : "")}>
 <div className="rx-content">
 {screen === "choose" ? <section className="rx-section"><span className="rx-kicker"><i /> SEU ESPAÇO DE TRABALHO</span><h1 tabIndex={-1} ref={heading}>Oi! Vamos começar.</h1><p className="rx-lead">Escolha como você quer entrar no Ritmo.</p><div className="rx-roles">
 <button className="rx-role" onClick={() => choose("employee")}><span className="rx-role-icon purple"><Icon n="person" size={28} /></span><span><strong>Sou colaborador</strong><small>Acesse suas tarefas e instruções.</small></span><Icon n="arrow" /></button>
 <button className="rx-role" onClick={() => choose("manager")}><span className="rx-role-icon green"><Icon n="building" size={28} /></span><span><strong>Sou da empresa</strong><small>Gerencie procedimentos e ofereça apoio.</small></span><Icon n="arrow" /></button>
 </div><div className="rx-privacy"><Icon n="lock" size={18} /><p>Versão de demonstração. Não use dados pessoais ou senhas reais.</p></div></section> : screen === "login" ? <section className="rx-section"><button className="rx-back" onClick={back}><Icon n="back" size={19} /> Voltar</button><span className="rx-kicker"><i /> {role === "employee" ? "MEU ESPA\xC7O" : "ESPA\xC7O EMPRESARIAL"}</span><h1 tabIndex={-1} ref={heading}>{role === "employee" ? "Entre no seu espa\xE7o." : "Bem-vindo de volta."}</h1><p className="rx-lead">{role === "employee" ? "Use o c\xF3digo de acesso que sua equipe enviou." : "Entre para organizar o apoio \xE0 sua equipe."}</p>
 <form onSubmit={authenticate} className="rx-form">
 {role === "employee" ? <label>Código de acesso<input autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} placeholder="RITMO26" maxLength={16} required /></label> : <><label>E-mail da empresa<input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="camila@exemplo.com" required /></label><label>Senha de demonstração<span className="rx-password"><input autoComplete="off" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}><Icon n={showPassword ? "eyeOff" : "eye"} size={19} /></button></span></label></>}
 {error && <div className="rx-error" role="alert">{error}</div>}
 <button type="submit" className="rx-primary">Entrar <Icon n="arrow" /></button><div className="rx-demo-login"><div><strong>Teste sem uma conta real</strong><small>{role === "employee" ? "C\xF3digo: RITMO26" : "camila@exemplo.com \xB7 ritmo-demo"}</small></div><button type="button" className="rx-use" onClick={() => {
    if (role === "employee") setCode("RITMO26");
    else {
      setEmail("camila@exemplo.com");
      setPassword("ritmo-demo");
    }
    setError("");
  }}>Usar exemplo</button></div>
 </form></section> : <section className="rx-section rx-onboarding"><div className="rx-steps" aria-label={"Etapa " + (step + 1) + " de " + (role === "employee" ? 3 : 2)}>{Array.from({
    length: role === "employee" ? 3 : 2
  }, (_, i) => <span key={i} className={i <= step ? "active" : ""} />)}</div><span className="rx-kicker"><i /> {step + 1} DE {role === "employee" ? 3 : 2} · CONHEÇA O RITMO</span>
 {role === "employee" ? step === 0 ? <><span className="rx-welcome-icon rit-welcome-doodle"><Doodle name="loving" /></span><h1 tabIndex={-1} ref={heading}>Oi, {employee.name.split(" ")[0]}!</h1><p className="rx-lead">Este é o seu espaço. Aqui você pode fazer suas tarefas, uma etapa de cada vez, e pedir ajuda quando precisar.</p><div className="rx-onboarding-box"><Icon n="steps" /><div><strong>Observe, ouça e faça.</strong><p>Você pode ler as instruções, ouvir o áudio e voltar para qualquer etapa.</p></div></div><div className="rx-onboarding-box"><Icon n="help" /><div><strong>Pedir ajuda faz parte.</strong><p>Seu responsável pode te orientar quando você precisar.</p></div></div></> : step === 1 ? <><h1 tabIndex={-1} ref={heading}>Do seu jeito.</h1><p className="rx-lead">Escolha o que deixa o Ritmo mais confortável. Você pode mudar isso depois.</p><div className="rx-pref-list"><Preference icon="moon" title="Modo escuro" detail="Fundo escuro e letras claras." on={employeeDark} change={() => setEmployeeDark(!employeeDark)} /><Preference icon="text" title="Texto maior" detail="Instruções com letras maiores." on={large} change={() => setLarge(!large)} /><Preference icon="motion" title="Menos movimento" detail="Sem animações e transições." on={calm} change={() => setCalm(!calm)} /></div></> : <><h1 tabIndex={-1} ref={heading}>Vamos testar?</h1><p className="rx-lead">Experimente uma instrução antes de começar.</p><div className="rx-practice"><div className="rx-practice-top"><span>INSTRUÇÃO DE EXEMPLO</span><Icon n="steps" /></div><div className="rx-practice-art"><WorkArt step={0} /></div><h2>Pegue uma caixa vazia.</h2><p>Escolha uma caixa limpa.</p><button className="rx-outline" onClick={play}><Icon n={playing ? "stop" : "volume"} />{playing ? "Parar leitura" : "Ouvir instru\xE7\xE3o"}</button><div role="status" className="rx-audio-status">{audioStatus}</div></div></> : step === 0 ? <><span className="rx-welcome-icon green"><Icon n="building" size={34} /></span><h1 tabIndex={-1} ref={heading}>Olá, Camila.</h1><p className="rx-lead">Seu espaço empresarial está pronto. Transforme as rotinas da equipe em instruções mais acessíveis.</p><div className="rx-onboarding-box"><Icon n="steps" /><div><strong>Organize procedimentos.</strong><p>Crie etapas curtas e compartilhe com os colaboradores.</p></div></div><div className="rx-onboarding-box"><Icon n="help" /><div><strong>Ofereça apoio humano.</strong><p>Receba pedidos voluntários de ajuda, sem monitoramento de produtividade.</p></div></div></> : <><h1 tabIndex={-1} ref={heading}>Seu primeiro procedimento.</h1><p className="rx-lead">Use uma ação de cada vez e uma linguagem clara.</p><div className="rx-mini-checklist">{["Escreva uma instru\xE7\xE3o simples.", "Adicione uma foto ou \xE1udio, se necess\xE1rio.", "Confira a pr\xE9via e publique.", "Atribua o procedimento \xE0 sua equipe."].map((t, i) => <div key={t}><span>{i + 1}</span><strong>{t}</strong></div>)}</div></>}
 <div className="rx-onboard-actions">{step > 0 && <button className="rx-outline" onClick={() => {
    stop();
    setStep((s) => s - 1);
  }}><Icon n="back" /> Voltar</button>}<button className="rx-primary" onClick={() => {
    stop();
    step === (role === "employee" ? 2 : 1) ? finish() : setStep((s) => s + 1);
  }}>{step === (role === "employee" ? 2 : 1) ? role === "employee" ? "Ir para meu dia" : "Abrir painel" : "Continuar"}<Icon n="arrow" /></button></div><button className="rx-skip" onClick={finish}>Pular introdução</button>
 </section>}
 </div><Visual /></main>
 <footer className="rx-footer"><span>ritmo. — Um passo de cada vez.</span><span>Dados fictícios · PI 2026 · <a href="/credits.html" target="_blank" rel="noreferrer">Créditos de arte</a></span><button className="rx-reset" onClick={resetDemo}>Restaurar demonstração</button></footer>{storageError&&<div className="rit-storage-alert" role="status">Não foi possível salvar neste navegador.</div>}</div>;
};
export {
  RitmoApp
};
