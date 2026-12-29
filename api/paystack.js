import {createHmac,timingSafeEqual} from 'node:crypto'
import {json,ready,settle} from './_lib.js'
// Paystack calls this itself, so a deposit counts even if the client never comes back to the site
export async function POST(request){
  if(!ready.pay)return json({},503)
  const raw=await request.text(),sent=Buffer.from(request.headers.get('x-paystack-signature')||''),good=Buffer.from(createHmac('sha512',process.env.PAYSTACK_SECRET_KEY.trim()).update(raw).digest('hex'))
  if(sent.length!==good.length||!timingSafeEqual(sent,good))return json({},401)
  try{const e=JSON.parse(raw);if(e.event==='charge.success'&&String(e.data?.reference).startsWith('tn-'))await settle(e.data.reference);return json({ok:true})}
  catch(e){console.error('webhook',e.message);return json({},500)}   // Paystack tries again later
}
