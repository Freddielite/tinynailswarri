import {useEffect,useMemo,useState} from 'react'
import {db} from '../db.js'
import {naira,duration} from '../data.js'
import {depositFor,safePhoto} from '../site.js'
import {DEFS,cleanDesign,row} from '../nails.js'
import {addDays,at,fmt,fromInput,toInput,today} from '../dates.js'
import {STATUS,clash,clientsOf,past,stateOf,tell} from './bookings.js'
import {Field,Modal,Num,Pick,Sure,Text,useDesk} from './parts.jsx'
export const Tag=({b})=><span className={`tag ${stateOf(b)}`}>{STATUS[stateOf(b)]}</span>
export const Wa=({b,kind,children,className='lnk'})=>{const {site}=useDesk();return <a className={className} target="_blank" rel="noreferrer" href={tell(site,b,kind)}>{children}</a>}
const DateIn=({label,value,onChange,...p})=><Field label={label}><input type="date" value={value} required onChange={e=>e.target.value&&onChange(e.target.value)} {...p}/></Field>
const TimeIn=({label,value,onChange})=><Field label={label}><input type="time" step="900" value={toInput(value)} required onChange={e=>e.target.value&&onChange(fromInput(e.target.value))}/></Field>
export function Details({b,onClose}){
  const {save,say,site,openNew}=useDesk(),[e,setE]=useState({day:b.day,start:b.start,mins:b.mins,price:b.price,deposit:b.deposit,note:b.note}),[proof,setProof]=useState(null),[pics,setPics]=useState([]),[busy,setBusy]=useState(false)
  useEffect(()=>{setE({day:b.day,start:b.start,mins:b.mins,price:b.price,deposit:b.deposit,note:b.note})},[b.id])
  useEffect(()=>{if(!b.proof)return;let on=true;db.storage.from('proofs').createSignedUrl(b.proof,600).then(({data,error})=>on&&setProof(error?{error:error.message}:{url:data.signedUrl}));return()=>{on=false}},[b.proof])
  useEffect(()=>{if(!b.pictures?.length)return;let on=true;db.storage.from('ideas').createSignedUrls(b.pictures,3600).then(({data})=>on&&setPics((data||[]).filter(p=>p.signedUrl)));return()=>{on=false}},[b.id])
  const run=async(v,done)=>{setBusy(true);const ok=await save(b.id,v,done);setBusy(false);return ok}
  const dirty=Object.keys(e).some(k=>e[k]!==b[k]),moved=e.day!==b.day||e.start!==b.start
  const nails=cleanDesign(b.design)
  const look=site.looks.items.find(l=>l.id===b.look),photo=safePhoto(look?.photo||(/^w[1-7]$/.test(b.look)?`/img/${b.look}.jpg`:''))
  if(b.status==='blocked')return <Modal side title="Time off" onClose={onClose}><p className="big">{fmt(b.day,{weekday:'long',day:'numeric',month:'long'})}</p><p>{b.mins>=1440?'All day':`${at(b.start)} to ${at(b.start+b.mins)}`}</p>{b.note&&<p>{b.note}</p>}<Sure className="b" ask="Tap again to open it up" onYes={async()=>await run({status:'cancelled'},'Time opened up again')&&onClose()}>Open this time again</Sure></Modal>
  const on=['pending','confirmed'].includes(b.status)
  return <Modal side title={b.name||'Booking'} onClose={onClose}>
    <div className="between"><Tag b={b}/><span className="soft">{b.source==='online'?'Booked online':'Added by you'}</span></div>
    <p className="big">{fmt(b.day,{weekday:'long',day:'numeric',month:'long'})}, {at(b.start)}</p>
    <p>{b.service}, {duration(b.mins)}</p>
    {b.paid>0&&(b.status==='cancelled'?<p className="money bad">{naira(b.paid)} was paid online, but this booking is not in the calendar. Offer a new time below, or refund it in Paystack.</p>:<p className="money">{naira(b.paid)} deposit paid online</p>)}
    <div className="acts">
      {b.status==='pending'&&<button className="b" disabled={busy} onClick={()=>run({status:'confirmed'},'Booking confirmed')}>Confirm booking</button>}
      {b.status==='confirmed'&&(past(b)||b.day===today())&&<><button className="b" disabled={busy} onClick={()=>run({status:'completed'},'Marked as done')}>Mark as done</button><button className="b ghost" disabled={busy} onClick={()=>run({status:'no_show'},'Marked as a no-show')}>No-show</button></>}
      {['completed','no_show'].includes(b.status)&&<button className="b ghost" onClick={()=>run({status:'confirmed'},'Set back to confirmed')}>Undo</button>}
      {b.status==='cancelled'&&b.day>=today()&&<button className="b" onClick={()=>run({status:'confirmed'},'Booking restored')}>Restore booking</button>}
      <button className="b ghost" onClick={()=>{onClose();openNew({name:b.name,phone:b.phone,service:b.service})}}>Book again</button>
    </div>
    <section><h3>Message {b.name.split(' ')[0]}</h3><div className="acts"><Wa b={b}>Open chat</Wa>{b.status==='confirmed'&&<><Wa b={b} kind="confirm">Send confirmation</Wa><Wa b={b} kind="remind">Send reminder</Wa><Wa b={b} kind="move">Send new time</Wa></>}{b.status==='cancelled'&&<Wa b={b} kind="cancel">Send cancellation</Wa>}<a className="lnk" href={`tel:${b.phone.replace(/[^\d+]/g,'')}`}>Call {b.phone}</a></div></section>
    {(b.idea||photo||nails||b.pictures?.length>0)&&<section><h3>What they want</h3>{b.pictures?.length>0&&(pics.length?<div className="wants">{pics.map((p,i)=><a key={p.path||i} href={p.signedUrl} target="_blank" rel="noreferrer"><img src={p.signedUrl} alt={`Picture ${i+1} from the client, opens full size`}/></a>)}</div>:<p className="soft">Loading their pictures…</p>)}{nails&&<svg className="mynails" viewBox="0 0 336 250" role="img" aria-label="Their design, thumb to little finger" dangerouslySetInnerHTML={{__html:`<defs>${DEFS}</defs>${row(nails)}`}}/>}{photo&&<img className="want" src={photo} alt={look?.name||'Chosen look'}/>}{look&&<p><b>{look.name}</b></p>}{b.idea&&<p className="pre">{b.idea}</p>}</section>}
    <section><h3>Payment screenshot</h3>{!b.proof?<p className="soft">{b.paid?'Not needed. Paystack confirmed the payment.':'Not uploaded.'}</p>:proof?.error?<p>{proof.error}</p>:proof?<a href={proof.url} target="_blank" rel="noreferrer"><img className="receipt" src={proof.url} alt="Payment screenshot, opens full size"/></a>:<p className="soft">Loading…</p>}</section>
    <form onSubmit={async x=>{x.preventDefault();if(await run({...e,price:e.price??0,deposit:e.deposit??0},moved?'Booking moved':'Changes saved')&&moved)say('Moved. Use “Send new time” to let them know.')}}>
      <h3>Edit booking</h3>
      <div className="two2"><DateIn label="Day" value={e.day} onChange={day=>setE({...e,day})}/><TimeIn label="Time" value={e.start} onChange={start=>setE({...e,start})}/></div>
      <div className="three"><Num label="Minutes" value={e.mins} onChange={mins=>setE({...e,mins:mins||1})}/><Num label="Price (₦)" value={e.price} onChange={price=>setE({...e,price})}/><Num label="Deposit (₦)" value={e.deposit} onChange={deposit=>setE({...e,deposit})}/></div>
      <p className="soft">{b.extras>0&&`The price includes ${naira(b.extras)} for their design. `}Balance to collect: {naira(Math.max(0,(e.price||0)-(b.paid||e.deposit||0)))}</p>
      <Text area label="Private note" hint="Only you can see this." value={e.note} onChange={note=>setE({...e,note})}/>
      <div className="between"><button className="b" disabled={!dirty||busy}>Save changes</button>{on&&<Sure className="lnk red" ask="Tap again to cancel it" onYes={()=>run({status:'cancelled'},'Booking cancelled')}>Cancel booking</Sure>}</div>
    </form>
  </Modal>
}
export function NewBooking({start:from={},onClose}){
  const {rows,services,site,add}=useDesk(),list=services.filter(s=>s.active),first=list.find(s=>s.name===from.service)||list[0]
  const shape=s=>s?{service:s.name,mins:s.mins,price:s.price,deposit:depositFor(site,s)}:{service:'',mins:60,price:0,deposit:0}
  const [b,setB]=useState({name:from.name||'',phone:from.phone||'',day:from.day||today(),start:from.start??600,note:'',...shape(first)}),[busy,setBusy]=useState(false)
  const clients=useMemo(()=>clientsOf(rows),[rows]),set=k=>v=>setB(x=>({...x,[k]:v}))
  return <Modal side title="New booking" onClose={onClose}><form onSubmit={async e=>{e.preventDefault();setBusy(true);const ok=await add([{...b,name:b.name.trim(),price:b.price??0,deposit:b.deposit??0,status:'confirmed',source:'salon'}],'Booking added');setBusy(false);ok&&onClose()}}>
    <Text label="Client name" value={b.name} required maxLength={80} list="names" onChange={v=>{const c=clients.find(c=>c.name===v);setB({...b,name:v,phone:c&&!b.phone?c.phone:b.phone})}}/><datalist id="names">{clients.map(c=><option key={c.key} value={c.name}>{c.phone}</option>)}</datalist>
    <Text label="Phone number" type="tel" value={b.phone} onChange={set('phone')} maxLength={20}/>
    <Pick label="Service" value={b.service} onChange={v=>setB({...b,...shape(list.find(s=>s.name===v))})} options={list.map(s=>[s.name,`${s.name}, ${naira(s.price)}`])}/>
    <div className="two2"><DateIn label="Day" value={b.day} onChange={set('day')}/><TimeIn label="Time" value={b.start} onChange={set('start')}/></div>
    <div className="three"><Num label="Minutes" value={b.mins} onChange={v=>set('mins')(v||1)}/><Num label="Price (₦)" value={b.price} onChange={set('price')}/><Num label="Deposit (₦)" value={b.deposit} onChange={set('deposit')}/></div>
    <Text area label="Private note" value={b.note} onChange={set('note')}/>
    <button className="b" disabled={busy||!b.service}>Add booking</button></form></Modal>
}
export function TimeOff({start:from={},onClose}){
  const {add}=useDesk(),[t,setT]=useState({from:from.day||today(),to:from.day||today(),all:from.start===undefined,a:from.start??720,b:(from.start??720)+60,note:''}),[busy,setBusy]=useState(false)
  const go=async e=>{e.preventDefault();const days=[];for(let d=t.from;d<=t.to&&days.length<60;d=addDays(d,1))days.push(d)
    setBusy(true);const ok=await add(days.map(day=>({day,start:t.all?0:t.a,mins:t.all?1440:t.b-t.a,service:'Time off',note:t.note,status:'blocked',source:'salon'})),'Time off added',days.length>1?'One of those days already has a booking. Move or cancel it first.':'There is already a booking in that time. Move or cancel it first.');setBusy(false);ok&&onClose()}
  return <Modal side title="Block time off" onClose={onClose}><form onSubmit={go}>
    <div className="two2"><DateIn label="From" value={t.from} onChange={v=>setT({...t,from:v,to:t.to<v?v:t.to})}/><DateIn label="To" value={t.to} min={t.from} onChange={to=>setT({...t,to})}/></div>
    <label className="tog"><input type="checkbox" checked={t.all} onChange={e=>setT({...t,all:e.target.checked})}/><i/><span>All day</span></label>
    {!t.all&&<div className="two2"><TimeIn label="Start" value={t.a} onChange={a=>setT({...t,a})}/><TimeIn label="End" value={t.b} onChange={b=>setT({...t,b})}/></div>}
    <Text label="Reason (only you see this)" value={t.note} onChange={note=>setT({...t,note})}/>
    <button className="b" disabled={busy||(!t.all&&t.b<=t.a)||t.to<t.from}>Block this time</button></form></Modal>
}
