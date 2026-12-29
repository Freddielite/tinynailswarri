import {useState} from 'react'
import {db} from '../db.js'
import {naira,duration} from '../data.js'
import {depositFor,groups,safePhoto} from '../site.js'
import {DAYS,at} from '../dates.js'
import {Field,Icon,Modal,Num,Photo,Pick,Sure,Text,Toggle,useDesk} from './parts.jsx'
export function Services(){
  const {services,reloadServices,say,site}=useDesk(),[ed,setEd]=useState(null)
  const move=async(s,d)=>{
    // swap with the neighbour, then renumber so positions never tie
    const a=[...services],i=a.indexOf(s);[a[i],a[i+d]]=[a[i+d],a[i]]
    const res=await Promise.all(a.map((x,n)=>x.pos===n+1?null:db.from('services').update({pos:n+1}).eq('id',x.id)))
    const bad=res.find(r=>r?.error);if(bad)say(bad.error.message,true);reloadServices()
  }
  return <><div className="top"><div><h1>Services</h1><p>Changes here go live as soon as you save.</p></div><button className="b" onClick={()=>setEd({name:'',grp:services.at(-1)?.grp||'',price:null,mins:60,note:'',photo:'',active:true,builder:false,deposit:null})}><Icon n="plus"/>Add a service</button></div>
    {groups(services).map(([g,list])=><section className="card" key={g}><h2>{g}</h2>{list.map(s=>{const i=services.indexOf(s);return <div className={s.active?'svr':'svr off'} key={s.id}><button className="rb" onClick={()=>setEd(s)}>{safePhoto(s.photo)?<img src={s.photo} alt=""/>:<span className="av">?</span>}<span className="who2"><b>{s.name}</b>{duration(s.mins)}, {naira(depositFor(site,s))} deposit{!s.active&&', hidden'}</span><b>{naira(s.price)}</b></button><span className="mv"><button className="ico" aria-label={`Move ${s.name} up`} disabled={!i} onClick={()=>move(s,-1)}><Icon n="up"/></button><button className="ico" aria-label={`Move ${s.name} down`} disabled={i===services.length-1} onClick={()=>move(s,1)}><Icon n="down"/></button></span></div>})}</section>)}
    {ed&&<ServiceForm key={ed.id||'new'} s={ed} onClose={()=>setEd(null)}/>}</>
}
function ServiceForm({s,onClose}){
  const {services,reloadServices,say,site}=useDesk(),[v,setV]=useState(s),[busy,setBusy]=useState(false),set=k=>x=>setV({...v,[k]:x})
  const done=async(q,msg)=>{setBusy(true);const {error}=await q;setBusy(false);if(error)return say(error.code==='23505'?'Another service already has that name.':error.message,true);await reloadServices();say(msg);onClose()}
  const save=e=>{e.preventDefault();const row={name:v.name.trim(),grp:v.grp.trim(),price:v.price,mins:v.mins,note:v.note,photo:v.photo,active:v.active,builder:v.builder,deposit:v.deposit};done(s.id?db.from('services').update(row).eq('id',s.id):db.from('services').insert({...row,pos:services.length+1}),s.id?'Service saved':'Service added')}
  return <Modal side title={s.id?s.name:'Add a service'} onClose={onClose}><form onSubmit={save}>
    <Text label="Name" value={v.name} onChange={set('name')} required maxLength={80}/><Text label="Group" list="grps" hint="Services with the same group sit together." value={v.grp} onChange={set('grp')}/><datalist id="grps">{groups(services).map(([g])=><option key={g} value={g}/>)}</datalist>
    <div className="two2"><Num label="Price (₦)" value={v.price} onChange={set('price')} required/><Num label="Minutes" value={v.mins} onChange={set('mins')} required/></div>
    <Num label="Deposit (₦)" hint={`Leave empty to use ${naira(depositFor(site,{...v,price:v.price??0,deposit:null}))}. The usual deposit never goes above the price.`} value={v.deposit} onChange={set('deposit')}/>
    <Text label="Note under the price" value={v.note} onChange={set('note')}/><Photo label="Photo" value={v.photo} onChange={set('photo')}/>
    <Toggle label="Show on the website" checked={v.active} onChange={set('active')}/><Toggle label="Offer it in the nail builder" checked={v.builder} onChange={set('builder')}/>
    <div className="between"><button className="b" disabled={busy||!v.price||!v.mins||v.mins>1440}>{s.id?'Save service':'Add service'}</button>{s.id&&services.length>1&&<Sure className="lnk red" ask="Tap again to delete" onYes={()=>done(db.from('services').delete().eq('id',s.id),'Service deleted')}>Delete</Sure>}</div></form></Modal>
}
const HALVES=Array.from({length:37},(_,i)=>5+i/2)
export function Settings(){
  const {draft:d,setPart,say,user}=useDesk(),b=d.booking,set=(k,f)=>v=>setPart(k,{[f]:v}),[pw,setPw]=useState('')
  const hour=(i,v)=>setPart('booking',{hours:b.hours.map((h,j)=>j===i?v:h)})
  return <><div className="top"><div><h1>Settings</h1><p>These go live when you publish.</p></div></div><div className="cols even"><div>
    <section className="card"><h2>Opening hours</h2>{[1,2,3,4,5,6,0].map(i=>{const h=b.hours[i];return <div className="hr" key={i}><Toggle label={DAYS[i]} checked={!!h} onChange={on=>hour(i,on?[9,17]:null)}/>{h?<span>{[0,1].map(n=><select key={n} aria-label={`${DAYS[i]} ${n?'closing':'opening'} time`} value={h[n]} onChange={e=>hour(i,h.map((x,j)=>j===n?+e.target.value:x))}>{HALVES.map(t=><option key={t} value={t}>{at(t*60)}</option>)}</select>)}</span>:<span className="soft">Closed</span>}</div>})}<p className="soft">For holidays or a few hours off, use “Block time off” in the calendar.</p></section>
    <section className="card"><h2>Online booking</h2><div className="two2"><Pick label="Start times every" value={b.every} onChange={v=>set('booking','every')(+v)} options={[[30,'30 minutes'],[60,'Hour'],[90,'Hour and a half'],[120,'2 hours']]}/><Pick label="Clients can book up to" value={b.days} onChange={v=>set('booking','days')(+v)} options={[[7,'1 week ahead'],[14,'2 weeks ahead'],[21,'3 weeks ahead'],[28,'4 weeks ahead'],[42,'6 weeks ahead']]}/><Num label="Usual deposit (₦)" value={b.deposit} onChange={v=>set('booking','deposit')(v??0)}/><Pick label="Hold unpaid slots for" value={b.hold} onChange={v=>set('booking','hold')(+v)} options={[[1,'1 hour'],[2,'2 hours'],[4,'4 hours'],[12,'12 hours'],[24,'24 hours']]}/></div></section>
    <section className="card"><h2>Bank account for deposits</h2><Text label="Bank" value={b.bank} onChange={set('booking','bank')}/><Text label="Account name" value={b.bankName} onChange={set('booking','bankName')}/><Text label="Account number" inputMode="numeric" value={b.account} onChange={set('booking','account')}/><p className="soft">Clients send money to this account, so check every digit before you publish.</p></section>
  </div><div>
    <section className="card"><h2>Contact</h2><Text label="Phone number" value={d.find.phone} onChange={set('find','phone')}/><Text label="WhatsApp number" hint="With country code and no plus, like 2347052123128." inputMode="numeric" value={d.find.whatsapp} onChange={set('find','whatsapp')}/><Text label="Email" type="email" value={d.find.email} onChange={set('find','email')}/><Text label="Instagram link" placeholder="https://instagram.com/yourname" value={d.find.instagram} onChange={set('find','instagram')}/><Text area={2} label="Address" value={d.find.address} onChange={set('find','address')}/><Text label="Place name for directions" hint="What Google Maps should search for." value={d.find.map} onChange={set('find','map')}/></section>
    <section className="card"><h2>WhatsApp messages</h2><p className="soft">You can use {'{name} {service} {date} {time} {address} {price} {deposit} {balance}'}.</p>{[['confirm','Confirmation'],['remind','Reminder'],['move','New time'],['cancel','Cancellation']].map(([k,n])=><Text key={k} area label={n} value={d.messages[k]} onChange={set('messages',k)}/>)}</section>
    <section className="card"><h2>Your login</h2><p className="soft">Signed in as {user.email}</p><form onSubmit={async e=>{e.preventDefault();const {error}=await db.auth.updateUser({password:pw});say(error?error.message:'Password changed',!!error);if(!error)setPw('')}}><Field label="New password"><input type="password" autoComplete="new-password" minLength={10} required value={pw} onChange={e=>setPw(e.target.value)}/></Field><button className="b ghost" disabled={pw.length<10}>Change password</button></form></section>
  </div></div></>
}
