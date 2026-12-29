import {useEffect,useState} from 'react'
import {SERVICES,HOURS,BANK,DEPOSIT,PHONE,WHATSAPP,naira,duration} from './data.js'
import {db,iso} from './db.js'
import {DEFS,row,words,fullWords} from './nails.js'
import {chosen,forget} from './visit.js'
import {PaintedNail} from './Home.jsx'
const day=(d,o)=>d.toLocaleDateString('en-GB',o)
const clock=h=>`${h%12||12}${h<12?'am':'pm'}`
// 14 days starting tomorrow
const days=()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i+1);return d})
// last start is the latest full hour that still finishes before closing
const times=(d,mins)=>{const [a,b]=HOURS[d.getDay()];return Array.from({length:Math.floor(b-mins/60)-a+1},(_,i)=>a+i)}
export default function Booking(){
  const [step,setStep]=useState(1)
  const [set,pickSet]=useState(()=>{const all=SERVICES.flatMap(g=>g[1]);return all.find(s=>s.name===chosen().service)||all[0]})
  const [dates]=useState(days)
  const [date,setDate]=useState(()=>dates.find(d=>HOURS[d.getDay()]))
  const [time,setTime]=useState(null)
  const [who,setWho]=useState({name:'',phone:'',idea:''})
  const [taken,setTaken]=useState([]),[hold,setHold]=useState(null),[note,setNote]=useState(''),[busy,setBusy]=useState(false)
  const [{look,design},setPicked]=useState(chosen)
  const drop=()=>{forget();setPicked({look:'',design:null})}
  const idea=[design&&fullWords(design),who.idea.trim()].filter(Boolean).join('. ')
  const refresh=()=>db&&db.rpc('taken').then(({data})=>setTaken(data||[]))
  useEffect(()=>{refresh()},[])
  const free=(d,h)=>!taken.some(t=>t.day===iso(d)&&h*60<t.start+t.mins&&t.start<h*60+set.mins)
  const reserve=async()=>{
    if(!db)return go(4)
    setBusy(true);setNote('')
    const {data,error}=await db.rpc('book',{p_day:iso(date),p_start:time*60,p_mins:set.mins,p_service:set.name,p_price:set.price,p_name:who.name.trim(),p_phone:who.phone.trim(),p_idea:idea.slice(0,500),p_look:look,p_replace:hold})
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
  const when=time!==null&&`${day(date,{weekday:'short'})} ${date.getDate()} ${day(date,{month:'short'})}, ${clock(time)}`
  const go=n=>{setStep(n);scrollTo(0,0)}
  const field=k=>({value:who[k],onChange:e=>setWho({...who,[k]:e.target.value})})
  const ready=who.name.trim()&&who.phone.replace(/\D/g,'').length>=10
  const message=`Hi Tiny Nails, I want to book:\n${set.name} (${naira(set.price)})\n${when}\nName: ${who.name}\nPhone: ${who.phone}${idea?`\nDesign: ${idea}`:''}\n${look?`Look: ${location.origin}/img/${look}.jpg\n`:''}I am attaching my ${naira(DEPOSIT)} deposit screenshot.`
  const all=times(date,set.mins).filter(h=>free(date,h))
  const next=[null,{label:'Choose a time',onClick:()=>go(2)},{label:'Add your details',onClick:()=>go(3),disabled:time===null},{label:'Go to deposit',type:'submit',form:'details',disabled:!ready||busy},null][step]
  const button=className=>next&&(({label,...p})=><button className={`btn ${className}`} {...p}>{label}</button>)(next)
  const wa={target:'_blank',rel:'noreferrer',href:`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`}
  return <div className="booking">
    <header className="top"><div className="nav"><a href="#top" aria-label="Tiny Nails home"><span className="logo"/></a><a className="txt" href={`tel:${PHONE.replace(/ /g,'')}`}>{PHONE}</a></div></header>
    <div className="flow">
      <main>
        <div className="prog">{[1,2,3,4].map(n=><PaintedNail key={n} k={n<=step?0:100}/>)}<span>Step {step} of 4</span>{step>1&&<button className="txt" onClick={()=>go(step-1)}>Back</button>}</div>
        <div className="pane" key={step}>
        <h2>{['Pick your set','Pick your time','Your details','Secure your slot'][step-1]}</h2>
        {step===1&&SERVICES.map(([group,list])=><div key={group}><h4>{group}</h4><div className="sets">
          {list.map(s=><button key={s.name} aria-pressed={s===set} onClick={()=>{pickSet(s);setTime(null)}}><b>{s.name}</b><b>{naira(s.price)}</b><small>{duration(s.mins)}</small></button>)}
        </div></div>)}
        {step===2&&<>
          <div className="days">{dates.map(d=><button key={+d} disabled={!HOURS[d.getDay()]} aria-pressed={d===date} onClick={()=>{setDate(d);setTime(null)}}>
            {day(d,{weekday:'short'})}<b>{d.getDate()}</b>{HOURS[d.getDay()]?day(d,{month:'short'}):'Closed'}</button>)}</div>
          <h4>Start times</h4>
          {!all.length&&<p>Fully booked. Pick another day.</p>}
          <div className="times">{all.map(h=><button key={h} aria-pressed={h===time} onClick={()=>setTime(h)}>{clock(h)}</button>)}</div>
        </>}
        {step===3&&<form id="details" onSubmit={e=>{e.preventDefault();ready&&!busy&&reserve()}}>
          <label>Name<input autoComplete="name" maxLength="80" {...field('name')}/></label>
          <label>Phone number<input type="tel" autoComplete="tel" maxLength="20" {...field('phone')}/></label>
          <label>{design?'Anything to add? (optional)':'Design idea (optional)'}<textarea rows="4" maxLength="250" {...field('idea')}/></label>
          <p className="muted">Charms, art work, 3D designs and extra length cost more.</p><p role="alert">{note}</p>
        </form>}
        {step===4&&<div className="pay">
          <p>Transfer {naira(DEPOSIT)} to the account below, then send the payment screenshot to {PHONE} to confirm your booking.</p>
          <dl className="bank">{[['Bank',BANK.bank],['Name',BANK.name],['Account',BANK.account],['Amount',naira(DEPOSIT)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button className="txt" onClick={()=>navigator.clipboard.writeText(BANK.account).then(()=>setNote('Account number copied'),()=>setNote('Could not copy. Press and hold the number instead.'))}>Copy account number</button>
          {db&&<label>Upload your payment screenshot<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>upload(e.target.files[0])}/></label>}
          {db&&<p>Your time is held for 2 hours until you upload it.</p>}
          <p role="status">{note}</p>
          <a className="btn" {...wa}>{db?'Message on WhatsApp':'Send screenshot'}</a>
          <p className="muted" style={{marginTop:20}}>You can cancel or reschedule anytime before your appointment time.</p>
        </div>}
        </div>
        {button('next')}
      </main>
      <aside className="sumcard">
        {design?<svg className="shot" viewBox="0 0 336 250" role="img" aria-label={words(design)} dangerouslySetInnerHTML={{__html:`<defs>${DEFS}</defs>${row(design)}`}}/>:<img className="shot" src={`/img/${look||set.photo}.jpg`} alt=""/>}
        <div><h3>{set.name}</h3><p>{duration(set.mins)}</p>
        {design&&<p>{words(design)}</p>}{(design||look)&&<button className="txt" onClick={drop}>{design?'Remove my design':'Remove this look'}</button>}
        <p><b>{when||'No time chosen yet'}</b></p>
        <dl>{[['Starting price',set.price],['Deposit now',DEPOSIT],['Balance from',Math.max(0,set.price-DEPOSIT)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{naira(v)}</dd></div>)}</dl></div>
      </aside>
    </div>
    {next&&<div className="steady"><span><b>{set.name}</b>From {naira(set.price)}</span>{button('')}</div>}
  </div>
}
