import {useEffect,useRef} from 'react'
import {SHAPES,LEN,COLORS,DESIGNS,FINISH,SKIN,NAMES,HAND,calm,createHand,outline,words,isExtra} from './nails.js'
import {SERVICES,naira,duration} from './data.js'
import {startBooking} from './visit.js'
const BASES=SERVICES.flatMap(g=>g[1]).filter(s=>['Acrylic nails','Gel X nails','BIAB nails'].includes(s.name))
const any=a=>a[Math.floor(Math.random()*a.length)]
const hand={__html:HAND}
const random=S=>{
  const look=()=>({color:any(Object.keys(COLORS)),design:any(Object.keys(DESIGNS))}),main=look(),accent=look(),k=1+Math.floor(Math.random()*4)
  return{...S,shape:any(Object.keys(SHAPES)),len:any(Object.keys(LEN)),finish:any(FINISH),target:-1,nails:NAMES.map((_,i)=>i===k?accent:main)}
}
export default function Builder({S,setS}){
  const svg=useRef(null),drawing=useRef(null)
  useEffect(()=>{
    const d=drawing.current=createHand(svg.current,S)
    // the first coat goes on when the hand scrolls into view
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();if(!calm)d.repaint()}},{threshold:.35})
    io.observe(svg.current)
    return()=>{io.disconnect();d.stop()}
  },[])
  useEffect(()=>{drawing.current.update(S)},[S])
  const one=S.nails[Math.max(0,S.target)],base=BASES.find(b=>b.name===S.base)
  const paint=(k,v)=>setS({...S,nails:S.nails.map((n,i)=>S.target<0||S.target===i?{...n,[k]:v}:n)})
  const same=k=>S.target>=0||S.nails.every(n=>n[k]===one[k])
  const pick=e=>{const g=e.target.closest('.nail');if(g){const i=+g.dataset.i;setS({...S,target:S.target===i?-1:i})}}
  const Opts=(title,list,on,choose,{kind='',swatch}={})=><fieldset><legend>{title}</legend><div className={`opts ${kind}`}>
    {list.map(v=><button type="button" key={v} aria-pressed={v===on} onClick={()=>choose(v)} {...(swatch?{style:{'--c':swatch(v)},'aria-label':v,title:v}:{})}>
      {kind==='shape'&&<svg viewBox="-27 -68 54 128" aria-hidden="true"><path transform="scale(.85)" d={outline(1,{...SHAPES[v],e:v==='Round'?1.2:2})}/></svg>}{!swatch&&v}</button>)}
  </div></fieldset>
  const put=k=>v=>setS({...S,[k]:v})
  return <div className="lab">
    <div className="stage">
      <div className="who"><span role="status">{S.target<0?'All nails':`${NAMES[S.target]} only`}</span>{S.target>=0&&<button onClick={()=>setS({...S,target:-1})}>Back to all</button>}</div>
      <svg id="hand" ref={svg} viewBox="-60 20 690 760" role="group" aria-label="Your nail set on a hand" onClick={pick} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}}} dangerouslySetInnerHTML={hand}/>
    </div>
    <div>
      {Opts('Shape',Object.keys(SHAPES),S.shape,put('shape'),{kind:'shape'})}
      {Opts('Length',Object.keys(LEN),S.len,put('len'))}
      {Opts('Colour',Object.keys(COLORS),same('color')&&one.color,v=>paint('color',v),{kind:'sw',swatch:v=>COLORS[v]})}
      {Opts('Design',Object.keys(DESIGNS),same('design')&&one.design,v=>paint('design',v))}
      <div className="two">{Opts('Finish',FINISH,S.finish,put('finish'))}{Opts('Skin tone',Object.keys(SKIN),S.skin,put('skin'),{kind:'sw',swatch:v=>SKIN[v][0]})}</div>
      {Opts('Type of set',BASES.map(b=>b.name),S.base,put('base'))}
      <div className="sum"><h3>{words(S)}</h3><p>{base.name} start at {naira(base.price)} and take about {duration(base.mins)}.{isExtra(S)&&' Your length or art work will cost extra.'}</p>
        <div className="row"><button className="btn" onClick={()=>startBooking({service:S.base,design:S})}>Book this set</button><button className="txt" onClick={()=>setS(random(S))}>Surprise me</button></div></div>
    </div>
  </div>
}
