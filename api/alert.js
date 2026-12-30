import {alertTo,db,email,isAdmin,isId,json,naira,readJson,ready,slow,tooMany} from './_lib.js'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
const at=m=>`${Math.floor(m/60)%12||12}${m%60?':'+String(m%60).padStart(2,'0'):''}${m<720?'am':'pm'}`
const TITLE={booking:b=>`New booking: ${b.name}, ${when(b)}`,proof:b=>`${b.name} sent a payment screenshot`,paid:b=>b.status==='confirmed'?`${b.name} paid ${naira(b.paid)}, booking confirmed`:`${b.name} paid, but the slot needs you`}
const when=b=>`${new Date(b.day+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})} at ${at(b.start)}`
const NEXT={booking:'Their slot is held until they pay the deposit.',proof:'Check the screenshot, then confirm the booking.',paid:b=>b.status==='confirmed'?'Nothing to do. The deposit was checked with Paystack.':'Someone else has that time now. Offer another time or refund the deposit.'}
function message(b,kind,site){
  const next=typeof NEXT[kind]==='function'?NEXT[kind](b):NEXT[kind],rows=[['Client',b.name],['Phone',b.phone],['Service',b.service],['When',when(b)],['Price',naira(b.price)],['Deposit',b.paid?`${naira(b.paid)} paid online`:naira(b.deposit)],b.idea&&['Design',b.idea],b.pictures?.length&&['Pictures',`${b.pictures.length} added. Open the booking to see them.`]].filter(Boolean),url=site+'/#admin'
  return{subject:TITLE[kind](b).replace(/[\r\n]+/g,' '),text:`${rows.map(r=>r.join(': ')).join('\n')}\n\n${next}\n${url}`,
    html:`<div style="background:#fef5f2;padding:28px 16px;font:16px/1.5 Arial,sans-serif;color:#18332a"><div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:#b92b17;color:#fff;padding:22px 26px;font-size:22px">${esc(TITLE[kind](b))}</div><div style="padding:18px 26px 26px"><table style="width:100%;border-collapse:collapse">${rows.map(([k,v])=>`<tr><td style="padding:8px 14px 8px 0;color:#5b6f67;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0"><b>${esc(v)}</b></td></tr>`).join('')}</table><p>${next}</p><a href="${esc(url)}" style="display:inline-block;background:#b92b17;color:#fff;text-decoration:none;font-weight:bold;padding:13px 24px;border-radius:99px">Open bookings</a></div></div></div>`}
}
// The database calls this after a booking changes. It only takes an id, looks the
// booking up itself, and each alert is sent once, so calling it by hand does nothing.
export async function POST(request){
  const b=await readJson(request)
  if(!ready.email)return json({error:'Email is not connected yet'},503)
  try{
    if(b.test){
      if(!await isAdmin(request))return json({error:'Sign in first'},401)
      if(await tooMany(request,'test-alert',5,3600))return slow()
      const to=await alertTo()
      await email(to,'Your Tiny Nails alerts are working','<p>You will get an email like this for each new booking, payment screenshot and online deposit.</p>','You will get an email like this for each new booking, payment screenshot and online deposit.')
      return json({to})
    }
    if(!isId(b.id)||!Object.hasOwn(TITLE,b.kind))return json({error:'Not found'},404)
    const {data:row}=await db().from('bookings').select('*').eq('id',b.id).eq('source','online').maybeSingle()
    if(!row||(b.kind==='proof'&&!row.proof)||(b.kind==='paid'&&!row.paid))return json({error:'Not found'},404)
    const claim=await db().from('alerts').insert({booking:row.id,kind:b.kind})
    if(claim.error)return json({sent:false})
    const {data:cfg}=await db().from('private_settings').select('site_url').eq('id',1).maybeSingle()
    const done=v=>db().from('alerts').update(v).eq('booking',row.id).eq('kind',b.kind)
    try{const m=message(row,b.kind,cfg?.site_url||''),to=await alertTo();if(!to.length)throw new Error('No alert address is set');await email(to,m.subject,m.html,m.text);await done({sent_at:new Date().toISOString()})}
    catch(e){await done({error:String(e.message).slice(0,300)});throw e}
    return json({sent:true})
  }catch(e){console.error('alert',e.message);return json({error:b.test?e.message:'The alert could not be sent'},502)}
}
