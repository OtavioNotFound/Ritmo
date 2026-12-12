export const DEMO_PREFIX = 'ritmo:demo:v1:';
export const DEMO_KEYS = ['onboarded','preferences','admin-theme','plan','procedures','employees','requests','progress'];
export function readDemo(key, fallback, storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(DEMO_PREFIX + key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : fallback;
    if (typeof fallback === 'object') return parsed && !Array.isArray(parsed) && typeof parsed === 'object' ? parsed : fallback;
    return typeof parsed === typeof fallback ? parsed : fallback;
  } catch { return fallback; }
}
export function saveDemo(key,value,storage = globalThis.localStorage) {
  try {
    if(!storage) return false;
    storage.setItem(DEMO_PREFIX + key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
export function clearDemo(storage = globalThis.localStorage) {
  try { for (const key of DEMO_KEYS) storage?.removeItem(DEMO_PREFIX + key); return true; }
  catch { return false; }
}
// Blob URLs are tab-local; keep the IndexedDB reference instead.
export function serializeProcedures(procedures) {
  return procedures.map(p => ({...p, steps:p.steps.map(({mediaUrl,...rest}) => rest)}));
}
export function validPlan(p) { return ['pilot','essencial','equipe'].includes(p)?p:'pilot'; }
export function procedureAccess(procedures, employeeId) {
  return procedures.filter(p=>p.status==='Publicado' && p.assigned.includes(employeeId));
}
export function demoAccessCode(employee) {
  return employee.id==='e1'?'RITMO26':'RITMO-'+employee.id.toUpperCase().slice(-8);
}
export function reviseProgress(progress, oldSteps, nextSteps, procedureId) {
  if (JSON.stringify(oldSteps.map(({mediaUrl,...s})=>s)) === JSON.stringify(nextSteps.map(({mediaUrl,...s})=>s))) return progress;
  return Object.fromEntries(Object.entries(progress).map(([id, entries])=>[id,Object.fromEntries(Object.entries(entries).filter(([p])=>p!==procedureId))]));
}
