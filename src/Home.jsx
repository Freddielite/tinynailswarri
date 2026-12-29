import {useEffect,useRef,useState} from 'react'
import {SERVICES,HOURS,PHONE,WHATSAPP,ADDRESS,naira,duration} from './data.js'
import {START,NAMES,SHAPES,calm,outline} from './nails.js'
import {startBooking} from './visit.js'
import Builder from './Builder.jsx'
const img=n=>`/img/${n}.jpg`
const tel=`tel:${PHONE.replace(/ /g,'')}`
const LINKS=[['#build','Build your set'],['#work','Lookbook'],['#services','Prices'],['#before','Before you book'],['#find','Find us']]
// photo, name, description, and the builder settings closest to it (nails run thumb to little finger)
const LOOKS=[
  ['w1','Blue blossom','Stiletto nails with pale blue tips and 3D flowers',{shape:'Stiletto',len:'Long',nails:[['Baby blue','3D flowers']]}],
  ['w2','Gold and onyx','Extra long nails with gold charms and black tips',{shape:'Stiletto',len:'Extra long',nails:[['Nude pink','Charms'],['Nude pink','Charms'],['Black','French'],['Nude pink','Charms'],['Nude pink','Plain']]}],
  ['w3','Tiger tips','Stiletto nails with orange, white and pink tips',{shape:'Stiletto',len:'Long',nails:[['Hot pink','Ombré'],['Hot pink','Ombré'],['Tangerine','French'],['White','French'],['Tangerine','French']]}],
  ['w5','Nude leopard','Nude almond nails with leopard accents',{shape:'Almond',len:'Medium',nails:[['Nude pink','Plain'],['Nude pink','Plain'],['Nude pink','Plain'],['Nude pink','Leopard'],['Nude pink','Plain']]}],
  ['w4','Dotted toes','French toes with black dots',null],
  ['w7','White French','Square nails with frosted white tips',{shape:'Square',len:'Medium',nails:[['White','French']]}],
  ['w6','Mix and match','Almond nails with black and white patterns',{shape:'Almond',len:'Medium',nails:[['Black','French'],['White','French'],['Black','French'],['White','Leopard'],['Black','French']]}]]
