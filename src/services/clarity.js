// Editorial heuristics only: no diagnosis, compliance score or automatic rewriting.
const words=s=>(s.match(/[\p{L}\p{N}]+/gu)||[]).length;
export function reviewStep(step){
 const title=step.title||'', detail=step.detail||'', text=title+' '+detail;
 const suggestions=[];
 if(words(title)>16)suggestions.push('A instrução principal é longa. Revise se pode separar as ações em etapas menores.');
 if(words(detail)>65)suggestions.push('O detalhe contém bastante texto. Considere parágrafos curtos ou exemplos.');
 const acronyms=[...new Set(text.match(/\b[A-ZÁÉÍÓÚÇ]{3,}\b/g)||[])].slice(0,5);
 if(acronyms.length)suggestions.push('Confira se estas siglas estão explicadas: '+acronyms.join(', ')+'.');
 if(/\b(conforme acima|conforme abaixo|como de costume|de praxe|quando necessário|adequadamente|normalmente)\b/iu.test(text))suggestions.push('Há uma referência que pode depender de contexto. Explique concretamente a condição, o local ou a ação esperada.');
 if(!step.detail?.trim()&&!step.plain?.trim())suggestions.push('Se houver condições, riscos ou exemplos importantes, acrescente-os no detalhe.');
 if(step.mediaType?.startsWith('image/')&&!step.altText?.trim())suggestions.push('Descreva a informação útil na imagem para quem não pode vê-la.');
 if(step.mediaType?.startsWith('audio/')&&!step.transcript?.trim())suggestions.push('Inclua uma transcrição para quem não pode ouvir o áudio.');
 return suggestions;
}
export const feedbackLabels={clear:'Entendi a etapa',confusing:'Não entendi a instrução',example:'Faltou um exemplo',image:'Faltou apoio visual',outdated:'Pode estar desatualizada'};
