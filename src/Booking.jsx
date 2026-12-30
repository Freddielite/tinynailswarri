import {useEffect,useState} from 'react'
import {naira,duration} from './data.js'
import {db} from './db.js'
import {useSite,groups,open,depositFor,extrasFor,safePhoto} from './site.js'
import {at,addDays,today,fmt} from './dates.js'
import {DEFS,row,words,fullWords} from './nails.js'
import {chosen,forget,held,keepHold} from './visit.js'
import {PaintedNail} from './Home.jsx'
import {I,Ideas,clearPics,usePics} from './ui.jsx'
// every start time that still finishes before closing
const times=(site,day,mins)=>{const h=open(site,day),out=[];if(h)for(let t=h[0];t+mins<=h[1];t+=site.booking.every)out.push(t);return out}
const server=async(path,body)=>{const r=await fetch('/api/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});return{ok:r.ok,...await r.json().catch(()=>({}))}}
export default function Booking(p){
  const ref=new URLSearchParams(location.search).get('reference')
  return ref&&!p.preview?<Paid payment={ref}/>:<Steps {...p}/>
}
const Top=({find})=><header className="top"><div className="nav"><a href="/" aria-label="Tiny Nails home"><span className="logo"/></a><a className="mini" href={`tel:${find.phone.replace(/[^\d+]/g,'')}`}><I n="phone"/>{find.phone}</a></div></header>
// back from the payment page
function Paid({payment}){
  const {find}=useSite(),[r,setR]=useState({state:'waiting'}),[tries,setTries]=useState(0)
  useEffect(()=>{
    if(r.state!=='waiting'||tries>7)return
    const t=setTimeout(()=>server('verify',{ref:payment}).then(x=>{setR(x.state?x:{state:'waiting'});setTries(n=>n+1);if(x.state==='confirmed'){keepHold();forget()}},()=>setTries(n=>n+1)),tries?3000:0)
    return()=>clearTimeout(t)
  },[r,tries])
  const b=r.booking,wa=`https://wa.me/${find.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(`Hi Tiny Nails, I paid my deposit online. My payment code is ${payment}`)}`,slow=r.state==='waiting'&&tries>7
  const [title,text]={confirmed:['You are booked',b&&`${b.service} on ${fmt(b.day,{weekday:'long',day:'numeric',month:'long'})} at ${at(b.start)}. Your ${naira(r.amount)} deposit is paid${b.price>r.amount?`, so the balance is from ${naira(b.price-r.amount)}`:''}.`],check:['We have your deposit','But someone else took that time while you were paying. Message us and we will find you another one.'],failed:['Payment did not go through','You have not been booked yet. Go back and try again, or pay by transfer.'],short:['Your payment was less than the deposit','Message us and we will sort it out.'],unknown:['We could not find that payment','If money left your account, message us with the code below.'],waiting:slow?['Still checking your payment','It can take a few minutes. Your booking confirms by itself as soon as the bank answers.']:['Checking your payment','This takes a few seconds.']}[r.state]||['Checking your payment','']
  return <div className="booking"><Top find={find}/><div className="flow paid"><main><div className="prog">{[1,2,3,4].map(n=><PaintedNail key={n} k={r.state==='confirmed'?0:50}/>)}</div><h2 role="status">{title}</h2><p>{text}</p>
    {r.state==='confirmed'&&<p>We are at {find.address}.</p>}{!['confirmed','failed'].includes(r.state)&&<p className="muted">Payment code: {payment}</p>}
    <div className="row" style={{marginTop:26}}>{r.state==='failed'?<a className="btn" href="/#book">Try again</a>:r.state==='confirmed'?<a className="btn" href="/">Back to the website</a>:null}{(slow||!['confirmed','waiting','failed'].includes(r.state))&&<a className="btn" target="_blank" rel="noreferrer" href={wa}>Message on WhatsApp</a>}{slow&&<button className="alt" onClick={()=>setTries(0)}><I n="again"/>Check again</button>}</div></main></div></div>
}
function Steps({preview}){
  const site=useSite(),{services,find,booking:rules}=site
  const pics=usePics(),sent=pics.filter(p=>p.path).map(p=>p.path),[back]=useState(held),[step,setStep]=useState(back?.time!=null?4:1)
  const [name,setName]=useState(()=>(back?.time!=null&&back.name)||chosen().service),set=services.find(s=>s.name===name)||services[0]
  const [dates]=useState(()=>Array.from({length:rules.days},(_,i)=>addDays(today(),i+1)))
  const [date,setDate]=useState(()=>(back?.time!=null&&back.date)||dates.find(d=>open(site,d))||dates[0])
  const [time,setTime]=useState(back?.time??null)
  const [who,setWho]=useState(back?.who||{name:'',phone:'',idea:''})
  const [taken,setTaken]=useState([]),[hold,setHold]=useState(back?.id||null),[note,setNote]=useState(''),[busy,setBusy]=useState(false)
  const [{look:lookId,design},setPicked]=useState(chosen)
  const look=site.looks.items.find(l=>l.id===lookId),deposit=depositFor(site,set),more=design&&set.builder?extrasFor(site,design):null,price=set.price+(more?.total||0)
  const drop=()=>{forget();setPicked({look:'',design:null})}
  const idea=[design&&fullWords(design),who.idea.trim()].filter(Boolean).join('. ')
  const refresh=()=>db&&db.rpc('taken').then(({data})=>setTaken(data||[]))
  useEffect(()=>{refresh()},[])
  const free=(d,h)=>!taken.some(t=>t.day===d&&h<t.start+t.mins&&t.start<h+set.mins)
  const reserve=async()=>{
    if(!db||preview)return go(4)
    setBusy(true);setNote('')
    const {data,error}=await db.rpc('book',{p_day:date,p_start:time,p_mins:set.mins,p_service:set.name,p_price:set.price,p_name:who.name.trim(),p_phone:who.phone.trim(),p_idea:idea.slice(0,500),p_look:look?.id||'',p_design:design&&set.builder?{shape:design.shape,len:design.len,finish:design.finish,skin:design.skin,nails:design.nails}:null,p_pictures:sent,p_replace:hold})
    setBusy(false)
    if(error){setNote(error.code==='23P01'?'Someone just took that time. Go back and pick another.':error.message);return refresh()}
    setHold(data);keepHold({id:data,name:set.name,date,time,who});go(4)
  }
  const pay=async()=>{
    setBusy(true);setNote('Opening the payment page…')
    const r=await server('pay',{id:hold}).catch(()=>({error:'You seem to be offline. Try again in a moment.'}))
    if(r.url)return location.assign(r.url)
    setBusy(false);setNote(r.error||'Payment could not start. Please pay by transfer.')
  }
  const upload=async file=>{
    if(!file)return
    setBusy(true);setNote('Uploading…')
    const path=`${hold}-${Date.now()}`
    let {error}=await db.storage.from('proofs').upload(path,file)
    if(!error)({error}=await db.rpc('attach_proof',{p_id:hold,p_path:path}))
    setBusy(false);if(!error){keepHold();clearPics()}setNote(error?(/row-level security/.test(error.message)?'This hold has expired or already has several screenshots. Please book again, or send it on WhatsApp.':error.message):'Screenshot received. She will confirm your booking.')
  }
  const when=time!==null&&`${fmt(date)}, ${at(time)}`
  const go=n=>{setStep(n);scrollTo(0,0)}
  const field=k=>({value:who[k],onChange:e=>setWho({...who,[k]:e.target.value})})
  const ready=who.name.trim()&&who.phone.replace(/\D/g,'').length>=10
  const message=`Hi Tiny Nails, I want to book:\n${set.name} (${more?.unpriced.length?'from ':''}${naira(price)})\n${when}\nName: ${who.name}\nPhone: ${who.phone}${idea?`\nDesign: ${idea}`:''}\n${look?`Look: ${new URL(look.photo,location.origin)}\n`:''}${pics.length?(db?`I added ${pics.length} ${pics.length===1?'picture':'pictures'} to my booking.\n`:`I will send you ${pics.length} ${pics.length===1?'picture':'pictures'} of what I want.\n`):''}I am attaching my ${naira(deposit)} deposit screenshot.`
  const all=times(site,date,set.mins).filter(h=>free(date,h))
  const next=[null,{label:'Choose a time',onClick:()=>go(2)},{label:'Add your details',onClick:()=>go(3),disabled:time===null},{label:'Go to deposit',type:'submit',form:'details',disabled:!ready||busy||pics.some(p=>p.state==='busy')},null][step]
  const button=className=>next&&(({label,...p})=><button className={`btn ${className}`} {...p}>{label}</button>)(next)
  const wa={target:'_blank',rel:'noreferrer',href:`https://wa.me/${find.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(message)}`}
  return <div className="booking">
    <Top find={find}/>
    <div className="flow">
      <main>
        <div className="prog">{[1,2,3,4].map(n=><PaintedNail key={n} k={n<=step?0:100}/>)}<span>Step {step} of 4</span>{step>1&&<button className="mini" onClick={()=>go(step-1)}><I n="back"/>Back</button>}</div>
        <div className="pane" key={step}>
        <h2>{['Pick your set','Pick your time','Your details','Secure your slot'][step-1]}</h2>
        {step===1&&groups(services).map(([group,list])=><div key={group}><h4>{group}</h4><div className="sets">
          {list.map(s=><button key={s.id} aria-pressed={s===set} onClick={()=>{setName(s.name);setTime(null)}}><b>{s.name}</b><b>{naira(s.price)}</b><small>{duration(s.mins)}</small></button>)}
        </div></div>)}
        {step===2&&<>
          <div className="days">{dates.map(d=>{const shut=!open(site,d),full=!shut&&!times(site,d,set.mins).some(t=>free(d,t));return <button key={d} disabled={shut||full} aria-pressed={d===date} onClick={()=>{setDate(d);setTime(null)}}>
            {fmt(d,{weekday:'short'})}<b>{fmt(d,{day:'numeric'})}</b>{shut?'Closed':full?'Full':fmt(d,{month:'short'})}</button>})}</div>
          <h4>Start times</h4>
          {!all.length&&<p>Fully booked. Pick another day.</p>}
          <div className="times">{all.map(h=><button key={h} aria-pressed={h===time} onClick={()=>setTime(h)}>{at(h)}</button>)}</div>
        </>}
        {step===3&&<form id="details" onSubmit={e=>{e.preventDefault();ready&&!busy&&reserve()}}>
          <label>Name<input autoComplete="name" maxLength="80" {...field('name')}/></label>
          <label>Phone number<input type="tel" autoComplete="tel" maxLength="20" {...field('phone')}/></label>
          <label>{design?'Anything to add? (optional)':'Design idea (optional)'}<textarea rows="4" maxLength="250" {...field('idea')}/></label>
          <div className="show"><b>Show us what you want (optional)</b><p>Add up to three pictures: nails you love, a colour, or your current set.</p><Ideas disabled={busy}/></div>
          <p className="muted">Charms, art work, 3D designs and extra length cost more.</p><p role="alert">{note}</p>
        </form>}
        {step===4&&<div className="pay">
          {rules.online&&db&&<div className="payon"><button className="btn" disabled={busy||preview} onClick={pay}>Pay {naira(deposit)} now</button><p>Pay by card, bank or USSD. Your booking confirms by itself.</p><h4>Or pay by transfer</h4></div>}
          <p>Transfer {naira(deposit)} to the account below, then send the payment screenshot to {find.phone} to confirm your booking.</p>
          <dl className="bank">{[['Bank',rules.bank],['Name',rules.bankName],['Account',rules.account],['Amount',naira(deposit)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button className="mini" onClick={()=>navigator.clipboard.writeText(rules.account).then(()=>setNote('Account number copied'),()=>setNote('Could not copy. Press and hold the number instead.'))}><I n="copy"/>Copy account number</button>
          {db&&<label>Upload your payment screenshot<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>upload(e.target.files[0])}/></label>}
          {db&&<p>Your time is held for {rules.hold} {rules.hold===1?'hour':'hours'} until you upload it.</p>}
          <p role="status">{note}</p>
          <a className="btn" {...wa}>{db?'Message on WhatsApp':'Send screenshot'}</a>
          <p className="muted" style={{marginTop:20}}>You can cancel or reschedule anytime before your appointment time.</p>
        </div>}
        </div>
        {button('next')}
      </main>
      <aside className="sumcard">
        {design?<svg className="shot" viewBox="0 0 336 250" role="img" aria-label={words(design)} dangerouslySetInnerHTML={{__html:`<defs>${DEFS}</defs>${row(design)}`}}/>:<img className="shot" src={look?safePhoto(look.photo):pics[0]?.url||safePhoto(set.photo)} alt=""/>}
        <div><h3>{set.name}</h3><p>{duration(set.mins)}</p>
        {design&&<p>{words(design)}</p>}{(design||look)&&<button className="mini" onClick={drop}><I n="close"/>{design?'Remove my design':'Remove this look'}</button>}
        <p><b>{when||'No time chosen yet'}</b></p>
        <dl>{[['Starting price',set.price],...(more?.total?[['Your design',more.total]]:[]),['Deposit now',deposit],['Balance from',Math.max(0,price-deposit)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{naira(v)}</dd></div>)}</dl></div>
      </aside>
    </div>
    {next&&<div className="steady"><span><b>{set.name}</b>From {naira(price)}</span>{button('')}</div>}
  </div>
}
