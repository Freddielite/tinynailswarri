import {useEffect,useState} from 'react'
import {db,iso} from './db.js'
import {naira} from './data.js'
const at=m=>`${Math.floor(m/60)%12||12}${m%60?':'+String(m%60).padStart(2,'0'):''}${m<720?'am':'pm'}`
export default function Admin(){
  const [user,setUser]=useState(null),[rows,setRows]=useState([]),[msg,setMsg]=useState('')
  const load=async()=>{const {data,error}=await db.from('bookings').select('*').gte('day',iso(new Date())).neq('status','cancelled').order('day').order('start');setRows(data||[]);if(error)setMsg(error.message)}
  useEffect(()=>{if(!db)return;const {data}=db.auth.onAuthStateChange((_,s)=>setUser(s?.user||null));return()=>data.subscription.unsubscribe()},[])
  useEffect(()=>{if(user)load()},[user])
  const run=async q=>{const {error}=await q;setMsg(error?error.message:'');load()}
  if(!db)return <main className="admin">Add the Supabase keys to use this page.</main>
  if(!user)return <form className="admin" onSubmit={async e=>{e.preventDefault();const f=e.target;const {error}=await db.auth.signInWithPassword({email:f.email.value,password:f.password.value});setMsg(error?.message||'')}}>
    <h3>Sign in</h3><label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required/></label><button className="btn">Sign in</button><p>{msg}</p></form>
  const view=async path=>{const w=window.open('');const {data,error}=await db.storage.from('proofs').createSignedUrl(path,300);if(error){w.close();setMsg(error.message)}else w.location=data.signedUrl}
  return <main className="admin">
    <div className="row"><h3>Bookings</h3><button className="link" onClick={load}>Refresh</button><button className="link" onClick={()=>db.auth.signOut()}>Sign out</button></div>
    <form className="row" onSubmit={e=>{e.preventDefault();run(db.from('bookings').insert({day:e.target.day.value,start:0,mins:1440,service:'Day off',status:'blocked'}))}}>
      <input name="day" type="date" min={iso(new Date())} required/><button className="btn green">Block this day</button></form>
    <p role="alert">{msg}</p>
    {rows.length===0&&<p>No upcoming bookings.</p>}
    {rows.map(r=><article key={r.id}>
      <b>{r.day}{r.status!=='blocked'&&`, ${at(r.start)}`}: {r.service}</b>
      {r.status!=='blocked'&&<><p>{r.name}, <a href={`tel:${r.phone}`}>{r.phone}</a>, {naira(r.price)}, {r.status}</p>{r.idea&&<p>{r.idea}</p>}
      {/^w[1-7]$/.test(r.look)&&<img src={`/img/${r.look}.jpg`} alt="Chosen look"/>}</>}
      <div className="row">{r.proof&&<button className="link" onClick={()=>view(r.proof)}>See payment</button>}
        {r.status==='pending'&&<button className="link" onClick={()=>run(db.from('bookings').update({status:'confirmed'}).eq('id',r.id))}>Confirm</button>}
        <button className="link" onClick={()=>confirmId(r)}>{r.armed?'Tap again to cancel':'Cancel'}</button></div>
    </article>)}
  </main>
  function confirmId(r){ if(r.armed){run(db.from('bookings').update({status:'cancelled'}).eq('id',r.id))} else setRows(rows.map(x=>({...x,armed:x.id===r.id}))) }
}
