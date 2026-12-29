import {useEffect,useRef} from 'react'
import {SHAPES,LEN,COLORS,DESIGNS,FINISH,SKIN,NAMES,HAND,calm,createHand,outline,words,isExtra} from './nails.js'
import {naira,duration} from './data.js'
import {useSite} from './site.js'
import {startBooking} from './visit.js'
const any=a=>a[Math.floor(Math.random()*a.length)]
const hand={__html:HAND}
const random=(S,o)=>{
  const look=()=>({color:any(Object.keys(COLORS)),design:any(o.designs)}),main=look(),accent=look(),k=1+Math.floor(Math.random()*4)
  return{...S,shape:any(o.shapes),len:any(o.lengths),finish:any(o.finishes),target:-1,nails:NAMES.map((_,i)=>i===k?accent:main)}
}
export default function Builder({S,setS}){
  const {builder:o,services}=useSite(),BASES=services.filter(s=>s.builder)
  const only=(all,on)=>all.filter(k=>on.includes(k))
  const svg=useRef(null),drawing=useRef(null)
  useEffect(()=>{
    const d=drawing.current=createHand(svg.current,S)
    // the first coat goes on when the hand scrolls into view
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();if(!calm)d.repaint()}},{threshold:.35})
    io.observe(svg.current)
    return()=>{io.disconnect();d.stop()}
  },[])
  useEffect(()=>{drawing.current.update(S)},[S])
  // the salon changed its colours (seen in the admin preview)
  useEffect(()=>{drawing.current.repaint()},[o.colors])
  const one=S.nails[Math.max(0,S.target)],base=BASES.find(b=>b.name===S.base)||BASES[0]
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
      <svg id="hand" ref={svg} viewBox="20 4 500 594" preserveAspectRatio="xMidYMax meet" role="group" aria-label="Your nail set on a hand" onClick={pick} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}}} dangerouslySetInnerHTML={hand}/>
    </div>
    <div>
      {Opts('Shape',only(Object.keys(SHAPES),o.shapes),S.shape,put('shape'),{kind:'shape'})}
      {Opts('Length',only(Object.keys(LEN),o.lengths),S.len,put('len'))}
      {Opts('Colour',Object.keys(COLORS),same('color')&&one.color,v=>paint('color',v),{kind:'sw',swatch:v=>COLORS[v]})}
      {Opts('Design',only(Object.keys(DESIGNS),o.designs),same('design')&&one.design,v=>paint('design',v))}
      <div className="two">{Opts('Finish',only(FINISH,o.finishes),S.finish,put('finish'))}{Opts('Skin tone',Object.keys(SKIN),S.skin,put('skin'),{kind:'sw',swatch:v=>SKIN[v]})}</div>
      {BASES.length>1&&Opts('Type of set',BASES.map(b=>b.name),base.name,put('base'))}
      <div className="sum"><h3>{words(S)}</h3><p>{base&&<>{base.name} start at {naira(base.price)} and take about {duration(base.mins)}.</>}{isExtra(S)&&' Your length or art work will cost extra.'}</p>
        <div className="row"><button className="btn" onClick={()=>startBooking({service:base?.name,design:S})}>Book this set</button><button className="txt" onClick={()=>setS(random(S,o))}>Surprise me</button></div></div>
    </div>
  </div>
}
