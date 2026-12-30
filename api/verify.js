import {db,json,readJson,ready,settle,tooMany} from './_lib.js'
// the client is back from Paystack: check the payment and confirm the booking
export async function POST(request){
  const {ref}=await readJson(request)
  if(!ready.pay||!/^tn-[0-9a-f-]{36}$/.test(ref||''))return json({state:'unknown'},404)
  try{
    // the page asks again by itself, so just tell it to wait
    if(await tooMany(request,'verify',60,600))return json({state:'waiting'},429)
    const state=await settle(ref);if(state==='unknown')return json({state},404)
    const {data}=await db().from('payments').select('amount,bookings(service,day,start,mins,price)').eq('ref',ref).maybeSingle()
    return json({state,amount:data?.amount,booking:data?.bookings})
  }catch(e){console.error('verify',e.message);return json({state:'waiting'})}
}
