import {db,isId,json,paystack,readJson,ready,slow,tooMany} from './_lib.js'
// starts a deposit payment; the amount comes from the booking, never from the browser
export async function POST(request){
  const {id}=await readJson(request)
  if(!ready.pay)return json({error:'Online payment is not available. Please pay by transfer.'},503)
  if(!isId(id))return json({error:'Booking not found'},404)
  try{
    if(await tooMany(request,'pay',15,600))return slow()
    await db().rpc('expire_holds')
    const [{data:b},{data:site}]=await Promise.all([db().from('bookings').select('id,status,deposit,paid,name,phone,service,proof').eq('id',id).maybeSingle(),db().from('site').select('content').eq('id',1).maybeSingle()])
    if(!b||!site?.content?.booking?.online)return json({error:'Online payment is not available. Please pay by transfer.'},404)
    if(b.paid)return json({error:'This deposit is already paid.'},409)
    if(b.status!=='pending')return json({error:'This hold has expired. Please pick your time again.'},409)
    if(b.deposit<100)return json({error:'Please pay by transfer.'},409)
    const ref=`tn-${crypto.randomUUID()}`
    const saved=await db().from('payments').insert({ref,booking:b.id,amount:b.deposit});if(saved.error)throw new Error(saved.error.message)
    // Paystack needs an email; clients are not asked for one, so the receipt goes to the salon
    const t=await paystack('/transaction/initialize',{email:site.content.find?.email||'tinyysocials@gmail.com',amount:b.deposit*100,currency:'NGN',reference:ref,callback_url:`${new URL(request.url).origin}/?paid=1#book`,metadata:{custom_fields:[{display_name:'Client',variable_name:'client',value:b.name},{display_name:'Phone',variable_name:'phone',value:b.phone},{display_name:'Service',variable_name:'service',value:b.service}]}})
    await db().from('bookings').update({pay_started:new Date().toISOString()}).eq('id',b.id)
    return json({url:t.authorization_url})
  }catch(e){console.error('pay',e.message);return json({error:'Payment could not start. Try again, or pay by transfer.'},502)}
}
