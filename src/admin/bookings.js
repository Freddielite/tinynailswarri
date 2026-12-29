import {naira} from '../data.js'
import {at,fmt,nowMins,today} from '../dates.js'
export const STATUS={pending:'Awaiting deposit',proof:'Check payment',confirmed:'Confirmed',completed:'Done',no_show:'No-show',cancelled:'Cancelled',blocked:'Time off'}
export const stateOf=b=>b.status==='pending'&&b.proof?'proof':b.status
export const live=b=>!['cancelled','blocked'].includes(b.status)
export const past=b=>b.day<today()||(b.day===today()&&b.start+b.mins<=nowMins())
export const phoneKey=p=>{const d=(p||'').replace(/\D/g,'');return d.startsWith('0')&&d.length===11?'234'+d.slice(1):d}
export const tell=(site,b,kind)=>{
  const v={name:b.name.split(' ')[0],service:b.service,date:fmt(b.day,{weekday:'long',day:'numeric',month:'long'}),time:at(b.start),address:site.find.address,price:naira(b.price),deposit:naira(b.deposit),balance:naira(Math.max(0,b.price-(b.paid||b.deposit)))}
  const text=kind?site.messages[kind].replace(/\{(\w+)\}/g,(m,k)=>v[k]??m):''
  return`https://wa.me/${phoneKey(b.phone)}${text?`?text=${encodeURIComponent(text)}`:''}`
}
export const stranded=b=>b.paid>0&&b.status==='cancelled'
export const clash=e=>e.code==='23P01'?'That overlaps another booking or time off. Pick another time.':e.message
export function clientsOf(rows){
  const m=new Map()
  rows.filter(b=>live(b)&&b.phone).forEach(b=>{
    const k=phoneKey(b.phone),c=m.get(k)||{key:k,name:b.name,phone:b.phone,visits:0,spent:0,missed:0,rows:[]}
    c.rows.push(b);c.name=b.name||c.name
    if(b.status==='completed'){c.visits++;c.spent+=b.price}
    if(b.status==='no_show')c.missed++
    m.set(k,c)
  })
  const t=today()
  return[...m.values()].map(c=>({...c,next:c.rows.find(b=>b.day>=t&&['pending','confirmed'].includes(b.status)),last:c.rows.filter(b=>b.status==='completed').at(-1)}))
}
