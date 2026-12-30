import {useEffect,useState} from 'react'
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
    <Online on={b.online} set={set('booking','online')}/>
    <section className="card"><h2>Bank account for transfers</h2><Text label="Bank" value={b.bank} onChange={set('booking','bank')}/><Text label="Account name" value={b.bankName} onChange={set('booking','bankName')}/><Text label="Account number" inputMode="numeric" value={b.account} onChange={set('booking','account')}/><p className="soft">Clients send money to this account, so check every digit before you publish.</p></section>
  </div><div>
    <Alerts/>
    <section className="card"><h2>Contact</h2><Text label="Phone number" value={d.find.phone} onChange={set('find','phone')}/><Text label="WhatsApp number" hint="With country code and no plus, like 2347052123128." inputMode="numeric" value={d.find.whatsapp} onChange={set('find','whatsapp')}/><Text label="Email" type="email" value={d.find.email} onChange={set('find','email')}/><Text label="Instagram link" placeholder="https://instagram.com/yourname" value={d.find.instagram} onChange={set('find','instagram')}/><Text area={2} label="Address" value={d.find.address} onChange={set('find','address')}/><Text label="Place name for directions" hint="What Google Maps should search for." value={d.find.map} onChange={set('find','map')}/></section>
    <section className="card"><h2>WhatsApp messages</h2><p className="soft">You can use {'{name} {service} {date} {time} {address} {price} {deposit} {balance}'}.</p>{[['confirm','Confirmation'],['remind','Reminder'],['move','New time'],['cancel','Cancellation']].map(([k,n])=><Text key={k} area label={n} value={d.messages[k]} onChange={set('messages',k)}/>)}</section>
    <section className="card"><h2>Your login</h2><p className="soft">Signed in as {user.email}</p><form onSubmit={async e=>{e.preventDefault();const {error}=await db.auth.updateUser({password:pw});say(error?error.message:'Password changed',!!error);if(!error)setPw('')}}><Field label="New password"><input type="password" autoComplete="new-password" minLength={10} required value={pw} onChange={e=>setPw(e.target.value)}/></Field><button className="b ghost" disabled={pw.length<10}>Change password</button></form></section>
    <TwoStep/>
  </div></div></>
}
// a code from a phone app on top of the password
function TwoStep(){
  const {say}=useDesk(),[list,setList]=useState(null),[add,setAdd]=useState(null),[code,setCode]=useState(''),[busy,setBusy]=useState(false)
  const load=()=>db.auth.mfa.listFactors().then(({data,error})=>{if(error)say(error.message,true);setList(data?.all||[])})
  useEffect(()=>{load()},[])
  const on=list?.filter(f=>f.status==='verified')||[]
  const start=async()=>{
    setBusy(true)
    for(const f of list.filter(f=>f.status!=='verified'))await db.auth.mfa.unenroll({factorId:f.id})
    const {data,error}=await db.auth.mfa.enroll({factorType:'totp',issuer:'Tiny Nails',friendlyName:`Phone ${Date.now()}`})
    setBusy(false);error?say(error.message,true):(setCode(''),setAdd(data))
  }
  const finish=async e=>{
    e.preventDefault();setBusy(true);const {error}=await db.auth.mfa.challengeAndVerify({factorId:add.id,code});setBusy(false)
    if(error)return say(error.code==='mfa_verification_failed'?'That code is not right. Try the next one.':error.message,true)
    setAdd(null);say('Two-step login is on');load()
  }
  const remove=async id=>{const {error}=await db.auth.mfa.unenroll({factorId:id});if(error)return say(error.message,true);await db.auth.refreshSession();say('Phone removed');load()}
  return <section className="card"><h2>Two-step login</h2>
    {!list?<p className="soft">Checking…</p>:on.length?<p className="state on">On. Signing in needs your password and a code from your phone.</p>:<p className="state">Off. Anyone with your password can sign in.</p>}
    {on.map((f,i)=><div className="between" key={f.id}><span>Phone {i+1}, added {new Date(f.created_at).toLocaleDateString('en-GB')}</span><Sure className="lnk" onYes={()=>remove(f.id)}>Remove</Sure></div>)}
    {add?<form onSubmit={finish}><p className="soft">Scan this with Google Authenticator or a similar app, then type the 6 numbers it shows.</p><img src={add.totp.qr_code} alt="QR code for your authenticator app" width="180" height="180" style={{background:'#fff',padding:8}}/><p className="soft">Cannot scan? Type this key into the app: <b style={{wordBreak:'break-all'}}>{add.totp.secret}</b></p><Field label="Code"><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/></Field><div className="acts"><button className="b" disabled={busy||code.length<6}>Turn on</button><button type="button" className="b ghost" onClick={()=>setAdd(null)}>Cancel</button></div></form>
    :list&&<><button className="b ghost" disabled={busy} onClick={start}>{on.length?'Add another phone':'Set up two-step login'}</button>{on.length===1&&<p className="soft">Add a second phone so you can still sign in if you lose this one.</p>}</>}
  </section>
}
// what the server has been given; it never sends a key back
const useStatus=()=>{const [s,setS]=useState(null);useEffect(()=>{fetch('/api/status').then(r=>r.ok?r.json():{}).then(setS,()=>setS({}))},[]);return s}
function Online({on,set}){
  const s=useStatus(),hook=`${location.origin}/api/paystack`
  return <section className="card"><h2>Online deposits</h2>
    {!s?<p className="soft">Checking…</p>:s.pay?<><p className="state on">Paystack is connected{s.test?' in test mode. No real money moves yet':''}.</p><Toggle label="Let clients pay the deposit online" checked={on} onChange={set}/><p className="soft">Paid deposits confirm the booking by themselves. Give this address to Paystack as the webhook URL: <b>{hook}</b></p></>
    :<><p className="state">Not connected yet</p><ol className="how"><li>Create or open your Paystack account.</li><li>Copy the secret key from Settings, then API Keys.</li><li>In Vercel, add it as <code>PAYSTACK_SECRET_KEY</code>.</li><li>Add your Supabase secret key as <code>SUPABASE_SECRET_KEY</code>, then redeploy.</li><li>In Paystack, set the webhook URL to <code>{hook}</code></li></ol>{on&&<Toggle label="Let clients pay the deposit online" checked={on} onChange={set}/>}</>}
  </section>
}
function Alerts(){
  const {say}=useDesk(),s=useStatus(),[to,setTo]=useState(null),[was,setWas]=useState(''),[bad,setBad]=useState(null),[busy,setBusy]=useState(false)
  useEffect(()=>{db.from('private_settings').select('alert_email').eq('id',1).maybeSingle().then(({data})=>{setTo(data?.alert_email||'');setWas(data?.alert_email||'')});db.from('alerts').select('error,created_at').order('created_at',{ascending:false}).limit(1).then(({data})=>setBad(data?.[0]?.error||null))},[])
  const save=async e=>{e.preventDefault();setBusy(true);const {error}=await db.from('private_settings').update({alert_email:to.trim()}).eq('id',1);setBusy(false);if(error)return say(error.message,true);setWas(to.trim());say('Alert address saved')}
  const test=async()=>{setBusy(true);try{const {data}=await db.auth.getSession(),r=await fetch('/api/alert',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${data.session?.access_token}`},body:'{"test":true}'}),d=await r.json();r.ok?say(`Test email sent to ${d.to.join(', ')}`):say(d.error,true)}catch{say('The test could not be sent. Try again.',true)}setBusy(false)}
  return <section className="card"><h2>Email alerts</h2>
    {!s?<p className="soft">Checking…</p>:s.email?<p className="state on">Connected. You get an email for each new booking, screenshot and online deposit.</p>:<><p className="state">Not connected yet</p><ol className="how"><li>Create a free account at resend.com and make an API key.</li><li>In Vercel, add it as <code>RESEND_API_KEY</code>.</li><li>Add your Supabase secret key as <code>SUPABASE_SECRET_KEY</code>, then redeploy.</li></ol></>}
    {bad&&<p className="warn">The last alert did not go out: {bad}</p>}
    {to!==null&&<form onSubmit={save}><Text label="Send alerts to" type="email" hint="Saved straight away. Leave empty to use the email you sign in with." value={to} onChange={setTo}/><div className="acts"><button className="b" disabled={busy||to.trim()===was}>Save address</button>{s?.email&&<button type="button" className="b ghost" disabled={busy||to.trim()!==was} onClick={test}>Send a test</button>}</div></form>}</section>
}
