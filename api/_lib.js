// Shared by the server functions. Files starting with _ are not public pages.
import {createClient} from '@supabase/supabase-js'
const env=k=>(process.env[k]||'').trim()
export const ready={
  get db(){return!!(env('VITE_SUPABASE_URL')&&env('SUPABASE_SECRET_KEY'))},
  get email(){return!!env('RESEND_API_KEY')&&this.db},
  get pay(){return/^sk_(test|live)_/.test(env('PAYSTACK_SECRET_KEY'))&&this.db}
}
let client
export const db=()=>client||=createClient(env('VITE_SUPABASE_URL'),env('SUPABASE_SECRET_KEY'),{auth:{persistSession:false,autoRefreshToken:false}})
export const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store'}})
export const readJson=async r=>{try{const t=await r.text();return t.length<5000?JSON.parse(t):{}}catch{return{}}}
export const isId=v=>/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v||'')
export const naira=n=>'₦'+Number(n||0).toLocaleString('en-NG')
export const testMode=()=>env('PAYSTACK_SECRET_KEY').startsWith('sk_test_')
export async function paystack(path,body){
  const r=await fetch('https://api.paystack.co'+path,{method:body?'POST':'GET',headers:{authorization:`Bearer ${env('PAYSTACK_SECRET_KEY')}`,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  const d=await r.json().catch(()=>({}))
  if(!r.ok||!d.status)throw new Error(d.message||`Paystack answered ${r.status}`)
  return d.data
}
export async function email(to,subject,html,text){
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:`Bearer ${env('RESEND_API_KEY')}`,'content-type':'application/json'},body:JSON.stringify({from:env('ALERT_FROM')||'Tiny Nails <onboarding@resend.dev>',to,subject,html,text})})
  if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.message||`The email service answered ${r.status}`)}
}
// the address set on the admin page, or whoever can sign in there
export async function alertTo(){
  const {data}=await db().from('private_settings').select('alert_email').eq('id',1).maybeSingle()
  if(data?.alert_email)return[data.alert_email]
  const {data:admins}=await db().from('admins').select('user_id')
  const users=await Promise.all((admins||[]).map(a=>db().auth.admin.getUserById(a.user_id)))
  return users.map(u=>u.data?.user?.email).filter(Boolean)
}
export async function isAdmin(request){
  const token=(request.headers.get('authorization')||'').replace(/^Bearer /,'')
  if(!token)return false
  const {data}=await db().auth.getUser(token)
  if(!data?.user)return false
  // with an authenticator app added, the session must have passed the second step (getUser has checked the token)
  const {aal}=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString())
  if(aal!=='aal2'&&data.user.factors?.some(f=>f.status==='verified'))return false
  const {data:row}=await db().from('admins').select('user_id').eq('user_id',data.user.id).maybeSingle()
  return!!row
}
// true when this visitor has used `name` too often; a fault here never blocks a real client
export async function tooMany(request,name,max,secs){
  const ip=request.headers.get('x-real-ip')||(request.headers.get('x-forwarded-for')||'').split(',')[0].trim()
  if(!ip)return false
  const {data,error}=await db().rpc('allow_hit',{p_key:`${name}:${ip}`,p_max:max,p_secs:secs})
  if(error)console.error('rate limit',error.message)
  return data===false
}
export const slow=()=>json({error:'Too many tries. Please wait a few minutes.'},429)
// ask Paystack itself what happened; never trust what the browser or a message says
export async function settle(ref){
  const {data:pay}=await db().from('payments').select('ref,amount').eq('ref',ref).maybeSingle()
  if(!pay)return'unknown'
  const t=await paystack('/transaction/verify/'+encodeURIComponent(ref))
  if(t.status!=='success')return['failed','abandoned','reversed'].includes(t.status)?'failed':'waiting'
  if(t.currency!=='NGN'||t.reference!==ref)return'unknown'
  const {data,error}=await db().rpc('mark_paid',{p_ref:ref,p_amount:Math.floor(t.amount/100)})
  if(error)throw new Error(error.message)
  return data
}