const STEPS=[['Pick your set and time','Choose from the price list, the lookbook or the set you built.',66],['Hold it with ₦3,000','It comes off your total, so it is not an extra charge.',33],['Send your screenshot',`Send the payment screenshot to ${PHONE}. That confirms your booking.`,0]]
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const clock=h=>`${h%12||12}${h<12?'am':'pm'}`
// Nigeria is UTC+1 all year, so this is right wherever the visitor is
function openStatus(){
  const t=new Date(Date.now()+36e5),day=t.getUTCDay(),h=t.getUTCHours()+t.getUTCMinutes()/60,today=HOURS[day]
  let next=day;do next=(next+1)%7;while(!HOURS[next])
  return{day,text:today&&h>=today[0]&&h<today[1]?`Open now until ${clock(today[1])}`:today&&h<today[0]?`Opens today at ${clock(today[0])}`:`Closed now. Opens ${DAYS[next]} at ${clock(HOURS[next][0])}`}
}
const almond=outline(1,{...SHAPES.Almond,e:2})
export const PaintedNail=({k})=><svg viewBox="-26 -66 52 124" aria-hidden="true"><path d={almond} transform="scale(.8)" fill="#fef5f2" stroke="#18332a" strokeWidth="2"/><g className="fillup" style={{clipPath:`inset(${k}% 0 0 0)`}}><path d={almond} transform="scale(.8)" fill="#b92b17"/></g></svg>
const Edge=({from})=><svg className="edge" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><path fill={from}/></svg>
export default function Home(){
  const [S,setS]=useState(START),[open,setOpen]=useState(0),[bar,setBar]=useState(false),[now]=useState(openStatus)
  const sheet=useRef(null),reel=useRef(null)
  useEffect(()=>{
    // section edges curve like a cuticle and flatten as they scroll up
    const edges=[...document.querySelectorAll('.edge')];let tick=0,building=false
    const flow=()=>{tick=0;const H=innerHeight
      edges.forEach(s=>{const y=s.getBoundingClientRect().top;if(y<-140||y>H+20)return;const k=calm?.5:Math.max(0,Math.min(1,y/H));s.firstChild.setAttribute('d',`M0 0H100V${k*8}C78 ${k*125} 22 ${k*125} 0 ${k*8}Z`)})
      setBar(scrollY>H*.8&&!building)}
    const onScroll=()=>{tick||=requestAnimationFrame(flow)}
    const buildIO=new IntersectionObserver(([e])=>{building=e.isIntersecting;flow()},{rootMargin:'-45% 0px -45% 0px'})
    const lookIO=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.5})
    buildIO.observe(document.getElementById('build'));document.querySelectorAll('.look').forEach(l=>lookIO.observe(l))
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);flow()
    return()=>{removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);cancelAnimationFrame(tick);buildIO.disconnect();lookIO.disconnect()}
  },[])
  const slide=d=>reel.current.scrollBy({left:d*(reel.current.children[0].offsetWidth+24),behavior:calm?'auto':'smooth'})
  const change=p=>{setS({...S,...p,finish:'Glossy',target:-1,nails:NAMES.map((_,i)=>{const [color,design]=p.nails[i%p.nails.length];return{color,design}})});document.getElementById('build').scrollIntoView()}
  const services=SERVICES.flatMap(g=>g[1]),photo=services[Math.max(0,open)].photo
  return <>
    <header className="hero" id="top">
      <svg className="paint" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{[0,1,2,3,4].map(i=>{const x=8+i*21,[a,b]=i%2?[112,-12]:[-12,112];return <path key={i} style={{'--i':i}} d={`M${x} ${a}C${x+2} ${a+(b-a)*.3} ${x-2} ${a+(b-a)*.7} ${x} ${b}`}/>})}</svg>
      <img src={img('w1')} alt="Long stiletto nails with pale blue tips, silver vines and 3D flowers"/>
      <div className="nav"><a href="#top" aria-label="Tiny Nails"><span className="logo"/></a>
        <nav>{LINKS.filter(l=>l[0]!=='#before').map(([h,t])=><a key={h} href={h}>{t}</a>)}</nav>
        <button className="menu" onClick={()=>sheet.current.showModal()}>Menu</button></div>
      <div className="w say"><h1>We sabi<br/>work <em>die.</em></h1><div>
        <p>Acrylics, Gel X, BIAB and press-ons in Effurun. Pick your set, pick your time, and hold your slot with ₦3,000.</p>
        <div className="row"><a className="btn" href="#build">Build your set</a><button className="txt" onClick={()=>startBooking()}>Book your slot</button></div></div></div>
    </header>
    <dialog id="sheet" ref={sheet} aria-label="Menu"><button className="txt" onClick={()=>sheet.current.close()}>Close</button>{LINKS.map(([h,t])=><a key={h} href={h} onClick={()=>sheet.current.close()}>{t}</a>)}</dialog>

    <section id="build"><Edge from="#b92b17"/><div className="w">
      <div className="bh"><h2>Build your set</h2><p>Choose it here and see it on a hand. Tap one nail to give it its own colour or design.</p></div>
      <Builder S={S} setS={setS}/>
    </div></section>

    <section id="work"><Edge from="#aecfbe"/>
      <div className="w lh"><h2>Fresh off the table</h2><div className="arr"><button aria-label="Previous looks" onClick={()=>slide(-1)}><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><button aria-label="Next looks" onClick={()=>slide(1)}><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg></button></div></div>
      <div className="reel" ref={reel} tabIndex="0" role="group" aria-label="Lookbook" onKeyDown={e=>{if(e.target===reel.current&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}}}>
        {LOOKS.map(([f,name,alt,preset])=><article className="look" key={f}><div className="ph"><img loading="lazy" src={img(f)} alt={alt}/></div><h3>{name}</h3>
          <div className="row"><button className="txt" onClick={()=>startBooking({look:f,service:f==='w4'?'Acrylic toes':undefined})}>Book this look</button>{preset&&<button className="txt" onClick={()=>change(preset)}>Change it up</button>}</div></article>)}
      </div></section>

    <section id="services"><Edge from="#11231d"/><div className="w pl">
      <div><h2>Services and prices</h2><p>These are starting prices. Length, charms, art work and 3D designs cost extra.</p>
        <div>{services.map((s,i)=><div className={`sv${i===open?' on':''}`} key={s.name}>
          <button aria-expanded={i===open} onClick={()=>setOpen(i===open?-1:i)}>{s.name}<b>{naira(s.price)}</b></button>
          <div className="more"><div><div className="ph"><img loading="lazy" src={img(s.photo)} alt=""/></div><div className="row"><span>{duration(s.mins)}{s.note&&`. ${s.note}`}</span><button className="btn" onClick={()=>startBooking({service:s.name})}>Book</button></div></div></div>
        </div>)}</div></div>
      <Coat src={img(photo)}/>
    </div></section>

    <section id="before"><Edge from="#fef5f2"/><div className="w"><h2>Before you book</h2>
      <ol className="st">{STEPS.map(([h,p,k])=><li key={h}><PaintedNail k={k}/><h3>{h}</h3><p>{p}</p></li>)}</ol>
      <p>Plans changed? Cancel or reschedule anytime before your appointment time.</p></div></section>

    <section id="find"><Edge from="#f5cdc4"/><div className="w fd">
      <img loading="lazy" src={img('wall')} alt="A fresh set held up in front of the green wall at Tiny Nails"/>
      <div><h2>Find the green wall</h2><p>{ADDRESS}</p><p id="now">{now.text}</p>
        <dl>{[['Monday','9am to 6pm',[1]],['Tuesday to Friday','9am to 5pm',[2,3,4,5]],['Saturday','8am to 5pm',[6]],['Sunday','Closed',[0]]].map(([d,h,n])=><div key={d} className={n.includes(now.day)?'today':''}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
        <div className="row"><a className="btn ink" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent('Our Lady’s High School, Effurun')+'&destination_place_id=ChIJFTttZZutQRARPWnMoYbeqLc'}>Get directions</a><a className="txt" href={tel}>Call {PHONE}</a></div></div>
    </div></section>
    <footer><div className="w"><span className="logo"/><div className="row"><a target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP}`}>WhatsApp</a><a href={tel}>{PHONE}</a><a href="mailto:tinyysocials@gmail.com">tinyysocials@gmail.com</a></div></div></footer>
    <div className={`bar${bar?' up':''}`} inert={bar?undefined:''}><a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP}`}>WhatsApp</a><button className="btn" onClick={()=>startBooking()}>Book your slot</button></div>
  </>
}
// a new photo paints up over the last one
function Coat({src}){
  const last=useRef(src),under=useRef(src)
  if(last.current!==src){under.current=last.current;last.current=src}
  return <div className="pic" aria-hidden="true"><img src={under.current} alt=""/>{under.current!==src&&<img key={src} src={src} alt=""/>}</div>
}
