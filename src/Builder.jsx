import {useEffect,useRef,useState} from 'react'
import {SHAPES,LEN,COLORS,DESIGNS,FINISH,SKIN,NAMES,HAND,PLACES,WIDTHS,calm,createHand,outline,words} from './nails.js'
import {naira,duration} from './data.js'
import {extrasFor,useSite} from './site.js'
import {startBooking} from './visit.js'
import {readPhoto} from './tryon.js'
import {linkFor,picture} from './share.js'
import {I} from './ui.jsx'
const any=a=>a[Math.floor(Math.random()*a.length)]
const hand={__html:HAND}
const random=(S,o)=>{
  const look=()=>({color:any(Object.keys(COLORS)),design:any(o.designs)}),main=look(),accent=look(),k=1+Math.floor(Math.random()*4)
  return{...S,shape:any(o.shapes),len:any(o.lengths),finish:any(o.finishes),target:-1,nails:NAMES.map((_,i)=>i===k?accent:main)}
}
const list=a=>a.length<2?a[0]:`${a.slice(0,-1).join(', ')} and ${a.at(-1)}`
export default function Builder({S,setS}){
  const site=useSite(),{builder:o,services}=site,BASES=services.filter(s=>s.builder)
  const only=(all,on)=>all.filter(k=>on.includes(k))
  const svg=useRef(null),drawing=useRef(null),drag=useRef(null),file=useRef(null)
  const [photo,setPhoto]=useState(null),[ask,setAsk]=useState(false),[busy,setBusy]=useState(false),[note,setNote]=useState(''),[share,setShare]=useState(null)
  const [compare,setCompare]=useState(false),cutAt=useRef(270),sweep=useRef(0)
  useEffect(()=>{
    const d=drawing.current=createHand(svg.current,S)
    // the first coat goes on when the hand scrolls into view
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();if(!calm)d.repaint()}},{threshold:.35})
    io.observe(svg.current)
    return()=>{io.disconnect();d.stop()}
  },[])
  useEffect(()=>{drawing.current.update(S)},[S])
  useEffect(()=>{drawing.current.seat(photo)},[photo])
  // the salon changed its colours (seen in the admin preview)
  useEffect(()=>{drawing.current.repaint()},[o.colors])
  // before and after: the nails only show to the right of the line
  const slide=x=>{x=cutAt.current=Math.max(20,Math.min(520,x));const s=svg.current,bar=s.querySelector('#bar'),v=Math.round((x-20)/5);s.querySelector('#cut rect').setAttribute('x',x);bar.setAttribute('transform',`translate(${x} 0)`);bar.setAttribute('aria-valuenow',v);bar.setAttribute('aria-valuetext',`${100-v}% after`)}
  useEffect(()=>{
    const s=svg.current,set=s.querySelector('#set'),bar=s.querySelector('#bar')
    if(!compare){set.removeAttribute('clip-path');bar.removeAttribute('tabindex');return}
    set.setAttribute('clip-path','url(#cut)');bar.setAttribute('tabindex','0')
    if(calm)slide(270)
    else{ // slide across once so it is clear what the line does
      const t0=performance.now(),f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/1700)),e=k*k*(3-2*k);slide(k<.7?520-500*Math.sin(Math.min(1,k/.7)*Math.PI/2)**2:20+250*(1-(1-(k-.7)/.3)**3));if(e<1)sweep.current=requestAnimationFrame(f)};slide(520);sweep.current=requestAnimationFrame(f)
    }
    return()=>cancelAnimationFrame(sweep.current)
  },[compare])
  const one=S.nails[Math.max(0,S.target)],base=BASES.find(b=>b.name===S.base)||BASES[0],extra=extrasFor(site,S)
  const paint=(k,v)=>setS({...S,nails:S.nails.map((n,i)=>S.target<0||S.target===i?{...n,[k]:v}:n)})
  const same=k=>S.target>=0||S.nails.every(n=>n[k]===one[k])
  const pick=e=>{const g=e.target.closest('.nail');if(g){const i=+g.dataset.i;setS({...S,target:S.target===i?-1:i})}}
  const put=k=>v=>setS({...S,[k]:v})
  // on a photo, nails can be dragged, turned and resized
  const nudge=(f,only=S.target)=>setPhoto(p=>({...p,places:p.places.map((q,i)=>only<0||only===i?f(q):q)}))
  const back=()=>setPhoto(p=>({...p,places:p.start}))
  // the nail under a finger, or the closest one within easy reach of it
  const hit=(X,Y)=>{let best=null,far=30;svg.current.querySelectorAll('.nail').forEach((g,i)=>{const r=g.querySelector('.ring').getBoundingClientRect(),d=Math.hypot(Math.max(r.left-X,0,X-r.right),Math.max(r.top-Y,0,Y-r.bottom))+Math.hypot(X-(r.left+r.right)/2,Y-(r.top+r.bottom)/2)*.02;if(d<far){far=d;best=i}});return best}
  useEffect(()=>{
    // stop the page scrolling away with a nail; touches elsewhere on the photo still scroll
    if(!photo||compare)return
    const el=svg.current,f=e=>{if(e.touches.length===1&&hit(e.touches[0].clientX,e.touches[0].clientY)!==null)e.preventDefault()}
    el.addEventListener('touchstart',f,{passive:false});return()=>el.removeEventListener('touchstart',f)
  },[!!photo,compare])
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.current.getScreenCTM().inverse())
  const down=e=>{if(compare){cancelAnimationFrame(sweep.current);svg.current.setPointerCapture(e.pointerId);drag.current={cut:true};slide(point(e).x);return}const i=photo?hit(e.clientX,e.clientY):null;if(i===null)return;e.preventDefault();svg.current.setPointerCapture(e.pointerId);const p=point(e);drag.current={i,x:p.x,y:p.y,far:0}}
  const move=e=>{const d=drag.current;if(!d)return;const p=point(e);if(d.cut)return slide(p.x);const dx=p.x-d.x,dy=p.y-d.y;d.x=p.x;d.y=p.y;d.far+=Math.hypot(dx,dy);setNote('');nudge(q=>({...q,x:Math.max(30,Math.min(510,q.x+dx)),y:Math.max(24,Math.min(580,q.y+dy))}),d.i)}
  const up=()=>{const d=drag.current;drag.current=null;if(d&&!d.cut&&(d.far<5||S.target!==d.i))setS({...S,target:d.far<5&&S.target===d.i?-1:d.i})}
  const choose=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return
    setBusy(true)
    try{
      const p=await readPhoto(f,WIDTHS);setPhoto({src:p.src,places:p.places||PLACES,start:p.places||PLACES});setAsk(false);setS({...S,target:-1})
      setNote(p.places?'Not quite right? Drag a nail to move it.':p.failed==='load'?'We could not load the nail finder. Drag each nail onto your fingers.':'We could not find your hand. Drag each nail onto your fingers, or try a photo that shows your wrist.')
    }catch{setNote('That photo could not be opened. Try a JPG or PNG.');setAsk(false)}
    setBusy(false)
  }
  const openShare=async()=>{
    setShare({})
    try{const blob=await picture(svg.current,S,site),f=new File([blob],'my-tiny-nails.jpg',{type:'image/jpeg'});setShare({url:URL.createObjectURL(blob),file:f,can:!!navigator.canShare?.({files:[f]})})}
    catch{setShare({error:true})}
  }
  const closeShare=()=>{if(share?.url)URL.revokeObjectURL(share.url);setShare(null)}
  const Opts=(title,items,on,pickOne,{kind='',swatch}={})=><fieldset><legend>{title}</legend><div className={`opts ${kind}`}>
    {items.map(v=><button type="button" key={v} aria-pressed={v===on} onClick={()=>pickOne(v)} {...(swatch?{style:{'--c':swatch(v)},'aria-label':v,title:v}:{})}>
      {kind==='shape'&&<svg viewBox="-27 -68 54 128" aria-hidden="true"><path transform="scale(.85)" d={outline(1,{...SHAPES[v],e:v==='Round'?1.2:2})}/></svg>}{!swatch&&v}</button>)}
  </div></fieldset>
  return <div className="lab">
    <div className="stage">
      <div className="who"><span role="status">{S.target<0?'All nails':`${NAMES[S.target]} only`}</span>{S.target>=0&&<button onClick={()=>setS({...S,target:-1})}>Back to all</button>}</div>
      <div className="frame"><svg id="hand" className={photo?compare?'mine compare':'mine':''} ref={svg} viewBox="20 4 500 594" preserveAspectRatio={photo?'xMidYMid meet':'xMidYMax meet'} role="group" aria-label="Your nail set on a hand" onClick={photo?undefined:pick} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null}}
        onKeyDown={e=>{if(compare){const w={ArrowLeft:-25,ArrowDown:-25,ArrowRight:25,ArrowUp:25}[e.key];if(w){e.preventDefault();cancelAnimationFrame(sweep.current);slide(cutAt.current+w)}return}if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}}} dangerouslySetInnerHTML={hand}/>
      {compare&&<><b className="ab">Before</b><b className="ab af">After</b></>}
      <div className="tools">{compare?<button className="wide main" onClick={()=>setCompare(false)}>Done</button>:photo?<>
        <button aria-label="Smaller nails" onClick={()=>nudge(q=>({...q,k:q.k*.94}))}>−</button><button aria-label="Bigger nails" onClick={()=>nudge(q=>({...q,k:q.k*1.06}))}>+</button>
        <><button aria-label="Turn left" onClick={()=>nudge(q=>({...q,a:q.a-4}))}>↺</button><button aria-label="Turn right" onClick={()=>nudge(q=>({...q,a:q.a+4}))}>↻</button></>
        <button className="wide main" onClick={()=>{setNote('');setCompare(true)}}>Before and after</button><button className="wide" onClick={back}>Reset</button><button className="wide" onClick={()=>{setPhoto(null);setNote('')}}>Use model</button>{S.target>=0&&<button className="wide" onClick={()=>setS({...S,target:-1})}>Select all</button>}</>:<button className="wide main" onClick={()=>setAsk(true)}>Try it on my hand</button>}</div></div>
      {note&&<p className="tip" role="status">{note}</p>}
    </div>
    <div>
      {Opts('Shape',only(Object.keys(SHAPES),o.shapes),S.shape,put('shape'),{kind:'shape'})}
      {Opts('Length',only(Object.keys(LEN),o.lengths),S.len,put('len'))}
      {Opts('Colour',Object.keys(COLORS),same('color')&&one.color,v=>paint('color',v),{kind:'sw',swatch:v=>COLORS[v]})}
      {Opts('Design',only(Object.keys(DESIGNS),o.designs),same('design')&&one.design,v=>paint('design',v))}
      <div className="two">{Opts('Finish',only(FINISH,o.finishes),S.finish,put('finish'))}{!photo&&Opts('Skin tone',Object.keys(SKIN),S.skin,put('skin'),{kind:'sw',swatch:v=>SKIN[v]})}</div>
      {BASES.length>1&&Opts('Type of set',BASES.map(b=>b.name),base.name,put('base'))}
      <div className="sum"><h3>{words(S)}</h3>
        {base&&<div className="cost" aria-live="polite"><p className="tot"><span>{extra.unpriced.length?'From':'About'}</span> {naira(base.price+extra.total)}</p>
          <p>{base.name} {naira(base.price)}{extra.lines.map(l=>`, ${l.name} ${naira(l.amount)}`).join('')}. Takes about {duration(base.mins)}.{extra.unpriced.length>0&&` Extra cost for ${list(extra.unpriced)}.`}</p></div>}
        <div className="row acts"><button className="btn" onClick={()=>startBooking({service:base?.name,design:S})}>Book this set</button><button className="alt" onClick={openShare}><I n="share"/>Share it</button><button className="alt" onClick={()=>setS(random(S,o))}><I n="mix"/>Surprise me</button></div></div>
    </div>
    {ask&&<Pop title="Try it on your hand" onClose={()=>!busy&&setAsk(false)}>
      <p>Lay your hand flat, fingers a little apart and nails facing up. Get your whole hand and wrist in the photo.</p>
      <p>Your photo stays on your phone. We never upload it.</p>
      <button className="btn" disabled={busy} onClick={()=>file.current.click()}>{busy?'Finding your nails…':'Take or choose a photo'}</button><input ref={file} hidden type="file" accept="image/*" onChange={choose}/>
      <p className="muted">The first time uses about 8 MB of data.</p></Pop>}
    {share&&<Pop title="Share your set" onClose={closeShare}>
      {share.url?<img className="card" src={share.url} alt={`Your design: ${words(S)}`}/>:<p>{share.error?'The picture could not be made here. You can still copy the link.':'Making your picture…'}</p>}
      <div className="row acts">{share.can&&<button className="btn" onClick={()=>navigator.share({files:[share.file],text:`My next set from Tiny Nails. Make yours: ${linkFor(S)}`}).catch(()=>{})}>Share picture</button>}
        {share.url&&<a className={share.can?'alt':'btn'} href={share.url} download="my-tiny-nails.jpg">Save picture</a>}<Copy text={linkFor(S)}/></div></Pop>}
  </div>
}
function Copy({text}){
  const [t,setT]=useState('Copy link')
  return <button className="alt" onClick={()=>navigator.clipboard.writeText(text).then(()=>setT('Link copied'),()=>setT('Could not copy'))}><I n="copy"/>{t}</button>
}
function Pop({title,onClose,children}){
  const ref=useRef(null)
  useEffect(()=>{const d=ref.current;if(!d.open)d.showModal();return()=>d.close()},[])
  return <dialog className="pop" ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>e.target===ref.current&&onClose()}><div><header><h3>{title}</h3><button className="round" aria-label="Close" onClick={onClose}><I n="close"/></button></header>{children}</div></dialog>
}
