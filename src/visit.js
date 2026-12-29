import {cleanDesign} from './nails.js'
// what the customer chose on the homepage, carried into booking for this visit
const get=k=>{try{return sessionStorage.getItem(k)}catch{return null}}
const set=(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}}
export const startBooking=({service,look,design}={})=>{set('service',service);set('look',look);set('design',design&&JSON.stringify(design));const h=held();if(h)keepHold({id:h.id});location.hash='#book'}
export const chosen=()=>{
  let design=null;try{design=cleanDesign(JSON.parse(get('design')))}catch{}
  const look=get('look')
  return{service:get('service'),look:look||'',design}
}
// a slot being held, so coming back from the payment page picks up where they left off
export const held=()=>{try{const h=JSON.parse(get('held'));return h?.id?h:null}catch{return null}}
export const keepHold=h=>set('held',h&&JSON.stringify(h))
export const forget=()=>{set('look');set('design')}
