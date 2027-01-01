import type {Profile,ThemeId} from './types';
import {defaultProfile} from './types';
const KEY='porichoy.studio.v1';
export type StudioState={profile:Profile;theme:ThemeId};
export function loadState():StudioState {
  try { const raw=localStorage.getItem(KEY); if(raw){const v=JSON.parse(raw);return {profile:{...defaultProfile,...v.profile},theme:v.theme||'neon'};} } catch {}
  return {profile:defaultProfile,theme:'neon'};
}
export function saveState(state:StudioState){localStorage.setItem(KEY,JSON.stringify(state));}
export function downloadJSON(state:StudioState){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a');a.href=url;a.download='porichoy-portfolio-content.json';a.click();URL.revokeObjectURL(url);
}
export function exportWebsite(state:StudioState){
  const p=state.profile; const safe=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
  const projects=p.projects.map(x=>`<article class="project"><img src="${safe(x.image)}" alt=""><div><h3>${safe(x.title)}</h3><p>${safe(x.description)}</p></div></article>`).join('');
  const skills=p.skills.map(x=>`<span>${safe(x)}</span>`).join('');
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(p.name)} — Portfolio</title><style>*{box-sizing:border-box}body{margin:0;background:#0a0b10;color:#f5f4f8;font:16px/1.6 Inter,system-ui,sans-serif}main{max-width:1050px;margin:auto;padding:8vw 6vw}small,.muted{color:#a6a4b0}.eyebrow{letter-spacing:.18em;text-transform:uppercase;font-size:12px;color:${p.accent}}h1{font-size:clamp(3rem,9vw,7rem);line-height:.98;letter-spacing:-.07em;margin:24px 0}h2{font-size:2rem;letter-spacing:-.04em}.hero{padding:7vh 0 12vh;border-bottom:1px solid #292832}.bio{max-width:650px;font-size:1.2rem;color:#c8c6d0}.chips{display:flex;flex-wrap:wrap;gap:10px;margin:30px 0}.chips span{border:1px solid #34323e;padding:8px 14px;border-radius:99px;color:#d4d1dc}.projects{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}.project{background:#15151e;border:1px solid #292832;border-radius:18px;overflow:hidden}.project img{width:100%;height:190px;object-fit:cover}.project div{padding:18px}.project p{color:#aaa8b4}.contact{margin-top:80px;padding:30px;border:1px solid #34323e;border-radius:20px}@media(max-width:600px){main{padding:30px 22px}}</style></head><body><main><section class="hero"><div class="eyebrow">${safe(p.role)}</div><h1>${safe(p.name)}<span style="color:${p.accent}">.</span></h1><p class="bio">${safe(p.bio)}</p><p class="muted">${safe(p.location)} · ${safe(p.email)}</p><div class="chips">${skills}</div></section><section><h2>Selected work</h2><div class="projects">${projects}</div></section><section class="contact"><div class="eyebrow">LET'S CONNECT</div><h2>Have a project in mind?</h2><p>${safe(p.email)} · ${safe(p.phone)}</p></section></main></body></html>`;
  const blob=new Blob([html],{type:'text/html'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='index.html';a.click();URL.revokeObjectURL(url);
}