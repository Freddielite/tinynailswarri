import {json,ready,testMode} from './_lib.js'
// tells the admin page what is connected; never returns a key
export const GET=()=>json({email:ready.email,pay:ready.pay,test:ready.pay&&testMode()})
