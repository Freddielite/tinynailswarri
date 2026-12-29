import {useState} from 'react'
import {SERVICES,HOURS,BANK,DEPOSIT,PHONE,WHATSAPP,naira,duration} from './data.js'
const day=(d,o)=>d.toLocaleDateString('en-GB',o)
const clock=h=>`${h%12||12}${h<12?'am':'pm'}`
// 14 days starting tomorrow
const days=()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i+1);return d})
// last start is the latest full hour that still finishes before closing
const times=(d,mins)=>{const [a,b]=HOURS[d.getDay()];return Array.from({length:Math.floor(b-mins/60)-a+1},(_,i)=>a+i)}
export default function Booking(){
  const [step,setStep]=useState(1)
  const [set,pickSet]=useState(SERVICES[0][1][0])
  const [dates]=useState(days)
  const [date,setDate]=useState(()=>dates.find(d=>HOURS[d.getDay()]))
  const [time,setTime]=useState(null)
  const [who,setWho]=useState({name:'',phone:'',idea:''})
  const when=time!==null&&`${day(date,{weekday:'short'})} ${date.getDate()} ${day(date,{month:'short'})}, ${clock(time)}`
  const go=n=>{setStep(n);scrollTo(0,0)}
  const field=k=>({value:who[k],onChange:e=>setWho({...who,[k]:e.target.value})})
  const ready=who.name.trim()&&who.phone.replace(/\D/g,'').length>=10
  const message=`Hi Tiny Nails, I want to book:\n${set.name} (${naira(set.price)})\n${when}\nName: ${who.name}\nPhone: ${who.phone}${who.idea?`\nDesign idea: ${who.idea}`:''}\nI am attaching my ${naira(DEPOSIT)} deposit screenshot.`
  return <div className="blush booking">
    <header className="nav"><a href="#top"><img className="logo" src="/img/logo.jpg" alt="Tiny Nails"/></a><a className="link" href={`tel:${PHONE.replace(/ /g,'')}`}>{PHONE}</a></header>
    <div className="flow">
      <main>
        <div className="stepbar">Step {step} of 4{step>1&&<button className="link" onClick={()=>go(step-1)}>Back</button>}</div>
        <h2>{['Pick your set','Pick your time','Your details','Secure your slot'][step-1]}</h2>
        {step===1&&<>
          {SERVICES.map(([group,list])=><div key={group}><h4>{group}</h4><div className="sets">
            {list.map(s=><button key={s.name} aria-pressed={s===set} onClick={()=>{pickSet(s);setTime(null)}}><b>{s.name}</b><b>{naira(s.price)}</b><small>{duration(s.mins)}</small></button>)}
          </div></div>)}
          <button className="btn" onClick={()=>go(2)}>Choose a time</button>
        </>}
        {step===2&&<>
          <div className="days">{dates.map(d=><button key={+d} disabled={!HOURS[d.getDay()]} aria-pressed={d===date} onClick={()=>{setDate(d);setTime(null)}}>
            {day(d,{weekday:'short'})}<b>{d.getDate()}</b>{HOURS[d.getDay()]?day(d,{month:'short'}):'Closed'}</button>)}</div>
          <h4>Start times</h4>
          <div className="times">{times(date,set.mins).map(h=><button key={h} aria-pressed={h===time} onClick={()=>setTime(h)}>{clock(h)}</button>)}</div>
          <button className="btn" disabled={time===null} onClick={()=>go(3)}>Add your details</button>
        </>}
        {step===3&&<form onSubmit={e=>{e.preventDefault();ready&&go(4)}}>
          <label>Name<input autoComplete="name" {...field('name')}/></label>
          <label>Phone number<input type="tel" autoComplete="tel" {...field('phone')}/></label>
          <label>Design idea (optional)<textarea rows="4" {...field('idea')}/></label>
          <p className="muted">Charms, art work, 3D designs and extra length cost more.</p>
          <button className="btn" disabled={!ready}>Go to deposit</button>
        </form>}
        {step===4&&<div className="pay">
          <p>Transfer {naira(DEPOSIT)} to the account below, then send the payment screenshot to {PHONE} to confirm your booking.</p>
          <dl className="bank">{[['Bank',BANK.bank],['Name',BANK.name],['Account',BANK.account],['Amount',naira(DEPOSIT)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`}>Send screenshot</a>
          <p className="muted">You can cancel or reschedule anytime before your appointment time.</p>
        </div>}
      </main>
      <aside><img src="/img/w1.jpg" alt=""/><div>
        <h3>{set.name}</h3><small>{duration(set.mins)}</small><p><b>{when||'No time chosen yet'}</b></p>
        <dl>{[['Starting price',set.price],['Deposit now',DEPOSIT],['Balance from',Math.max(0,set.price-DEPOSIT)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{naira(v)}</dd></div>)}</dl>
      </div></aside>
    </div>
  </div>
}
