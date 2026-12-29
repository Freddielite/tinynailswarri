export const PHONE='0705 212 3128', WHATSAPP='2347052123128', DEPOSIT=3000
export const BANK={bank:'Access Bank',name:'Efurhieme Joy',account:'1892741671'}
export const ADDRESS='Effurun-Sapele Road, opposite Our Lady’s High School, Effurun, Delta 330102'
// photo is a file in public/img. Prices and minutes are also in the services table in Supabase: change both.
const s=(name,price,mins,photo,note)=>({name,price,mins,photo,note})
export const SERVICES=[
['Acrylic full set',[s('Acrylic nails',10000,120,'w1','Designs, charms and 3D work are extra'),s('Acrylic toes',8000,90,'w4'),s('Acrylic press-on',10000,120,'w2')]],
['Gel X sets',[s('Gel X nails',8000,120,'w5'),s('Gel X press-on nails',7000,120,'w6','Length and add-ons are extra'),s('Gel X toes, with extensions',4000,40,'w4'),s('Gel X toes, without extensions',2000,30,'w4')]],
['BIAB',[s('BIAB nails',12000,100,'w7')]],
['Manicure',[s('Basic manicure for men',5000,60,'wall')]]]
// index = JS getDay(), 0 is Sunday: [open, close] in 24h
export const HOURS=[null,[9,18],[9,17],[9,17],[9,17],[9,17],[8,17]]
export const naira=n=>'₦'+n.toLocaleString('en-NG')
export const duration=m=>m<60?`${m} mins`:`${Math.floor(m/60)} ${m<120?'hr':'hrs'}${m%60?` ${m%60} mins`:''}`
