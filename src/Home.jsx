import {useEffect,useRef,useState} from 'react'
import {naira,duration} from './data.js'
import {useSite,fill,hoursList,openStatus,safePhoto} from './site.js'
import {dow,today} from './dates.js'
import {START,NAMES,SHAPES,calm,outline} from './nails.js'
import {startBooking} from './visit.js'
import {decode} from './share.js'
import {I,Ideas,usePics} from './ui.jsx'
import Builder from './Builder.jsx'
const almond=outline(1,{...SHAPES.Almond,e:2})
export const PaintedNail=({k})=><svg viewBox="-26 -66 52 124" aria-hidden="true"><path d={almond} transform="scale(.8)" style={{fill:"var(--blush)",stroke:"var(--ink)",strokeWidth:2}}/><g className="fillup" style={{clipPath:`inset(${k}% 0 0 0)`}}><path d={almond} transform="scale(.8)" style={{fill:"var(--red)"}}/></g></svg>
const Edge=({from})=><svg className="edge" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><path style={{fill:`var(--${from})`}}/></svg>
export default function Home(){
  const site=useSite(),{hero,builder,looks,prices,reviews,steps,find,services}=site
  const [S,setS]=useState(()=>{const {colors:c,designs:d,shapes,lengths,finishes}=builder,pick=(v,l)=>l.includes(v)?v:l[0]
    const sent=decode(new URLSearchParams(location.search).get('design'));if(sent)return sent
    return{...START,shape:pick(START.shape,shapes),len:pick(START.len,lengths),finish:pick(START.finish,finishes),nails:START.nails.map(n=>({color:pick(n.color,c.map(x=>x.name)),design:pick(n.design,d)}))}})
  const pics=usePics(),[open,setOpen]=useState(0),[bar,setBar]=useState(false),now=openStatus(site),day=dow(today())
  const tel=`tel:${find.phone.replace(/[^\d+]/g,'')}`,wa=`https://wa.me/${find.whatsapp.replace(/\D/g,'')}`,on=builder.on&&builder.colors.length>0
  const LINKS=[on&&['#build',builder.title],looks.items.length&&['#work','Lookbook'],['#services','Prices'],['#before',steps.title],['#find','Find us']].filter(Boolean)
  // each section's top edge takes the colour of the section above it
  const order=[['top','red'],on&&['build','mint'],looks.items.length&&['work','deep'],['services','blush'],reviews.items.length&&['reviews','mint'],['before','pink'],['find','mint']].filter(Boolean)
  const above=id=>order[order.findIndex(o=>o[0]===id)-1][1]
  const sheet=useRef(null),reel=useRef(null)
  useEffect(()=>{
    // section edges curve like a cuticle and flatten as they scroll up
    const edges=[...document.querySelectorAll('.edge')];let tick=0,building=false
    const flow=()=>{tick=0;const H=innerHeight||1
      edges.forEach(s=>{const y=s.getBoundingClientRect().top;if(y<-140||y>H+20)return;const k=calm?.5:Math.max(0,Math.min(1,y/H));s.firstChild.setAttribute('d',`M0 0H100V${k*8}C78 ${k*125} 22 ${k*125} 0 ${k*8}Z`)})
      setBar(scrollY>H*.8&&!building)}
    const onScroll=()=>{tick||=requestAnimationFrame(flow)}
    const buildIO=new IntersectionObserver(([e])=>{building=e.isIntersecting;flow()},{rootMargin:'-45% 0px -45% 0px'})
    const lookIO=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.5})
    const b=document.getElementById('build');b&&buildIO.observe(b);document.querySelectorAll('.look').forEach(l=>lookIO.observe(l))
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);flow()
    return()=>{removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);cancelAnimationFrame(tick);buildIO.disconnect();lookIO.disconnect()}
  },[on,looks.items.length,reviews.items.length])
  const slide=d=>reel.current.scrollBy({left:d*(reel.current.children[0].offsetWidth+24),behavior:calm?'auto':'smooth'})
  const change=p=>{setS({...S,...p,finish:'Glossy',target:-1,nails:NAMES.map((_,i)=>{const [color,design]=p.nails[i%p.nails.length];return{color,design}})});document.getElementById('build').scrollIntoView()}
  const photo=safePhoto((services[Math.max(0,open)]||services[0])?.photo)
  return <>
    {site.notice.on&&site.notice.text&&<p className="notice">{site.notice.text}</p>}
    <header className="hero" id="top">
      <svg className="paint" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{[0,1,2,3,4].map(i=>{const x=8+i*21,[a,b]=i%2?[112,-12]:[-12,112];return <path key={i} style={{'--i':i}} d={`M${x} ${a}C${x+2} ${a+(b-a)*.3} ${x-2} ${a+(b-a)*.7} ${x} ${b}`}/>})}</svg>
      <img src={safePhoto(hero.photo)} alt={hero.alt}/>
      <div className="nav"><a href="#top" aria-label="Tiny Nails"><span className="logo"/></a>
        <nav>{LINKS.filter(l=>l[0]!=='#before').map(([h,t])=><a key={h} href={h}>{t}</a>)}</nav>
        <button className="menu" onClick={()=>sheet.current.showModal()}>Menu</button></div>
      <div className="w say"><h1 style={{'--n':Math.max(9,hero.line1.length,hero.line2.length+hero.accent.length+1)}}>{hero.line1}<br/>{hero.line2} <em>{hero.accent}</em></h1><div>
        <p>{fill(hero.text,site)}</p>
        <div className="row acts"><a className="btn" href={on?'#build':'#services'}>{on?builder.title:'See prices'}</a><button className="alt" onClick={()=>startBooking()}>Book your slot</button></div></div></div>
    </header>
    <dialog id="sheet" ref={sheet} aria-label="Menu"><button className="mini" onClick={()=>sheet.current.close()}><I n="close"/>Close</button>{LINKS.map(([h,t])=><a key={h} href={h} onClick={()=>sheet.current.close()}>{t}</a>)}</dialog>

    {on&&<section id="build"><Edge from="red"/><div className="w">
      <div className="bh"><h2>{builder.title}</h2><p>{builder.text}</p></div>
      <Builder S={S} setS={setS}/>
    </div></section>}

    {looks.items.length>0&&<section id="work"><Edge from={above('work')}/>
      <div className="w lh"><h2>{looks.title}</h2><div className="arr"><button aria-label="Previous looks" onClick={()=>slide(-1)}><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><button aria-label="Next looks" onClick={()=>slide(1)}><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg></button></div></div>
      <div className="reel" ref={reel} tabIndex="0" role="group" aria-label="Lookbook" onKeyDown={e=>{if(e.target===reel.current&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}}}>
        {looks.items.map(l=><article className="look" key={l.id}><div className="ph"><img loading="lazy" src={safePhoto(l.photo)} alt={l.alt||l.name}/></div><h3>{l.name}</h3>
          <div className="row acts"><button className="btn" onClick={()=>startBooking({look:l.id,service:l.service||undefined})}>Book this look</button>{on&&l.preset&&<button className="alt" onClick={()=>change(l.preset)}>Change it up</button>}</div></article>)}
      </div>
      {looks.askOn&&<div className="w ask"><div><h3>{looks.askTitle}</h3><p>{looks.askText}</p></div><div><Ideas/>{pics.length>0&&<button className="btn" onClick={()=>startBooking()}>Book with {pics.length===1?'this picture':'these pictures'}</button>}</div></div>}</section>}

    <section id="services"><Edge from={above('services')}/><div className="w pl">
      <div><h2>{prices.title}</h2><p>{prices.text}</p>
        <div>{services.map((s,i)=><div className={`sv${i===open?' on':''}`} key={s.id}>
          <button aria-expanded={i===open} onClick={()=>setOpen(i===open?-1:i)}>{s.name}<b>{naira(s.price)}</b></button>
          <div className="more"><div><div className="ph"><img loading="lazy" src={safePhoto(s.photo)} alt=""/></div><div className="row"><span>{duration(s.mins)}{s.note&&`. ${s.note}`}</span><button className="btn" onClick={()=>startBooking({service:s.name})}>Book</button></div></div></div>
        </div>)}</div></div>
      <Coat src={photo}/>
    </div></section>

    {reviews.items.length>0&&<section id="reviews"><Edge from="blush"/><div className="w"><h2>{reviews.title}</h2>
      <div className="rv">{reviews.items.map((r,i)=><figure key={i}><blockquote>{r.text}</blockquote><figcaption>{r.name}</figcaption></figure>)}</div></div></section>}

    <section id="before"><Edge from={above('before')}/><div className="w"><h2>{steps.title}</h2>
      <ol className="st">{steps.items.map((s,i,all)=><li key={i}><PaintedNail k={100-100*(i+1)/all.length}/><h3>{fill(s.title,site)}</h3><p>{fill(s.text,site)}</p></li>)}</ol>
      <p>{fill(steps.note,site)}</p></div></section>

    <section id="find"><Edge from="pink"/><div className="w fd">
      <img loading="lazy" src={safePhoto(find.photo)} alt={find.alt}/>
      <div><h2>{find.title}</h2><p>{find.address}</p><p id="now">{now}</p>
        <dl>{hoursList(site).map(h=><div key={h.label} className={h.days.includes(day)?'today':''}><dt>{h.label}</dt><dd>{h.text}</dd></div>)}</dl>
        <div className="row acts tall"><a className="btn ink" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(find.map)}>Get directions</a><a className="alt" href={tel}><I n="phone"/>Call {find.phone}</a></div></div>
    </div></section>
    <footer><div className="w"><span className="logo"/><div className="row"><a className="mini" target="_blank" rel="noreferrer" href={wa}><I n="chat"/>WhatsApp</a><a className="mini" href={tel}><I n="phone"/>{find.phone}</a>{find.email&&<a className="mini" href={`mailto:${find.email}`}><I n="mail"/>{find.email}</a>}{/^https:\/\//.test(find.instagram)&&<a className="mini" target="_blank" rel="noreferrer" href={find.instagram}><I n="camera"/>Instagram</a>}</div></div></footer>
    <div className={`bar${bar?' up':''}`} inert={bar?undefined:''}><a className="btn wa" target="_blank" rel="noreferrer" href={wa}>WhatsApp</a><button className="btn" onClick={()=>startBooking()}>Book your slot</button></div>
  </>
}
// a new photo paints up over the last one
function Coat({src}){
  const last=useRef(src),under=useRef(src)
  if(last.current!==src){under.current=last.current;last.current=src}
  return <div className="pic" aria-hidden="true"><img src={under.current} alt=""/>{under.current!==src&&<img key={src} src={src} alt=""/>}</div>
}
