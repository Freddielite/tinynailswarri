import {StrictMode,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import Home from './Home.jsx'
import Booking from './Booking.jsx'
import Admin from './Admin.jsx'
import './styles.css'
// opening logo: once per visit, never on booking or with reduced motion
const seen=()=>{try{return sessionStorage.getItem('intro')}catch{return null}}
const intro=!['#book','#admin'].includes(location.hash)&&!seen()&&!matchMedia('(prefers-reduced-motion: reduce)').matches
if(intro)document.documentElement.style.setProperty('--start','1.4s')
function Splash(){
  const [show,setShow]=useState(intro)
  useEffect(()=>{if(!show)return;const t=setTimeout(()=>{setShow(false);document.documentElement.style.removeProperty('--start');try{sessionStorage.setItem('intro','1')}catch{}},1900);return()=>clearTimeout(t)},[])
  return show&&<div className="splash" aria-hidden="true"><img src="/img/logo.jpg" alt=""/></div>
}
function App(){
  const [hash,setHash]=useState(location.hash)
  useEffect(()=>{const f=()=>setHash(location.hash);addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  const booking=hash==='#book'
  useEffect(()=>{const el=!booking&&hash&&document.getElementById(hash.slice(1));el?el.scrollIntoView():scrollTo(0,0)},[hash])
  if(hash==='#admin')return <Admin/>
  return booking?<Booking/>:<Home/>
}
createRoot(document.getElementById('root')).render(<StrictMode><App/><Splash/></StrictMode>)
