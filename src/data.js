// What the site shows until the salon changes it on the admin page.
// Once Supabase is connected, edits made there win over anything in this file.
export const naira=n=>'₦'+Number(n||0).toLocaleString('en-NG')
export const duration=m=>m<60?`${m} mins`:`${Math.floor(m/60)} ${m<120?'hr':'hrs'}${m%60?` ${m%60} mins`:''}`
const s=(grp,name,price,mins,photo,note='',builder=false)=>({id:name,grp,name,price,mins,photo:`/img/${photo}.jpg`,note,builder,deposit:null,active:true})
export const SERVICES=[
  s('Acrylic full set','Acrylic nails',10000,120,'w1','Designs, charms and 3D work are extra',true),s('Acrylic full set','Acrylic toes',8000,90,'w4'),s('Acrylic full set','Acrylic press-on',10000,120,'w2'),
  s('Gel X sets','Gel X nails',8000,120,'w5','',true),s('Gel X sets','Gel X press-on nails',7000,120,'w6','Length and add-ons are extra'),s('Gel X sets','Gel X toes, with extensions',4000,40,'w4'),s('Gel X sets','Gel X toes, without extensions',2000,30,'w4'),
  s('BIAB','BIAB nails',12000,100,'w7','',true),s('Manicure','Basic manicure for men',5000,60,'wall')]
// preset.nails runs thumb to little finger; one entry covers all five
const look=(id,name,alt,preset=null,service='')=>({id,photo:`/img/${id}.jpg`,name,alt,service,preset})
export const DEFAULTS={
  theme:{red:'#b92b17',mint:'#aecfbe',pink:'#f5cdc4',deep:'#11231d',blush:'#fef5f2',ink:'#18332a'},
  logo:'/img/logo.png',
  seo:{title:'Tiny Nails, Effurun',description:'Acrylics, Gel X, BIAB and press-ons in Effurun, Delta. Book your slot online.'},
  notice:{on:false,text:''},
  hero:{line1:'We sabi',line2:'work',accent:'die.',text:'Acrylics, Gel X, BIAB and press-ons in Effurun. Pick your set, pick your time, and hold your slot with {deposit}.',photo:'/img/w1.jpg',alt:'Long stiletto nails with pale blue tips, silver vines and 3D flowers'},
  builder:{on:true,title:'Build your set',text:'Choose it here and see it on a hand. Tap one nail to give it its own colour or design.',
    colors:[['Baby blue','#8db8ee'],['Cherry red','#b4141c'],['Tangerine','#ff5b1f'],['Hot pink','#e4317f'],['Nude pink','#dd9a90'],['White','#fbf6f2'],['Lilac','#b59ae0'],['Wall green','#4f8a6d'],['Chocolate','#59301f'],['Black','#1b1616']].map(([name,hex])=>({name,hex})),
    shapes:['Square','Coffin','Almond','Stiletto','Round'],lengths:['Short','Medium','Long','Extra long'],designs:['Plain','French','Ombré','Leopard','3D flowers','Charms'],finishes:['Glossy','Matte','Chrome'],
    // what each choice adds to the starting price: lengths and finishes per set, designs per nail
    extras:{lengths:{},designs:{},finishes:{}}},
  looks:{title:'Fresh off the table',askOn:true,askTitle:'Have a picture in mind?',askText:'Saved something from Instagram or Pinterest? Add up to three pictures and we will work from them.',items:[
    look('w1','Blue blossom','Stiletto nails with pale blue tips and 3D flowers',{shape:'Stiletto',len:'Long',nails:[['Baby blue','3D flowers']]}),
    look('w2','Gold and onyx','Extra long nails with gold charms and black tips',{shape:'Stiletto',len:'Extra long',nails:[['Nude pink','Charms'],['Nude pink','Charms'],['Black','French'],['Nude pink','Charms'],['Nude pink','Plain']]}),
    look('w3','Tiger tips','Stiletto nails with orange, white and pink tips',{shape:'Stiletto',len:'Long',nails:[['Hot pink','Ombré'],['Hot pink','Ombré'],['Tangerine','French'],['White','French'],['Tangerine','French']]}),
    look('w5','Nude leopard','Nude almond nails with leopard accents',{shape:'Almond',len:'Medium',nails:[['Nude pink','Plain'],['Nude pink','Plain'],['Nude pink','Plain'],['Nude pink','Leopard'],['Nude pink','Plain']]}),
    look('w4','Dotted toes','French toes with black dots',null,'Acrylic toes'),
    look('w7','White French','Square nails with frosted white tips',{shape:'Square',len:'Medium',nails:[['White','French']]}),
    look('w6','Mix and match','Almond nails with black and white patterns',{shape:'Almond',len:'Medium',nails:[['Black','French'],['White','French'],['Black','French'],['White','Leopard'],['Black','French']]})]},
  prices:{title:'Services and prices',text:'These are starting prices. Length, charms, art work and 3D designs cost extra.'},
  reviews:{title:'What clients say',items:[]},
  steps:{title:'Before you book',note:'Plans changed? Cancel or reschedule anytime before your appointment time.',items:[
    {title:'Pick your set and time',text:'Choose from the price list, the lookbook or the set you built.'},
    {title:'Hold it with {deposit}',text:'It comes off your total, so it is not an extra charge.'},
    {title:'Send your screenshot',text:'Send the payment screenshot to {phone}. That confirms your booking.'}]},
  find:{title:'Find the green wall',photo:'/img/wall.jpg',alt:'A fresh set held up in front of the green wall at Tiny Nails',address:'Effurun-Sapele Road, opposite Our Lady’s High School, Effurun, Delta 330102',map:'Our Lady’s High School, Effurun',phone:'0705 212 3128',whatsapp:'2347052123128',email:'tinyysocials@gmail.com',instagram:''},
  // hours: Sunday first, [open, close] on a 24 hour clock, null when closed
  booking:{hours:[null,[9,18],[9,17],[9,17],[9,17],[9,17],[8,17]],every:60,days:14,deposit:3000,hold:2,bank:'Access Bank',bankName:'Efurhieme Joy',account:'1892741671',online:false},
  messages:{
    confirm:'Hi {name}, your booking at Tiny Nails is confirmed: {service} on {date} at {time}. We are at {address}. See you soon!',
    remind:'Hi {name}, a reminder that we are expecting you at Tiny Nails on {date} at {time} for {service}. Need to change it? Just reply here.',
    move:'Hi {name}, your Tiny Nails booking has moved. Your new time for {service} is {date} at {time}.',
    cancel:'Hi {name}, your Tiny Nails booking for {service} on {date} at {time} has been cancelled. Reply here if you would like another time.'}
}
