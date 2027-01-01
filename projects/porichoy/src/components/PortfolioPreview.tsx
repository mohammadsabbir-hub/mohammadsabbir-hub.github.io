import {motion} from 'framer-motion';
import type {Profile,ThemeId} from '../lib/types';
export default function PortfolioPreview({profile:p,theme,compact=false}:{profile:Profile;theme:ThemeId;compact?:boolean}){
 const isNeon=theme==='neon', isCinema=theme==='cinematic', isBento=theme==='bento';
 return <div className={`portfolio-preview theme-${theme} ${compact?'compact':''}`} style={{"--pv-accent":p.accent} as React.CSSProperties}>
  <div className="preview-top"><span className="preview-mark">{p.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><span>{isNeon?'AVAILABLE FOR WORK':'PORTFOLIO / 2027'}</span><span>MENU +</span></div>
  <section className="pv-hero">
   {isCinema&&<img className="pv-backdrop" src={p.projects[0]?.image} alt=""/>}
   <div className="pv-kicker">{p.role}</div>
   <h2>{isNeon?<>BUILDING<br/><em>WHAT'S NEXT.</em></>:isCinema?<>Stories<br/>in <em>focus.</em></>:isBento?<>A little bit<br/><em>of everything.</em></>:<>A practice<br/>of <em>purpose.</em></>}</h2>
   <div className="pv-profile"><img src={p.avatar} alt={p.name}/><div><strong>{p.name}</strong><small>{p.location}</small></div></div>
   <p className="pv-bio">{p.bio}</p>
  </section>
  <section className="pv-work"><div className="pv-section-head"><span>SELECTED WORK</span><span>01 — 0{p.projects.length}</span></div><div className="pv-projects">{p.projects.slice(0,3).map((x,i)=><motion.div key={x.title} className="pv-project" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.08}}><img src={x.image} alt=""/><b>{x.title}</b><small>{x.description}</small></motion.div>)}</div></section>
  <div className="pv-foot">© {new Date().getFullYear()} {p.name} <span>MADE WITH INTENTION</span></div>
 </div>
}
