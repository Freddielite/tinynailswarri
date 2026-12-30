import {useCallback,useEffect,useMemo,useRef,useState} from 'react'
import {db} from '../db.js'
import {HEX,merge} from '../site.js'
import {addDays,today} from '../dates.js'
import {clash,stateOf,stranded} from './bookings.js'
import {naira} from '../data.js'
import {Details,NewBooking,TimeOff} from './Booking.jsx'
import {Bookings,Calendar,Clients,Today} from './Days.jsx'
import {Services,Settings} from './Manage.jsx'
import Website from './Website.jsx'
import {Desk,Icon} from './parts.jsx'
import './admin.css'
const TABS=[['today','Today','today',Today],['calendar','Calendar','calendar',Calendar],['bookings','Bookings','list',Bookings],['clients','Clients','people',Clients],['website','Website','site',Website],['services','Services','tag',Services],['settings','Settings','gear',Settings]]
const Logo=()=><span className="alogo" role="img" aria-label="Tiny Nails"/>
export default function Admin(){
  const [user,setUser]=useState(undefined),[admin,setAdmin]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[step2,setStep2]=useState(false),[again,setAgain]=useState(0)
  useEffect(()=>{if(!db)return;const {data}=db.auth.onAuthStateChange((_,s)=>setUser(u=>u?.id===s?.user?.id&&u!==undefined?u:s?.user||null));return()=>data.subscription.unsubscribe()},[])
  useEffect(()=>{if(!user){setStep2(false);return setAdmin(null)}let on=true;setTimeout(async()=>{
    const {data:l}=await db.auth.mfa.getAuthenticatorAssuranceLevel()
    if(!on)return
    if(l?.nextLevel==='aal2'&&l.currentLevel!=='aal2')return setStep2(true)
    const {data,error}=await db.rpc('is_admin');if(on){setStep2(false);setAdmin(!error&&!!data);if(error)setErr(error.message)}
  },0);return()=>{on=false}},[user,again])
  if(!db)return <main className="adm gate"><Logo/><h1>Almost there</h1><p>Add the Supabase keys to use this page.</p></main>
  if(user&&step2)return <CodeStep onDone={()=>setAgain(n=>n+1)}/>
  if(user===undefined||(user&&admin===null))return <main className="adm gate"><Logo/></main>
  if(!user)return <main className="adm gate"><form onSubmit={async e=>{e.preventDefault();const f=e.target;setBusy(true);setErr('');const {error}=await db.auth.signInWithPassword({email:f.email.value,password:f.password.value});setBusy(false);if(error)setErr(error.message==='Invalid login credentials'?'That email and password do not match.':error.message)}}>
    <Logo/><h1>Sign in</h1><label className="f"><span>Email</span><input name="email" type="email" autoComplete="username" required/></label><label className="f"><span>Password</span><input name="password" type="password" autoComplete="current-password" required/></label><button className="b" disabled={busy}>{busy?'Signing in…':'Sign in'}</button><p role="alert" className="warn">{err}</p><a className="lnk" href="#top">Back to the website</a></form></main>
  if(!admin)return <main className="adm gate"><Logo/><h1>No access</h1><p>{user.email} is not an admin of this site. {err}</p><button className="b" onClick={()=>db.auth.signOut()}>Sign out</button></main>
  return <Shell user={user}/>
}
// the second step, for admins who added an authenticator app
function CodeStep({onDone}){
  const [err,setErr]=useState(''),[busy,setBusy]=useState(false)
  const go=async e=>{
    e.preventDefault();const code=e.target.code.value.replace(/\D/g,'');setBusy(true);setErr('')
    const {data,error}=await db.auth.mfa.listFactors(),r=error||!data.totp.length?{error:error||new Error('No authenticator app found')}:await tryCode(data.totp,code)
    setBusy(false);r.error?setErr(r.error.code==='mfa_verification_failed'?'That code is not right. Wait for a new one and try again.':r.error.message):onDone()
  }
  return <main className="adm gate"><form onSubmit={go}><Logo/><h1>Enter your code</h1><p>Open your authenticator app and type the 6 numbers for Tiny Nails.</p><label className="f"><span>Code</span><input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus required/></label><button className="b" disabled={busy}>{busy?'Checking…':'Continue'}</button><p role="alert" className="warn">{err}</p><button type="button" className="lnk" onClick={()=>db.auth.signOut()}>Sign out</button></form></main>
}
// an admin can have the app on two phones, so any of them will do
async function tryCode(factors,code){let r;for(const f of factors){r=await db.auth.mfa.challengeAndVerify({factorId:f.id,code});if(!r.error)break}return r}
const problems=d=>{
  const p=[]
  if(d.booking.hours.some(h=>h&&h[1]<=h[0]))p.push('A closing time is before its opening time.')
  if(!d.booking.account.trim()||!d.booking.bank.trim())p.push('Add the bank and account number for deposits.')
  if(d.find.whatsapp.replace(/\D/g,'').length<10)p.push('Check the WhatsApp number.')
  if(d.find.instagram&&!/^https:\/\//.test(d.find.instagram))p.push('The Instagram link should start with https://')
  if(Object.values(d.theme).some(h=>!HEX.test(h)))p.push('A colour code is not complete. It should look like #b92b17.')
  if(d.builder.colors.some(c=>!c.name.trim()||!HEX.test(c.hex))||new Set(d.builder.colors.map(c=>c.name)).size<d.builder.colors.length)p.push('Every polish colour needs its own name and a full colour code.')
  if(d.looks.items.some(l=>!l.name.trim()||!l.photo))p.push('Every look needs a photo and a name.')
  if(d.reviews.items.some(r=>!r.name.trim()||!r.text.trim()))p.push('Every review needs a name and their words.')
  return p
}
function Shell({user}){
  const [tab,setTab]=useState('today'),[rows,setRows]=useState(null),[services,setServices]=useState([]),[site,setSite]=useState(null),[draft,setDraft]=useState(null),[toast,setToast]=useState(null),[box,setBox]=useState(null),[busy,setBusy]=useState(false),[more,setMore]=useState(false)
  const seen=useRef(null),main=useRef(null)
  const say=useCallback((text,bad)=>setToast({text,bad,k:Date.now()}),[])
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(null),toast.bad?8000:3500);return()=>clearTimeout(t)},[toast])
  const load=useCallback(async()=>{
    await db.rpc('expire_holds')
    const all=[]
    for(let i=0;;i+=1000){const {data,error}=await db.from('bookings').select('*').gte('day',addDays(today(),-540)).order('day').order('start').order('id').range(i,i+999);if(error){say(error.message,true);setRows(r=>r||[]);return}all.push(...data);if(data.length<1000)break}
    // tell her about online bookings and screenshots that arrived since the last look
    const mark=b=>b.id+(b.paid?'paid':stateOf(b)),keys=new Set(all.filter(b=>b.source==='online'&&(b.paid||['pending','proof'].includes(stateOf(b)))).map(mark))
    if(seen.current){const fresh=all.find(b=>keys.has(mark(b))&&!seen.current.has(mark(b)));if(fresh)say(fresh.paid?`${fresh.name} paid ${naira(fresh.paid)} online`:stateOf(fresh)==='proof'?`${fresh.name} sent a payment screenshot`:`New booking from ${fresh.name}`)}
    seen.current=new Set([...(seen.current||[]),...keys]);setRows(all)
  },[])
  const reloadServices=useCallback(async()=>{const {data,error}=await db.from('services').select('*').order('pos').order('name');error?say(error.message,true):setServices(data)},[])
  useEffect(()=>{
    load();reloadServices()
    db.from('site').select('content').eq('id',1).maybeSingle().then(({data,error})=>{if(error)say(error.message,true);else{const s=merge(data?.content);setSite(s);setDraft(s)}})
    const t=setInterval(()=>!document.hidden&&load(),30000),f=()=>!document.hidden&&load();document.addEventListener('visibilitychange',f)
    return()=>{clearInterval(t);document.removeEventListener('visibilitychange',f)}
  },[])
  const dirty=useMemo(()=>!!site&&JSON.stringify(site)!==JSON.stringify(draft),[site,draft])
  useEffect(()=>{if(!dirty)return;const f=e=>e.preventDefault();addEventListener('beforeunload',f);return()=>removeEventListener('beforeunload',f)},[dirty])
  const todo=rows?.filter(b=>stateOf(b)==='proof'||(stranded(b)&&b.day>=addDays(today(),-14))).length||0
  useEffect(()=>{document.title=`${todo?`(${todo}) `:''}Tiny Nails admin`},[todo])
  useEffect(()=>{main.current?.scrollTo(0,0);scrollTo(0,0)},[tab])
  const save=async(id,v,msg)=>{const {error}=await db.from('bookings').update(v).eq('id',id);if(error)say(clash(error),true);else say(msg);await load();return!error}
  const add=async(list,msg,busyMsg)=>{const {error}=await db.from('bookings').insert(list);if(error)say(error.code==='23P01'&&busyMsg?busyMsg:clash(error),true);else say(msg);await load();return!error}
  const publish=async()=>{
    const p=problems(draft);if(p.length)return say(p[0],true)
    setBusy(true);const {error}=await db.from('site').upsert({id:1,content:draft});setBusy(false)
    if(error)return say(error.message,true)
    setSite(draft);say('Published. Your website is updated.')
  }
  if(!rows||!draft)return <main className="adm gate"><Logo/><p>{toast?.text||'Loading…'}</p></main>
  const desk={user,rows,services,reloadServices,site,draft,setDraft,setPart:(k,v)=>setDraft(d=>({...d,[k]:{...d[k],...v}})),say,save,add,openIt:b=>setBox({k:'it',id:b.id}),openNew:start=>setBox({k:'new',start}),openOff:start=>setBox({k:'off',start})}
  const View=TABS.find(t=>t[0]===tab)[3],it=box?.k==='it'&&rows.find(b=>b.id===box.id),go=k=>{setTab(k);setMore(false)}
  const Tab=([k,n,i])=><button key={k} aria-current={tab===k?'page':undefined} onClick={()=>go(k)}><Icon n={i}/>{n}{k==='today'&&todo>0&&<i className="n">{todo}</i>}</button>
  return <Desk.Provider value={desk}><div className={`adm desk ${dirty?'dirty':''}`}>
    <nav className="rail" aria-label="Admin"><Logo/>{TABS.map(Tab)}<span className="grow"/><a href="/" target="_blank" rel="noreferrer"><Icon n="eye"/>View website</a><button onClick={()=>db.auth.signOut()}><Icon n="out"/>Sign out</button></nav>
    <main ref={main} className={tab==='website'?'wide2':''}><View/></main>
    <nav className="foot" aria-label="Admin">{TABS.slice(0,4).map(Tab)}<button aria-expanded={more} aria-current={TABS.slice(4).some(t=>t[0]===tab)?'page':undefined} onClick={()=>setMore(!more)}><Icon n="gear"/>More</button></nav>
    {more&&<div className="sheet2" onClick={()=>setMore(false)}><div>{TABS.slice(4).map(Tab)}<a href="/" target="_blank" rel="noreferrer"><Icon n="eye"/>View website</a><button onClick={()=>db.auth.signOut()}><Icon n="out"/>Sign out</button></div></div>}
    {dirty&&<div className="pub"><span>You have unpublished changes</span><button className="lnk" onClick={()=>setDraft(site)}>Discard</button><button className="b" disabled={busy} onClick={publish}>{busy?'Publishing…':'Publish'}</button></div>}
    {it&&<Details key={it.id} b={it} onClose={()=>setBox(null)}/>}{box?.k==='new'&&<NewBooking start={box.start} onClose={()=>setBox(null)}/>}{box?.k==='off'&&<TimeOff start={box.start} onClose={()=>setBox(null)}/>}
    <Toast t={toast}/></div></Desk.Provider>
}
// a popover sits above open dialogs, so messages are never hidden behind one
function Toast({t}){
  const ref=useRef(null)
  useEffect(()=>{const e=ref.current;if(!e?.showPopover)return;if(e.matches(':popover-open'))e.hidePopover();if(t)e.showPopover()},[t])
  return <div ref={ref} popover="manual" className={t?.bad?'toast bad':'toast'} role={t?.bad?'alert':'status'}>{t?.text}</div>
}
