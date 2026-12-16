import './Brand.css';

// The RT ligature is shared by the favicon and all product wordmarks.
const rtBody = 'M0 143C0 97 38 68 79 68c23 0 37 13 37 33 21-23 49-33 86-33V30Q202 0 232 0h32q30 0 30 30v165q0 30 31 30h23q29 0 29 30v23q0 31-30 31h-66c-49 0-79-31-79-81v-81h-14c-51 0-86 37-86 81v49q0 32-32 32H33Q0 309 0 277Z';
const rtAccent = 'M294 68h84q22 0 22 22v35q0 22-22 22h-84Z';

export function Brand({className = '', company = false}) {
  return <div className={className}>
    <svg className="ritmo-brand-lockup" viewBox="0 0 1235 309" role="img" aria-label="Ritmo" focusable="false">
      <path fill="var(--ritmo-logo-ink)" d={rtBody}/>
      <path fill="var(--ritmo-logo-accent)" d={rtAccent}/>
      <g transform="translate(470 30)" fill="var(--ritmo-logo-ink)">
        <path d="M0 132c0-40 25-68 64-68h24q23 0 23 23v10q0 22-23 22h-8c-17 0-25 13-25 30v66q0 25-25 25h-5q-25 0-25-25Z"/>
        <circle cx="154" cy="29" r="29"/>
        <rect x="126" y="66" width="56" height="174" rx="24"/>
        <path d="M204 42q0-24 24-24h8q24 0 24 24v22h26q22 0 22 22v9q0 22-22 22h-26v50q0 19 19 19h7q22 0 22 22v10q0 22-22 22h-21c-38 0-61-23-61-62Z"/>
        <path d="M322 134c0-44 29-72 69-72 24 0 43 12 54 28 13-18 32-28 58-28 45 0 70 31 70 75v79q0 24-24 24h-8q-24 0-24-24v-80q0-19-18-19t-18 19v80q0 24-24 24h-8q-24 0-24-24v-80q0-19-18-19t-18 19v80q0 24-24 24h-9q-24 0-24-24Z"/>
        <path fillRule="evenodd" d="M674 58a91 91 0 1 1 0 182 91 91 0 1 1 0-182Zm0 56a35 35 0 1 0 0 70 35 35 0 1 0 0-70Z"/>
      </g>
    </svg>
    {company && <small>EMPRESAS</small>}
  </div>;
}
