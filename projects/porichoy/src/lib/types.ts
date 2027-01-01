export type ThemeId = 'neon' | 'cinematic' | 'bento' | 'editorial';
export type Profile = {
  name:string; role:string; location:string; email:string; phone:string; bio:string;
  accent:string; avatar:string; website:string; skills:string[]; projects:{title:string;description:string;image:string;url:string}[];
  services:string[]; socials:{label:string;url:string}[];
};
export const defaultProfile:Profile = {
  name:'Alex Morgan', role:'Creative Developer & Digital Designer', location:'Dhaka, Bangladesh',
  email:'hello@example.com', phone:'+880 1XXX-XXXXXX',
  bio:'I build thoughtful digital experiences where clean engineering meets expressive design. I turn complex ideas into useful, memorable products.',
  accent:'#a78bfa', avatar:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=85',
  website:'', skills:['Creative Development','UI Engineering','Interaction Design','React','Brand Systems'],
  projects:[
    {title:'Northstar Digital',description:'A refined digital presence for a modern creative studio.',image:'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=85',url:'#'},
    {title:'Form & Function',description:'A product experience built around clarity and momentum.',image:'https://images.unsplash.com/photo-1558655146-d09347e92766?w=900&auto=format&fit=crop&q=85',url:'#'},
    {title:'Open Horizons',description:'Visual storytelling for a new generation of makers.',image:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&auto=format&fit=crop&q=85',url:'#'}
  ],
  services:['Portfolio Website','UI/UX Design','Frontend Development'],
  socials:[{label:'LinkedIn',url:'https://linkedin.com'},{label:'GitHub',url:'https://github.com'},{label:'Instagram',url:'https://instagram.com'}]
};
export const themes = [
  {id:'neon' as const,name:'Neon Dev',category:'Developer',description:'A high-energy digital home for builders and technologists.',tag:'DARK / TECH'},
  {id:'cinematic' as const,name:'Cinematic',category:'Photographer & Video',description:'Immersive imagery, generous space and editorial motion.',tag:'VISUAL / IMMERSIVE'},
  {id:'bento' as const,name:'Bento',category:'Designer & Freelancer',description:'A modular canvas for multi-disciplinary creative work.',tag:'MODULAR / CREATIVE'},
  {id:'editorial' as const,name:'Editorial',category:'Professional',description:'A calm, confident profile built on typography and trust.',tag:'TIMELESS / REFINED'}
];