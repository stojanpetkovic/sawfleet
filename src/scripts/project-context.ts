import { isActiveName } from '../config/coverage';
export interface ProjectContext { city?: string; project_summary?: string; estimate_range?: string; permit_summary?: string; updated?: number; }
const key = 'sf_project_context';
let memory: ProjectContext = {};
export function readProjectContext(): ProjectContext {
  try { const saved=JSON.parse(sessionStorage.getItem(key)||'{}'); if(saved.updated && Date.now()-saved.updated<7200000) return saved; } catch {}
  return memory;
}
export function saveProjectContext(update: ProjectContext) {
  let previous=readProjectContext();
  if(update.city && previous.city && update.city!==previous.city) previous={};
  memory={...previous,...update,updated:Date.now()};
  try {sessionStorage.setItem(key,JSON.stringify(memory));} catch {}
  syncProjectForms();
}
export function trackTool(name:string,properties:Record<string,string|boolean>={}) {
  const w=window as typeof window & {gtag?:(...args:unknown[])=>void};
  w.gtag?.('event',name,properties);
}
export function syncProjectForms() {
  const context=readProjectContext();
  document.querySelectorAll<HTMLFormElement>('[data-project-request]').forEach(form=>{
    const city=form.querySelector<HTMLSelectElement>('[data-project-city]')!;
    if(context.city && [...city.options].some(o=>o.value===context.city)) city.value=context.city;
    for(const [selector,value] of [['[data-project-summary]',context.project_summary],['[data-estimate-range]',context.estimate_range],['[data-permit-summary]',context.permit_summary]]) {
      const input=form.querySelector<HTMLInputElement>(selector!);if(input)input.value=value||'';
    }
    setCoverage(form,city);
  });
}
function setCoverage(form:HTMLFormElement,city:HTMLSelectElement) {
  const active=isActiveName(city.value);
  form.querySelector<HTMLInputElement>('[data-project-coverage]')!.value=city.value?(active?'active':'not-yet-active'):'';
  form.querySelector<HTMLElement>('[data-project-coverage-note]')!.textContent=active ? 'Matching is active in your area. Response and quote availability depend on the professional.' : city.value ? `We are adding professionals in ${city.value}. We will try to match your request, but cannot promise a response.` : 'Matching is active in the Fort Lauderdale area. Elsewhere we will try to find a professional, but cannot promise a response.';
}
const queryCity=new URLSearchParams(location.search).get('city');
if(location.pathname==='/contact-us/' && queryCity) {
  const citySelect=document.querySelector<HTMLSelectElement>('[data-project-city]');
  if(citySelect && [...citySelect.options].some(o=>o.value===queryCity)) saveProjectContext({city:queryCity});
}
syncProjectForms();
document.querySelectorAll<HTMLFormElement>('[data-project-request]').forEach(form=>{
  const city=form.querySelector<HTMLSelectElement>('[data-project-city]')!;
  city.addEventListener('change',()=>{
    // A budget or permit answer for another city must never accompany this lead.
    const context=readProjectContext();
    if(context.city && context.city!==city.value) {
      for(const selector of ['[data-project-summary]','[data-estimate-range]','[data-permit-summary]']) form.querySelector<HTMLInputElement>(selector)!.value='';
    } else {
      for(const [selector,value] of [['[data-project-summary]',context.project_summary],['[data-estimate-range]',context.estimate_range],['[data-permit-summary]',context.permit_summary]]) form.querySelector<HTMLInputElement>(selector!)!.value=value||'';
    }
    setCoverage(form,city);
  });
});
