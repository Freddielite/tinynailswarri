import {useLayoutEffect,useState} from 'react'
import {SERVICES,PHONE,ADDRESS,naira,duration} from './data.js'
const img=n=>`/img/${n}.jpg`
const Book=({children='Book your slot'})=><a className="btn" href="#book">{children}</a>
const tel=`tel:${PHONE.replace(/ /g,'')}`
export default function Home(){
  const [look,setLook]=useState(null)
  useLayoutEffect(()=>{
    if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const io=new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).forEach((e,i)=>{
      e.target.style.animationDelay=`${i*110}ms`;e.target.classList.add('in');io.unobserve(e.target)
    }),{threshold:.15})
    document.querySelectorAll('section:not(.hero) h2, .gallery img, .wall').forEach(el=>{el.classList.add('reveal');io.observe(el)})
    return()=>io.disconnect()
  },[])
  return <>
    <div className="blush">
      <header className="wrap nav">
        <a href="#top"><img className="logo" src={img('logo')} alt="Tiny Nails"/></a>
        <nav><a href="#services">Services</a><a href="#work">Our work</a><a href="#before">Before you book</a><a href="#find">Find us</a></nav>
        <Book>Book</Book>
      </header>
      <section className="wrap hero" id="top">
        <div>
          <h1>We sabi<br/>work <em>die.</em></h1>
          <p>Acrylics, Gel X, BIAB and press-ons in Effurun, Delta. Pick your set, pick your time, and hold your slot with ₦3,000.</p>
          <div className="row"><Book/><a className="link" href="#services">See prices</a></div>
        </div>
        <div className="arches">{[1,2,3].map(i=><img key={i} src={img('h'+i)} alt="Nail sets done at Tiny Nails"/>)}</div>
      </section>
    </div>
    <section className="white" id="services"><div className="wrap">
      <div className="head"><h2>Services and prices</h2><p>These are starting prices. Length, charms, art work and 3D designs cost extra.</p></div>
      <div className="menu">{SERVICES.map(([group,list])=><div key={group}><h3>{group}</h3>
        {list.map(s=><div className="item" key={s.name}><div><b>{s.name}</b><small>{duration(s.mins)}{s.note&&`. ${s.note}`}</small></div><b>{naira(s.price)}</b></div>)}
      </div>)}</div>
    </div></section>
    <section className="dark" id="work"><div className="wrap wide">
      <h2>Fresh off <em>the table</em></h2>
      <div className="gallery">{[1,2,3,4,5,6,7].map(i=><img key={i} loading="lazy" src={img('w'+i)} alt={`Nail set ${i}, tap to view`} tabIndex="0" onClick={()=>setLook('w'+i)} onKeyDown={e=>e.key==='Enter'&&setLook('w'+i)}/>)}</div>
    </div></section>
    {look&&<dialog className="look" ref={d=>d&&!d.open&&d.showModal()} onClose={()=>setLook(null)}>
      <img src={img(look)} alt="Selected nail set"/>
      <div className="row"><a className="btn" href="#book" onClick={()=>sessionStorage.setItem('look',look)}>Book this look</a><button className="link" onClick={()=>setLook(null)}>Close</button></div>
    </dialog>}
    <section className="pink" id="before"><div className="wrap split">
      <div><h2>Before<br/>you book</h2><Book/></div>
      <div className="rules">
        <h4>₦3,000 secures your slot</h4><p>It comes off your total, so it is not an extra charge.</p>
        <h4>Send your payment screenshot</h4><p>Transfer the deposit, then send the screenshot to {PHONE}. That confirms your booking.</p>
        <h4>Plans changed?</h4><p>You can cancel or reschedule anytime before your appointment time.</p>
      </div>
    </div></section>
    <section className="mint" id="find"><div className="wrap split">
      <img className="wall" loading="lazy" src={img('wall')} alt="The green wall at Tiny Nails"/>
      <div><h2>Find the<br/>green wall</h2><p>{ADDRESS}</p>
        <dl>{[['Monday','9am to 6pm'],['Tuesday to Friday','9am to 5pm'],['Saturday','8am to 5pm'],['Sunday','Closed']].map(([d,h])=><div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
        <div className="row"><a className="btn green" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent('Our Lady’s High School, Effurun')+'&destination_place_id=ChIJFTttZZutQRARPWnMoYbeqLc'}>Get directions</a><a className="btn ghost" href={tel}>Call {PHONE}</a></div>
      </div>
    </div></section>
    <footer className="dark"><div className="wrap wide">
      <img src={img('logo-light')} alt="Tiny Nails"/>
      <div className="row"><b>tinynails, Effurun</b><a href={tel}>{PHONE}</a><a href="mailto:tinyysocials@gmail.com">tinyysocials@gmail.com</a><a href="#book">Book a slot</a></div>
    </div></footer>
  </>
}
