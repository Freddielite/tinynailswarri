import {useEffect,useState} from 'react'
import {naira,duration} from './data.js'
import {db} from './db.js'
import {useSite,groups,open,depositFor,safePhoto} from './site.js'
import {at,addDays,today,fmt} from './dates.js'
import {DEFS,row,words,fullWords} from './nails.js'
import {chosen,forget} from './visit.js'
import {PaintedNail} from './Home.jsx'
// every start time that still finishes before closing
const times=(site,day,mins)=>{const h=open(site,day),out=[];if(h)for(let t=h[0];t+mins<=h[1];t+=site.booking.every)out.push(t);return out}
export default function Booking({preview}){
  const site=useSite(),{services,find,booking:rules}=site
  const [step,setStep]=useState(1)
  const [name,setName]=useState(()=>chosen().service),set=services.find(s=>s.name===name)||services[0]
  const [dates]=useState(()=>Array.from({length:rules.days},(_,i)=>addDays(today(),i+1)))
  const [date,setDate]=useState(()=>dates.find(d=>open(site,d))||dates[0])
  const [time,setTime]=useState(null)
  const [who,setWho]=useState({name:'',phone:'',idea:''})
  const [taken,setTaken]=useState([]),[hold,setHold]=useState(null),[note,setNote]=useState(''),[busy,setBusy]=useState(false)
  const [{look:lookId,design},setPicked]=useState(chosen)
  const look=site.looks.items.find(l=>l.id===lookId),deposit=depositFor(site,set)
  const drop=()=>{forget();setPicked({look:'',design:null})}
  const idea=[design&&fullWords(design),who.idea.trim()].filter(Boolean).join('. ')
  const refresh=()=>db&&db.rpc('taken').then(({data})=>setTaken(data||[]))
  useEffect(()=>{refresh()},[])
  const free=(d,h)=>!taken.some(t=>t.day===d&&h<t.start+t.mins&&t.start<h+set.mins)
  const reserve=async()=>{
    if(!db||preview)return go(4)
    setBusy(true);setNote('')
    const {data,error}=await db.rpc('book',{p_day:date,p_start:time,p_mins:set.mins,p_service:set.name,p_price:set.price,p_name:who.name.trim(),p_phone:who.phone.trim(),p_idea:idea.slice(0,500),p_look:look?.id||'',p_replace:hold})
    setBusy(false)
    if(error){setNote(error.code==='23P01'?'Someone just took that time. Go back and pick another.':error.message);return refresh()}
    setHold(data);go(4)
  }
  const upload=async file=>{
    if(!file)return
    setBusy(true);setNote('Uploading…')
    const path=`${hold}-${Date.now()}`
    let {error}=await db.storage.from('proofs').upload(path,file)
    if(!error)({error}=await db.rpc('attach_proof',{p_id:hold,p_path:path}))
    setBusy(false);setNote(error?error.message:'Screenshot received. She will confirm your booking.')
  }
  const when=time!==null&&`${fmt(date)}, ${at(time)}`
  const go=n=>{setStep(n);scrollTo(0,0)}
  const field=k=>({value:who[k],onChange:e=>setWho({...who,[k]:e.target.value})})
  const ready=who.name.trim()&&who.phone.replace(/\D/g,'').length>=10
  const message=`Hi Tiny Nails, I want to book:\n${set.name} (${naira(set.price)})\n${when}\nName: ${who.name}\nPhone: ${who.phone}${idea?`\nDesign: ${idea}`:''}\n${look?`Look: ${new URL(look.photo,location.origin)}\n`:''}I am attaching my ${naira(deposit)} deposit screenshot.`
  const all=times(site,date,set.mins).filter(h=>free(date,h))
  const next=[null,{label:'Choose a time',onClick:()=>go(2)},{label:'Add your details',onClick:()=>go(3),disabled:time===null},{label:'Go to deposit',type:'submit',form:'details',disabled:!ready||busy},null][step]
  const button=className=>next&&(({label,...p})=><button className={`btn ${className}`} {...p}>{label}</button>)(next)
  const wa={target:'_blank',rel:'noreferrer',href:`https://wa.me/${find.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(message)}`}
  return <div className="booking">
    <header className="top"><div className="nav"><a href="#top" aria-label="Tiny Nails home"><span className="logo"/></a><a className="txt" href={`tel:${find.phone.replace(/[^\d+]/g,'')}`}>{find.phone}</a></div></header>
    <div className="flow">
      <main>
        <div className="prog">{[1,2,3,4].map(n=><PaintedNail key={n} k={n<=step?0:100}/>)}<span>Step {step} of 4</span>{step>1&&<button className="txt" onClick={()=>go(step-1)}>Back</button>}</div>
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
          <p className="muted">Charms, art work, 3D designs and extra length cost more.</p><p role="alert">{note}</p>
        </form>}
        {step===4&&<div className="pay">
          <p>Transfer {naira(deposit)} to the account below, then send the payment screenshot to {find.phone} to confirm your booking.</p>
          <dl className="bank">{[['Bank',rules.bank],['Name',rules.bankName],['Account',rules.account],['Amount',naira(deposit)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button className="txt" onClick={()=>navigator.clipboard.writeText(rules.account).then(()=>setNote('Account number copied'),()=>setNote('Could not copy. Press and hold the number instead.'))}>Copy account number</button>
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
        {design?<svg className="shot" viewBox="0 0 336 250" role="img" aria-label={words(design)} dangerouslySetInnerHTML={{__html:`<defs>${DEFS}</defs>${row(design)}`}}/>:<img className="shot" src={safePhoto(look?.photo||set.photo)} alt=""/>}
        <div><h3>{set.name}</h3><p>{duration(set.mins)}</p>
        {design&&<p>{words(design)}</p>}{(design||look)&&<button className="txt" onClick={drop}>{design?'Remove my design':'Remove this look'}</button>}
        <p><b>{when||'No time chosen yet'}</b></p>
        <dl>{[['Starting price',set.price],['Deposit now',deposit],['Balance from',Math.max(0,set.price-deposit)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{naira(v)}</dd></div>)}</dl></div>
      </aside>
    </div>
    {next&&<div className="steady"><span><b>{set.name}</b>From {naira(set.price)}</span>{button('')}</div>}
  </div>
}
