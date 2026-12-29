import {createContext,useContext} from 'react'
import {db} from './db.js'
import {DEFAULTS,SERVICES,naira} from './data.js'
import {DESIGNS,setPalette} from './nails.js'
import {DAYS,at,dow,nowMins,today} from './dates.js'
export const Site=createContext(null)
export const useSite=()=>useContext(Site)
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
// saved settings on top of the defaults, so a section added later still has content
export const merge=saved=>Object.fromEntries(Object.entries(DEFAULTS).map(([k,d])=>[k,obj(d)?{...d,...(obj(saved?.[k])?saved[k]:{})}:saved?.[k]??d]))
export async function fetchSite(){
  const [site,services]=await Promise.all([db.from('site').select('content').eq('id',1).maybeSingle(),db.from('services').select('*').eq('active',true).order('pos')])
  if(site.error||services.error)throw site.error||services.error
  return{...merge(site.data?.content),services:services.data.length?services.data:SERVICES}
}
export const fallback=()=>({...merge({}),services:SERVICES})
export const HEX=/^#[0-9a-f]{6}$/i
export const safePhoto=u=>/^(https:\/\/|\/img\/|blob:)/.test(u||'')?u:''
export function applyLook(site){
  const root=document.documentElement.style
  for(const k in DEFAULTS.theme)root.setProperty('--'+k,HEX.test(site.theme[k])?site.theme[k]:DEFAULTS.theme[k])
  root.setProperty('--logo',`url(${JSON.stringify(safePhoto(site.logo)||DEFAULTS.logo)})`)
  document.title=site.seo.title
  document.querySelector('meta[name=description]')?.setAttribute('content',site.seo.description)
}
export const setPolish=site=>setPalette(site.builder.colors.filter(c=>c.name&&HEX.test(c.hex)))
export const depositFor=(site,s)=>s.deposit??Math.min(site.booking.deposit,s.price)
// what a design adds, line by line; `open` lists choices that cost extra but have no price yet
export function extrasFor(site,S){
  const x=site.builder.extras||{},lines=[],unpriced=[],count={}
  const add=(name,each,n,costs)=>{if(each>0)lines.push({name,amount:each*n});else if(each==null&&costs)unpriced.push(name)}
  add(`${S.len.toLowerCase()} length`,x.lengths?.[S.len],1,/long/i.test(S.len))
  S.nails.forEach(n=>{count[n.design]=(count[n.design]||0)+2})
  for(const d in count)add(DESIGNS[d]||'plain colour',x.designs?.[d],count[d],['Leopard','3D flowers','Charms'].includes(d))
  add(S.finish.toLowerCase(),x.finishes?.[S.finish],1,false)
  return{lines,unpriced,total:lines.reduce((n,l)=>n+l.amount,0)}
}
export const fill=(text,site)=>(text||'').replaceAll('{deposit}',naira(site.booking.deposit)).replaceAll('{phone}',site.find.phone)
export const groups=list=>{const m=new Map();list.forEach(s=>m.set(s.grp||'Other',[...(m.get(s.grp||'Other')||[]),s]));return[...m]}
const mins=h=>Math.round(h*60)
export const open=(site,day)=>{const h=site.booking.hours[dow(day)];return h&&[mins(h[0]),mins(h[1])]}
// Monday first, with neighbouring days that share the same hours joined up
export const hoursList=site=>{
  const out=[]
  for(const d of [1,2,3,4,5,6,0]){
    const h=site.booking.hours[d],text=h?`${at(mins(h[0]))} to ${at(mins(h[1]))}`:'Closed',last=out.at(-1)
    last?.text===text?last.days.push(d):out.push({days:[d],text})
  }
  return out.map(r=>({...r,label:r.days.length===1?DAYS[r.days[0]]:`${DAYS[r.days[0]]} to ${DAYS[r.days.at(-1)]}`}))
}
export function openStatus(site){
  const day=dow(today()),now=nowMins(),h=site.booking.hours[day]
  if(h&&now<mins(h[0]))return`Opens today at ${at(mins(h[0]))}`
  if(h&&now<mins(h[1]))return`Open now until ${at(mins(h[1]))}`
  for(let i=1;i<8;i++){const n=site.booking.hours[(day+i)%7];if(n)return`Closed now. Opens ${DAYS[(day+i)%7]} at ${at(mins(n[0]))}`}
  return'Closed for now'
}
