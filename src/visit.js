// what the customer chose on the homepage, carried into booking for this visit
const get=k=>{try{return sessionStorage.getItem(k)}catch{return null}}
const set=(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}}
export const startBooking=({service,look,design}={})=>{set('service',service);set('look',look);set('design',design&&JSON.stringify(design));location.hash='#book'}
export const chosen=()=>{
  let design=null;try{design=JSON.parse(get('design'))}catch{}
  const look=get('look')
  return{service:get('service'),look:/^w[1-7]$/.test(look)?look:'',design}
}
export const forget=()=>{set('look');set('design')}
