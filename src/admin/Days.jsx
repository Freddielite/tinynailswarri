import {useEffect,useMemo,useState} from 'react'
import {naira} from '../data.js'
import {open} from '../site.js'
import {addDays,at,dow,fmt,nowMins,today} from '../dates.js'
import {STATUS,clientsOf,live,past,stateOf,stranded} from './bookings.js'
import {Tag,Wa} from './Booking.jsx'
import {Icon,useDesk} from './parts.jsx'
const Row=({b,when,children})=>{const {openIt}=useDesk();return <div className="rowb"><button className="rb" onClick={()=>openIt(b)}><span className="when">{when==='day'?<>{fmt(b.day)}<b>{at(b.start)}</b></>:<b>{at(b.start)}</b>}</span><span className="who2"><b>{b.status==='blocked'?'Time off':b.name}</b>{b.status==='blocked'?b.note||(b.mins>=1440?'All day':`Until ${at(b.start+b.mins)}`):<>{b.service}{b.pictures?.length>0&&`, ${b.pictures.length} ${b.pictures.length===1?'picture':'pictures'}`}</>}</span></button>{children??<Tag b={b}/>}</div>}
const Empty=({children})=><p className="empty">{children}</p>
export function Today(){
  const {rows,save,openNew,openOff}=useDesk(),t=today(),tm=addDays(t,1),now=nowMins()
  const day=rows.filter(b=>b.day===t&&b.status!=='cancelled'),next=rows.filter(b=>b.day===tm&&b.status==='confirmed')
  const check=rows.filter(b=>stateOf(b)==='proof'&&!past(b)),close=rows.filter(b=>b.status==='confirmed'&&past(b)),wait=rows.filter(b=>stateOf(b)==='pending'&&!past(b))
  const mon=addDays(t,-((dow(t)+6)%7)),week=rows.filter(b=>live(b)&&b.status!=='no_show'&&b.day>=mon&&b.day<=addDays(mon,6)),month=rows.filter(b=>b.status==='completed'&&b.day.slice(0,7)===t.slice(0,7)),sum=l=>l.reduce((n,b)=>n+b.price,0)
  const lost=rows.filter(b=>stranded(b)&&b.day>=addDays(t,-14)),todo=check.length+close.length+lost.length
  return <><div className="top"><div><h1>{fmt(t,{weekday:'long',day:'numeric',month:'long'})}</h1><p>{day.filter(live).length?`${day.filter(live).length} ${day.filter(live).length===1?'client':'clients'} today`:'No clients today'}{todo?`, ${todo} ${todo===1?'thing needs':'things need'} you`:''}</p></div><div className="acts"><button className="b" onClick={()=>openNew({})}><Icon n="plus"/>New booking</button><button className="b ghost" onClick={()=>openOff({})}>Block time off</button></div></div>
    <div className="cols"><div>
      {lost.length>0&&<section className="card hot"><h2>Paid, but needs a new time</h2>{lost.map(b=><Row key={b.id} b={b} when="day"><Wa b={b}>Message</Wa></Row>)}</section>}
      {check.length>0&&<section className="card hot"><h2>Payments to check</h2>{check.map(b=><Row key={b.id} b={b} when="day"><button className="b small" onClick={()=>save(b.id,{status:'confirmed'},'Booking confirmed')}>Confirm</button></Row>)}</section>}
      {close.length>0&&<section className="card"><h2>How did these go?</h2>{close.map(b=><Row key={b.id} b={b} when="day"><span className="acts"><button className="b small" onClick={()=>save(b.id,{status:'completed'},'Marked as done')}>Done</button><button className="b small ghost" onClick={()=>save(b.id,{status:'no_show'},'Marked as a no-show')}>No-show</button></span></Row>)}</section>}
      <section className="card"><h2>Today</h2>{day.length?day.map(b=><div key={b.id} className={b.start<=now&&now<b.start+b.mins&&b.mins<1440?'isnow':''}><Row b={b}/></div>):<Empty>Nothing booked. New bookings show up here by themselves.</Empty>}</section>
    </div><div>
      <dl className="stats"><div><dt>Bookings this week</dt><dd>{week.length}</dd></div><div><dt>Worth this week</dt><dd>{naira(sum(week))}</dd></div><div><dt>Earned this month</dt><dd>{naira(sum(month))}</dd></div></dl>
      <section className="card"><h2>Tomorrow</h2>{next.length?next.map(b=><Row key={b.id} b={b}><Wa b={b} kind="remind">Remind</Wa></Row>):<Empty>No confirmed bookings tomorrow.</Empty>}</section>
      {wait.length>0&&<section className="card"><h2>Waiting for a deposit</h2>{wait.map(b=><Row key={b.id} b={b} when="day"><Wa b={b}>Message</Wa></Row>)}</section>}
    </div></div></>
}
const H=62
export function Calendar(){
  const {rows,site,openIt,openNew,openOff}=useDesk(),[narrow,setNarrow]=useState(()=>innerWidth<860),[at0,setAt]=useState(today)
  useEffect(()=>{const f=()=>setNarrow(innerWidth<860);addEventListener('resize',f);return()=>removeEventListener('resize',f)},[])
  const mon=addDays(at0,-((dow(at0)+6)%7)),days=narrow?[at0]:Array.from({length:7},(_,i)=>addDays(mon,i)),shown=rows.filter(b=>b.status!=='cancelled'&&days.includes(b.day))
  const hrs=site.booking.hours.filter(Boolean),part=shown.filter(b=>b.mins<1440),lo=Math.floor(Math.min(8,...hrs.map(h=>h[0]),...part.map(b=>b.start/60))),hi=Math.ceil(Math.max(18,...hrs.map(h=>h[1]),...part.map(b=>(b.start+b.mins)/60)))
  const top=m=>(m/60-lo)*H,step=narrow?1:7
  return <><div className="top"><h1>{narrow?fmt(at0,{weekday:'short',day:'numeric',month:'long'}):`${fmt(days[0],{day:'numeric',month:'short'})} to ${fmt(days[6],{day:'numeric',month:'short',year:'numeric'})}`}</h1><div className="acts"><button className="ico" aria-label="Earlier" onClick={()=>setAt(addDays(at0,-step))}><Icon n="left"/></button><button className="b ghost" onClick={()=>setAt(today())}>Today</button><button className="ico" aria-label="Later" onClick={()=>setAt(addDays(at0,step))}><Icon n="right"/></button><button className="b" onClick={()=>openNew({day:at0<today()?today():at0})}><Icon n="plus"/>New booking</button><button className="b ghost" onClick={()=>openOff({day:at0})}>Block time off</button></div></div>
    {narrow&&<div className="strip">{Array.from({length:7},(_,i)=>addDays(mon,i)).map(d=><button key={d} aria-pressed={d===at0} onClick={()=>setAt(d)}>{fmt(d,{weekday:'narrow'})}<b>{fmt(d,{day:'numeric'})}</b><i data-n={rows.some(b=>b.day===d&&live(b))||undefined}/></button>)}</div>}
    <div className="cal" style={{'--n':days.length}}>
      {!narrow&&<div className="ch"><span/>{days.map(d=><b key={d} className={d===today()?'now':''}>{fmt(d,{weekday:'short',day:'numeric'})}</b>)}</div>}
      <div className="cb" style={{height:(hi-lo)*H}}><div className="hours">{Array.from({length:hi-lo},(_,i)=><span key={i} style={{top:i*H}}>{at((lo+i)*60)}</span>)}</div>
        {days.map(d=>{const o=open(site,d);return <div className="day" key={d}>
          {Array.from({length:hi-lo},(_,i)=>{const m=(lo+i)*60;return <button key={i} className={o&&m>=o[0]&&m<o[1]?'slot':'slot shut'} style={{top:i*H,height:H}} aria-label={`Add a booking on ${fmt(d)} at ${at(m)}`} onClick={()=>openNew({day:d,start:m})}/>})}
          {shown.filter(b=>b.day===d).map(b=>{const all=b.mins>=1440;return <button key={b.id} className={`ev ${stateOf(b)}`} data-short={b.mins<50||undefined} style={{top:all?0:top(b.start)+1,height:all?'100%':Math.max(26,b.mins/60*H-2)}} onClick={()=>openIt(b)}><b>{b.status==='blocked'?'Time off':b.name}</b><span>{all?b.note:`${at(b.start)}, ${b.status==='blocked'?b.note:b.service}`}</span></button>})}
          {d===today()&&nowMins()/60>lo&&nowMins()/60<hi&&<i className="line" style={{top:top(nowMins())}}/>}</div>})}
      </div></div>
    <p className="key">{['confirmed','proof','pending','completed','blocked'].map(k=><span key={k}><i className={k}/>{STATUS[k]}</span>)}</p></>
}
export function Bookings(){
  const {rows,openNew}=useDesk(),[f,setF]=useState('coming'),[q,setQ]=useState(''),[max,setMax]=useState(50),t=today()
  const F={coming:['Coming up',b=>live(b)&&b.day>=t],proof:['Check payment',b=>stateOf(b)==='proof'],pending:['Awaiting deposit',b=>stateOf(b)==='pending'],past:['Past',b=>live(b)&&b.day<t],cancelled:['Cancelled',b=>b.status==='cancelled'&&b.service!=='Time off'],all:['All',b=>b.service!=='Time off']}
  const s=q.trim().toLowerCase(),hit=rows.filter(b=>F[f][1](b)&&(!s||[b.name,b.phone,b.service,b.idea,b.note].some(x=>x?.toLowerCase().includes(s))));if(['past','cancelled','all'].includes(f))hit.reverse()
  const csv=()=>{const cols=['day','time','name','phone','service','price','deposit','paid','status','idea','note'],esc=v=>{v=String(v??'');if(/^[=+\-@\t]/.test(v))v="'"+v;return`"${v.replaceAll('"','""')}"`}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[cols.join(),...hit.map(b=>cols.map(c=>esc(c==='time'?at(b.start):c==='status'?STATUS[stateOf(b)]:b[c])).join())].join('\n')],{type:'text/csv'}));a.download=`tiny-nails-bookings-${t}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
  return <><div className="top"><h1>Bookings</h1><div className="acts"><button className="b" onClick={()=>openNew({})}><Icon n="plus"/>New booking</button><button className="b ghost" disabled={!hit.length} onClick={csv}>Download list</button></div></div>
    <input className="search" type="search" placeholder="Search name, phone, service or note" aria-label="Search bookings" value={q} onChange={e=>setQ(e.target.value)}/>
    <div className="tabs">{Object.entries(F).map(([k,[n,fn]])=><button key={k} aria-pressed={k===f} onClick={()=>{setF(k);setMax(50)}}>{n}{['proof','pending'].includes(k)&&rows.some(fn)&&<i>{rows.filter(fn).length}</i>}</button>)}</div>
    <section className="card">{hit.length?hit.slice(0,max).map(b=><Row key={b.id} b={b} when="day"/>):<Empty>{s?'No bookings match that search.':'Nothing here.'}</Empty>}{hit.length>max&&<button className="lnk" onClick={()=>setMax(max+50)}>Show more</button>}</section></>
}
export function Clients(){
  const {rows,openIt,openNew}=useDesk(),[q,setQ]=useState(''),[sort,setSort]=useState('recent'),[on,setOn]=useState(null)
  const all=useMemo(()=>clientsOf(rows),[rows]),s=q.trim().toLowerCase(),last=c=>c.rows.at(-1).day
  const list=all.filter(c=>!s||c.name.toLowerCase().includes(s)||c.phone.includes(s)).sort({recent:(a,b)=>last(b).localeCompare(last(a)),spent:(a,b)=>b.spent-a.spent,name:(a,b)=>a.name.localeCompare(b.name)}[sort])
  return <><div className="top"><div><h1>Clients</h1><p>Everyone who has booked, built from their phone number.</p></div></div>
    <div className="bar2"><input className="search" type="search" placeholder="Search name or phone" aria-label="Search clients" value={q} onChange={e=>setQ(e.target.value)}/><div className="tabs">{[['recent','Recent'],['spent','Top spenders'],['name','A to Z']].map(([k,n])=><button key={k} aria-pressed={k===sort} onClick={()=>setSort(k)}>{n}</button>)}</div></div>
    <section className="card">{list.length?list.map(c=><div className="cl" key={c.key}><button className="rb" aria-expanded={on===c.key} onClick={()=>setOn(on===c.key?null:c.key)}><span className="av">{c.name.slice(0,1).toUpperCase()||'?'}</span><span className="who2"><b>{c.name}</b>{c.next?`Next: ${fmt(c.next.day)}, ${at(c.next.start)}`:c.last?`Last visit ${fmt(c.last.day)}`:'No visits yet'}</span></button><span className="nums"><b>{naira(c.spent)}</b>{c.visits} {c.visits===1?'visit':'visits'}{c.missed>0&&<em>{c.missed} no-show{c.missed>1&&'s'}</em>}</span>
      {on===c.key&&<div className="more2"><div className="acts"><button className="b small" onClick={()=>openNew({name:c.name,phone:c.phone,service:c.rows.at(-1).service})}>Book again</button><Wa b={c.rows.at(-1)}>WhatsApp</Wa><a className="lnk" href={`tel:${c.phone.replace(/[^\d+]/g,'')}`}>Call {c.phone}</a></div>{[...c.rows].reverse().slice(0,12).map(b=><button className="hist" key={b.id} onClick={()=>openIt(b)}><span>{fmt(b.day,{day:'numeric',month:'short',year:'numeric'})}</span><span>{b.service}</span><Tag b={b}/></button>)}</div>}</div>):<Empty>{s?'No clients match that search.':'Clients appear here after their first booking.'}</Empty>}</section></>
}
