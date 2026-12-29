import {useRef,useState,useSyncExternalStore} from 'react'
import {db} from './db.js'
const D={phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z',back:'m14 6-6 6 6 6',close:'M6 6l12 12M18 6 6 18',copy:'M9 9h11v11H9zM5 15H4V4h11v1',share:'M12 15V4M8 7.5 12 4l4 3.5M5 12v8h14v-8',mix:'M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 4l3 3-3 3M18 14l3 3-3 3',camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',plus:'M12 5v14M5 12h14',again:'M4 12a8 8 0 1 1 2.5 5.8M4 19v-5h5',mail:'M3 6h18v12H3zM3.5 6.5 12 13l8.5-6.5',chat:'M4 5h16v12H9l-5 4z'}
export const I=({n})=><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={D[n]}/></svg>
// shrink phone photos before they go up, so they are quick to send and quick to open
export async function shrink(file,{png=false,size=1600}={}){
  const b=await createImageBitmap(file,{imageOrientation:'from-image'}),k=Math.min(1,size/Math.max(b.width,b.height)),c=document.createElement('canvas')
  c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height)
  return new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(new Error('That photo could not be read')),png?'image/png':'image/jpeg',.86))
}
// Pictures a client adds, kept while they move between the homepage and booking.
export const MAX=3
let pics=[];const subs=new Set(),set=v=>{pics=v;subs.forEach(f=>f())}
export const usePics=()=>useSyncExternalStore(f=>{subs.add(f);return()=>subs.delete(f)},()=>pics)
export const clearPics=()=>{pics.forEach(p=>URL.revokeObjectURL(p.url));set([])}
async function send(id,blob){
  const mark=v=>set(pics.map(p=>p.id===id?{...p,...v}:p));mark({state:'busy'})
  if(!db)return mark({state:'local'})
  const path=`${id}.jpg`,{error}=await db.storage.from('ideas').upload(path,blob,{contentType:'image/jpeg'}).catch(error=>({error}))
  mark(error?{state:'failed'}:{state:'done',path})
}
export function Ideas({disabled}){
  const list=usePics(),file=useRef(null),[note,setNote]=useState('')
  const add=async e=>{
    const files=[...e.target.files];e.target.value='';setNote(files.length>MAX-pics.length?`You can add up to ${MAX} pictures.`:'')
    for(const f of files.slice(0,MAX-pics.length)){
      try{const blob=await shrink(f,{size:1400}),id=crypto.randomUUID();set([...pics,{id,blob,url:URL.createObjectURL(blob),state:'busy'}]);send(id,blob)}
      catch{setNote('One picture could not be opened. Try a JPG or PNG, or a screenshot of it.')}
    }
  }
  const drop=p=>{URL.revokeObjectURL(p.url);set(pics.filter(x=>x.id!==p.id))}
  return <div className="ideas"><div className="pics">{list.map((p,i)=><figure key={p.id} data-state={p.state}><img src={p.url} alt={`Your picture ${i+1}`}/>
      {p.state==='busy'&&<span>Sending…</span>}{p.state==='failed'&&<button type="button" className="retry" onClick={()=>send(p.id,p.blob)}>Try again</button>}
      <button type="button" className="x" aria-label={`Remove picture ${i+1}`} onClick={()=>drop(p)}><I n="close"/></button></figure>)}
    {list.length<MAX&&<button type="button" className="addpic" disabled={disabled} onClick={()=>file.current.click()}><I n="camera"/>{list.length?'Add another':'Add pictures'}</button>}</div>
    <input ref={file} hidden type="file" accept="image/*" multiple onChange={add}/>{note&&<p role="alert">{note}</p>}</div>
}
