import { useState, useRef, useEffect } from "react";
import "./Billing.css";
const plans = [
  { id: "essencial", name: "Essencial", price: 99, limit: 10, desc: "Para come\xE7ar com uma pequena equipe.", features: ["At\xE9 10 colaboradores", "Procedimentos e instru\xE7\xF5es multim\xEDdia", "Pedidos de ajuda e prefer\xEAncias acess\xEDveis"] },
  { id: "equipe", name: "Equipe", price: 249, limit: 30, desc: "Para mais setores e colaboradores.", features: ["At\xE9 30 colaboradores", "Todos os recursos do Essencial", "Organiza\xE7\xE3o de procedimentos por setor"] }
];
const currency = (value) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
function Check() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4 10-10" /></svg>;
}
function Arrow() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}
function Billing({ plan, setPlan, employeeCount }) {
  const [selected, setSelected] = useState(null);
  const [method, setMethod] = useState("pix");
  const [confirmed, setConfirmed] = useState(false);
  const dialog = useRef(null);
  const focusBack = useRef(null);
  const current = plans.find((p) => p.id === plan);
  const choice = plans.find((p) => p.id === selected);
  useEffect(() => {
    if (!choice) return;
    dialog.current?.querySelector("button")?.focus();
    const h = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const els = Array.from(dialog.current?.querySelectorAll("button:not([disabled]), input:not([disabled])") || []);
        if (els.length && (e.shiftKey && document.activeElement === els[0] || !e.shiftKey && document.activeElement === els[els.length - 1])) {
          e.preventDefault();
          (e.shiftKey ? els[els.length - 1] : els[0]).focus();
        }
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [selected]);
  function close() {
    setSelected(null);
    focusBack.current?.focus();
  }
  return <section className="rb"><div className="ra-heading"><div><div className="ra-eyebrow">ASSINATURA EMPRESARIAL</div><h1>Plano e assinatura</h1><p>A empresa contrata o apoio. O colaborador usa sem custo.</p></div><span className="rb-pilot-tag"><i /> Demonstração</span></div>
 <div className="rb-current ra-panel"><div><span className="ra-eyebrow">SEU PLANO ATUAL</span><h2>{current?.name || "Piloto de demonstra\xE7\xE3o"}</h2><p>{current ? "Assinatura simulada \xB7 mensal" : "Conhe\xE7a os recursos antes de contratar."}</p></div><div className="rb-current-price"><strong>{current ? currency(current.price) : "R$ 0"}</strong><span>/mês</span></div><div className="rb-usage"><div><strong>Colaboradores cadastrados</strong><span>{employeeCount} {current ? "de " + current.limit : ""}</span></div><div className="rb-meter"><i style={{ width: current ? Math.min(100, employeeCount / current.limit * 100) + "%" : "0%" }} /></div><small>{current ? "Todos os colaboradores t\xEAm acesso \xE0s instru\xE7\xF5es." : "No piloto, use os dados fict\xEDcios sem cobran\xE7a."}</small></div></div>
 {confirmed && <div className="ra-notice" role="status"><Check /> Plano atualizado nesta demonstração. Nenhum pagamento foi realizado.</div>}
 <div className="rb-heading"><div><h2>Escolha um plano</h2><p>Valores propostos para validar o modelo de negócio do PI.</p></div><span>COBRANÇA MENSAL</span></div>
 <div className="rb-plans">{plans.map((p) => <article className={"rb-plan ra-panel " + (p.id === "essencial" ? "recommended" : "")} key={p.id}><div className="rb-plan-top"><h3>{p.name}</h3>{p.id === "essencial" && <span>PARA COMEÇAR</span>}</div><p>{p.desc}</p><div className="rb-price"><strong>{currency(p.price)}</strong><span>/mês</span></div><div className="rb-divider" /><ul>{p.features.map((f) => <li key={f}><Check />{f}</li>)}</ul><button className={p.id === "essencial" ? "ra-primary" : "ra-secondary"} disabled={plan === p.id || employeeCount > p.limit} onClick={() => {
    focusBack.current = document.activeElement;
    setMethod("pix");
    setSelected(p.id);
  }}>{plan === p.id ? "Plano atual" : employeeCount > p.limit ? "Limite insuficiente" : "Simular contrata\xE7\xE3o"}{plan !== p.id && employeeCount <= p.limit && <Arrow />}</button></article>)}</div>
 <aside className="rb-note"><div className="rb-note-icon"><Check /></div><div><strong>Uma assinatura, acesso para toda a equipe.</strong><p>O valor é uma hipótese comercial, não uma pesquisa de disposição a pagar. Nenhuma cobrança, cartão ou integração financeira é feita neste protótipo.</p></div></aside>
 {choice && <div className="ra-modal-backdrop" onClick={close}><div className="ra-modal rb-dialog" role="dialog" aria-modal="true" aria-labelledby="rb-dialog-title" ref={dialog} onClick={(e) => e.stopPropagation()}><button className="ra-close" onClick={close} aria-label="Fechar">×</button><h2 id="rb-dialog-title">Simular assinatura</h2><p>Revise o plano. Este é um teste do fluxo comercial.</p><div className="rb-order"><div><strong>Plano {choice.name}</strong><small>Até {choice.limit} colaboradores</small></div><strong>{currency(choice.price)}/mês</strong></div><fieldset className="rb-method"><legend>Forma de pagamento simulada</legend>{["pix", "cart\xE3o"].map((m) => <label key={m}><input name="rb-method" type="radio" checked={method === m} onChange={() => setMethod(m)} /><span>{m === "pix" ? "Pix" : "Cart\xE3o"}</span></label>)}</fieldset><p className="rb-warning">Não serão solicitados dados de pagamento e nenhum valor será cobrado.</p><button className="ra-primary" onClick={() => {
    setPlan(choice.id);
    setConfirmed(true);
    close();
  }}>Confirmar simulação <Check /></button><button className="ra-secondary" onClick={close}>Cancelar</button></div></div>}
 </section>;
}
export {
  Billing
};
