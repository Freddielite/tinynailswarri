import {StrictMode,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import Home from './Home.jsx'
import Booking from './Booking.jsx'
import Admin from './Admin.jsx'
import './styles.css'
function App(){
  const [hash,setHash]=useState(location.hash)
  useEffect(()=>{const f=()=>setHash(location.hash);addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  const booking=hash==='#book'
  useEffect(()=>{const el=!booking&&hash&&document.getElementById(hash.slice(1));el?el.scrollIntoView():scrollTo(0,0)},[hash])
  if(hash==='#admin')return <Admin/>
  return booking?<Booking/>:<Home/>
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)
