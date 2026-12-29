import {StrictMode,Suspense,lazy,useEffect,useLayoutEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {db} from './db.js'
import {Site,applyLook,setPolish,fallback,fetchSite,merge} from './site.js'
import Home from './Home.jsx'
import Booking from './Booking.jsx'
import './styles.css'
const Admin=lazy(()=>import('./admin/Admin.jsx'))
// the admin page shows this site in a frame and sends unsaved edits to it
const preview=window.parent!==window&&new URLSearchParams(location.search).has('preview')
const cache={get(){try{const c=JSON.parse(localStorage.getItem('site'));return c&&{...merge(c),services:c.services}}catch{return null}},set(s){try{localStorage.setItem('site',JSON.stringify(s))}catch{}}}
function App(){
  const [hash,setHash]=useState(location.hash),[site,setSite]=useState(()=>preview?null:db?cache.get():fallback())
  useEffect(()=>{const f=()=>setHash(location.hash);addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  useEffect(()=>{
    if(preview){
      const f=e=>{if(e.origin!==location.origin||e.source!==window.parent)return;if(e.data?.site)setSite(e.data.site);if(e.data?.go)requestAnimationFrame(()=>requestAnimationFrame(()=>{const el=document.getElementById(e.data.go);el&&scrollTo(0,el.getBoundingClientRect().top+scrollY)}))}
      addEventListener('message',f);window.parent.postMessage('preview-ready',location.origin);return()=>removeEventListener('message',f)
    }
    if(!db)return
    // a slow or broken connection still gets a working page
    const late=setTimeout(()=>setSite(s=>s||fallback()),2500)
    fetchSite().then(s=>{cache.set(s);setSite(s)},()=>setSite(s=>s||fallback())).finally(()=>clearTimeout(late))
    return()=>clearTimeout(late)
  },[])
  const admin=hash==='#admin'&&!preview,booking=hash==='#book',ready=!!site
  // the nail drawings read these colours while rendering, so they go in first
  if(site)setPolish(site)
  useLayoutEffect(()=>{if(site)applyLook(site)},[site])
  useEffect(()=>{if(!ready||admin)return;const el=!booking&&hash&&document.getElementById(hash.slice(1));el?el.scrollIntoView():scrollTo(0,0)},[hash,ready])
  if(admin)return <Suspense fallback={null}><Admin/></Suspense>
  return site&&<Site.Provider value={site}>{booking?<Booking preview={preview}/>:<Home/>}</Site.Provider>
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)
