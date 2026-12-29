import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {db} from '../db.js'
import {safePhoto} from '../site.js'
export const Desk=createContext(null)
export const useDesk=()=>useContext(Desk)
export const setIn=(o,[k,...rest],v)=>{const c=Array.isArray(o)?[...o]:{...o};c[k]=rest.length?setIn(c[k]??{},rest,v):v;return c}
const P={today:'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 14l3 3 5-5',calendar:'M4 5h16v15H4zM4 10h16M9 10v10M15 10v10M8 3v4M16 3v4',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',people:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7M18 15c3 .7 4 3 4 6',site:'M3 5h18v14H3zM3 9h18M9 9v10',tag:'M3 12V4h8l10 10-8 8zM7.5 8h.01',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2 19 19M19 5l-2.8 2.8M7.8 16.2 5 19',plus:'M12 5v14M5 12h14',left:'M15 5l-7 7 7 7',right:'m9 5 7 7-7 7',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',bin:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',x:'M6 6l12 12M18 6 6 18',out:'M14 4h6v16h-6M4 12h11M11 8l4 4-4 4',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'}
export const Icon=({n})=><svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]}/></svg>
export function Modal({title,onClose,children,side}){
  const ref=useRef(null)
  useEffect(()=>{const d=ref.current;if(!d.open)d.showModal();return()=>d.close()},[])
  return <dialog className={side?'modal side':'modal'} ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}} onMouseDown={e=>e.target===ref.current&&onClose()}>
    <div className="inner"><header><h2>{title}</h2><button type="button" className="ico" aria-label="Close" onClick={onClose}><Icon n="x"/></button></header>{children}</div></dialog>
}
// a destructive button that asks once more before it acts
export function Sure({children,ask='Tap again',onYes,...p}){
  const [on,setOn]=useState(false)
  useEffect(()=>{if(!on)return;const t=setTimeout(()=>setOn(false),4000);return()=>clearTimeout(t)},[on])
  return <button type="button" {...p} data-sure={on||undefined} onClick={()=>{if(on){setOn(false);onYes()}else setOn(true)}}>{on?ask:children}</button>
}
export const Field=({label,hint,children})=><label className="f"><span>{label}</span>{children}{hint&&<small>{hint}</small>}</label>
export const Text=({label,hint,value,onChange,area,...p})=><Field label={label} hint={hint}>{area?<textarea rows={area===true?3:area} value={value??''} onChange={e=>onChange(e.target.value)} {...p}/>:<input value={value??''} onChange={e=>onChange(e.target.value)} {...p}/>}</Field>
export const Num=({label,hint,value,onChange,...p})=>{
  // typing can pass through an empty box without the value snapping to 0
  const [raw,setRaw]=useState(null)
  return <Field label={label} hint={hint}><input inputMode="numeric" value={raw??value??''} onChange={e=>{const t=e.target.value.replace(/\D/g,'');setRaw(t);onChange(t===''?null:+t)}} onBlur={()=>setRaw(null)} {...p}/></Field>
}
export const Pick=({label,hint,value,onChange,options})=><Field label={label} hint={hint}><select value={value??''} onChange={e=>onChange(e.target.value)}>{options.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return <option key={v} value={v}>{t}</option>})}</select></Field>
export const Toggle=({label,checked,onChange})=><label className="tog"><input type="checkbox" checked={!!checked} onChange={e=>onChange(e.target.checked)}/><i/><span>{label}</span></label>
export const Chips=({label,all,value,onChange})=><fieldset className="chips"><legend>{label}</legend>{all.map(a=>{const on=value.includes(a);return <button type="button" key={a} aria-pressed={on} onClick={()=>(!on||value.length>1)&&onChange(all.filter(x=>x===a?!on:value.includes(x)))}>{a}</button>})}</fieldset>
// shrink big phone photos before they go up, so the site stays fast
async function shrink(file,png){
  const bmp=await createImageBitmap(file,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas')
  c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height)
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('That photo could not be read')),png?'image/png':'image/jpeg',.86))
}
export function Photo({label,hint,value,onChange,png}){
  const {say}=useDesk(),[busy,setBusy]=useState(false)
  const up=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return
    setBusy(true)
    try{
      const blob=await shrink(file,png),path=`${crypto.randomUUID()}.${png?'png':'jpg'}`
      const {error}=await db.storage.from('site').upload(path,blob,{contentType:blob.type,cacheControl:'31536000'})
      if(error)throw error
      onChange(db.storage.from('site').getPublicUrl(path).data.publicUrl)
    }catch(err){say(err.name==='InvalidStateError'||err.name==='EncodingError'?'That photo type is not supported. Try a JPG or PNG.':err.message,true)}
    setBusy(false)
  }
  return <div className="f"><span>{label}</span><label className={png?'photo dark':'photo'}>{safePhoto(value)?<img src={value} alt=""/>:<em>No photo yet</em>}<b>{busy?'Uploading…':value?'Change photo':'Add photo'}</b><input type="file" accept="image/*" disabled={busy} onChange={up}/></label>{hint&&<small>{hint}</small>}</div>
}
// add, remove and reorder anything that is a list
export function List({items,onChange,make,add,title,children,open:start=null}){
  const [open,setOpen]=useState(start)
  const move=(i,d)=>{const a=[...items];[a[i],a[i+d]]=[a[i+d],a[i]];onChange(a);if(open===i)setOpen(i+d);else if(open===i+d)setOpen(i)}
  return <div className="list">{items.map((it,i)=><div className="li" key={it.id??i}><div className="lh2">
      <button type="button" className="lt" aria-expanded={open===i} onClick={()=>setOpen(open===i?null:i)}>{title(it,i)}</button>
      <button type="button" className="ico" aria-label="Move up" disabled={!i} onClick={()=>move(i,-1)}><Icon n="up"/></button><button type="button" className="ico" aria-label="Move down" disabled={i===items.length-1} onClick={()=>move(i,1)}><Icon n="down"/></button></div>
      {open===i&&<div className="lb">{children(it,v=>onChange(items.map((x,j)=>j===i?{...x,...v}:x)))}<Sure className="lnk red" ask="Tap again to remove" onYes={()=>{onChange(items.filter((_,j)=>j!==i));setOpen(null)}}>Remove</Sure></div>}
    </div>)}<button type="button" className="b ghost" onClick={()=>{onChange([...items,make()]);setOpen(items.length)}}><Icon n="plus"/>{add}</button></div>
}
