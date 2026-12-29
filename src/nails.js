// Everything that draws the nails: options, hand geometry, and one coat of polish.
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
export const SHAPES={Square:{a:.3,b:.7,x:1,t:.96},Coffin:{a:.12,b:.6,x:.8,t:.5},Almond:{a:.55,b:1,x:.56,t:.02},Stiletto:{a:.34,b:.74,x:.36,t:.01},Round:{a:.5,b:1,x:.92,t:.12}};
export const LEN={Short:.55,Medium:1.35,Long:2.45,'Extra long':3.5};
export const COLORS={'Baby blue':'#8db8ee','Cherry red':'#b4141c',Tangerine:'#ff5b1f','Hot pink':'#e4317f','Nude pink':'#dd9a90',White:'#fbf6f2',Lilac:'#b59ae0','Wall green':'#4f8a6d',Chocolate:'#59301f',Black:'#1b1616'};
const FIRST={...COLORS};
export const setPalette=list=>{for(const k in COLORS)delete COLORS[k];list.forEach(c=>{COLORS[c.name]=c.hex})};
const hex=name=>COLORS[name]||FIRST[name]||'#dd9a90';
export const DESIGNS={Plain:'',French:'French tips',Ombré:'ombré',Leopard:'leopard print','3D flowers':'3D flowers',Charms:'gold charms'};
export const FINISH=['Glossy','Matte','Chrome'];
export const SKIN={Deep:['#54301f','#2c150c','#8b5a41'],Rich:['#7a4a31','#472415','#b07a5a'],Warm:['#a56c49','#6b3d25','#d19a74'],Light:['#dca886','#a87051','#f5cfb4']};
export const NAMES=['Thumb','Index','Middle finger','Ring finger','Little finger'];
export const NUDE='#e0a196';
const F=[[214,738,262,92,-37],[232,574,304,86,-8],[317,556,354,88,-2],[402,568,322,85,4],[474,608,256,72,13]];
const smooth=(p,closed)=>{const n=p.length,g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${p[0]}`;for(let i=0;i<(closed?n:n-1);i++){const[a,b,c,e]=[g(i-1),g(i),g(i+1),g(i+2)];d+=`C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c[0]},${c[1]}`}return d+(closed?'Z':'')};
const finger=(L,w)=>{const h=w/2,r=[[0,0],[.52,.09*h/h*10/h],[.8,.42*h/L],[.93,1.1*h/L],[.95,.2],[1,.31],[.93,.43],[1,.54],[1.07,.63],[1.03,.78],[1.1,1],[1.05,1.14]].map(([x,y])=>[x*h,y*L]);r[1][1]=h*.09;return smooth([...r,...r.slice(1).reverse().map(([x,y])=>[-x,y])],true)};
const crease=(y,h,k)=>[-1,0,1].map(j=>`<path d="M${-h*(.62-Math.abs(j)*.16)} ${y+j*6}Q0 ${y+j*6+(j<0?-k:k)} ${h*(.62-Math.abs(j)*.16)} ${y+j*6}"/>`).join('');
const palm=smooth([[196,560],[270,534],[360,526],[440,544],[508,600],[512,680],[486,780],[470,900],[240,900],[212,820],[182,730],[186,640]],true);
export const DEFS=`
<linearGradient id="gs"><stop offset="0" stop-color="var(--sd)" stop-opacity=".95"/><stop offset=".26" stop-color="var(--sd)" stop-opacity=".15"/><stop offset=".42" stop-color="var(--sl)" stop-opacity=".5"/><stop offset=".62" stop-color="var(--sl)" stop-opacity=".1"/><stop offset="1" stop-color="var(--sd)" stop-opacity=".9"/></linearGradient>
<linearGradient id="gf" x2="0" y2="1"><stop offset=".5" stop-color="#fff"/><stop offset=".86" stop-color="#000"/></linearGradient>
<linearGradient id="gp"><stop offset="0" stop-color="var(--sd)" stop-opacity=".75"/><stop offset=".22" stop-color="var(--sd)" stop-opacity="0"/><stop offset=".8" stop-color="var(--sd)" stop-opacity="0"/><stop offset="1" stop-color="var(--sd)" stop-opacity=".75"/></linearGradient>
<linearGradient id="gn"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".2" stop-color="#000" stop-opacity=".04"/><stop offset=".4" stop-color="#fff" stop-opacity=".2"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<linearGradient id="gc" x2=".5" y2="1">${[[0,'#fff',.85],[.16,'#000',.3],[.3,'#fff',.75],[.44,'#fff',.05],[.56,'#000',.42],[.7,'#fff',.7],[.86,'#000',.2],[1,'#fff',.4]].map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>
<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
<radialGradient id="gold" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6cf"/><stop offset=".45" stop-color="#e4b13c"/><stop offset="1" stop-color="#8a5c0d"/></radialGradient>
${F.map(([,,L,w],i)=>`<mask id="m${i}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#gf)"/></mask>`).join('')}
<linearGradient id="gt" x2="0" y2="1"><stop offset=".1" stop-color="#000"/><stop offset=".4" stop-color="#fff"/></linearGradient><mask id="mp" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#gt)"/></mask><linearGradient id="fade" x2="0" y2="1"><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mf" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1000" height="1000"><rect x="-200" y="-200" width="1000" height="980" fill="url(#fade)"/></mask>`
export const HAND=`<defs>${DEFS}</defs><g id="skin" mask="url(#mf)"><path d="${palm}" fill="var(--sk)"/>${F.map(([x,y,L,w,a],i)=>{const h=w/2,p=finger(L,w);return `<g transform="translate(${x} ${y}) rotate(${a}) translate(0 ${-L})"><path d="${p}" fill="var(--sk)"/><path d="${p}" fill="url(#gs)" mask="url(#m${i})"/>
<g fill="var(--sl)" filter="url(#b)" opacity=".55"><ellipse cx="${-h*.12}" cy="${L*(i?.62:.55)}" rx="${h*.42}" ry="${h*.5}"/><ellipse cx="${-h*.12}" cy="${L*.31}" rx="${h*.36}" ry="${h*.28}"/></g>
<g fill="none" stroke="var(--sd)" stroke-width="2.2" stroke-linecap="round" opacity=".6">${i?crease(L*.63,h,9)+crease(L*.335,h,5):crease(L*.5,h,7)}</g></g>`}).join('')}
<path d="${palm}" fill="url(#gp)" mask="url(#mp)"/><g fill="none" stroke="var(--sd)" stroke-linecap="round" filter="url(#b)" opacity=".75"><path d="M276 530L282 604M360 520L362 600M440 536L434 610" stroke-width="11"/><path d="M200 640Q236 700 238 790" stroke-width="12"/></g><g fill="none" stroke="var(--sl)" stroke-linecap="round" filter="url(#b)" opacity=".28"><path d="M322 640L334 760M404 650L388 760M256 650L290 750" stroke-width="12"/></g><g filter="url(#b)" fill="var(--sl)" opacity=".5"><ellipse cx="246" cy="600" rx="24" ry="20"/><ellipse cx="326" cy="588" rx="26" ry="20"/><ellipse cx="406" cy="598" rx="24" ry="20"/><ellipse cx="470" cy="634" rx="20" ry="18"/></g>
</g>${F.map(([x,y,L,w,a],i)=>`<g class="nail" data-i="${i}" tabindex="0" role="button" transform="translate(${x} ${y}) rotate(${a}) translate(0 ${-L})"></g>`).join('')}`;

const nw=i=>F[i][3]/2*.7, cut=i=>F[i][3]/2*1.62;
export const outline=(i,p)=>{const n=nw(i),c=cut(i),e=p.e*n*(i?1:.8),r=Math.min(p.t*n,6),t=p.t*n;return `M0 ${c}C${n*.72} ${c} ${n} ${c-n*.4} ${n} ${c-n}L${n*1.02} 0C${n*1.02} ${-e*p.a} ${p.x*n} ${-e*p.b} ${t} ${-e+r}Q${t} ${-e} ${t-r} ${-e}L${r-t} ${-e}Q${-t} ${-e} ${-t} ${-e+r}C${-p.x*n} ${-e*p.b} ${-n*1.02} ${-e*p.a} ${-n*1.02} 0L${-n} ${c-n}C${-n} ${c-n*.4} ${-n*.72} ${c} 0 ${c}Z`};
const flower=(x,y,r,col,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><g fill="#0004" transform="translate(1.5 2.5)">${[0,72,144,216,288].map(a=>`<ellipse cy="${-r*.62}" rx="${r*.45}" ry="${r*.56}" transform="rotate(${a})"/>`).join('')}</g><g fill="${col}">${[0,72,144,216,288].map(a=>`<ellipse cy="${-r*.62}" rx="${r*.45}" ry="${r*.56}" transform="rotate(${a})"/>`).join('')}</g><g fill="#fff" opacity=".6">${[0,72,144,216,288].map(a=>`<ellipse cy="${-r*.8}" rx="${r*.18}" ry="${r*.24}" transform="rotate(${a})"/>`).join('')}</g><circle r="${r*.24}" fill="#eef1f4" stroke="#8c949c" stroke-width=".7"/></g>`;
const mix=(c,t,k)=>`color-mix(in srgb,${c},${t} ${k}%)`;
let uid=0;
export const coat=(S,i,p)=>{const {color,design}=S.nails[i],c=hex(color),n=nw(i),C=cut(i),e=p.e*n*(i?1:.8),H=C+e,id='n'+(uid++);
 const y=k=>C-H*k,box=`x="${-n*1.2}" y="${-e-4}" width="${n*2.4}" height="${H+8}"`;
 let a=`<rect ${box} fill="${design==='Plain'||design==='Leopard'||design==='Charms'?c:color==='Nude pink'?'#f0c4ba':NUDE}"/>`,top='';
 const smile=k=>`<path d="M${-n*1.2} ${y(k-.1)}Q0 ${y(k+.12)} ${n*1.2} ${y(k-.1)}V${-e-5}H${-n*1.2}Z" fill="${c}"/>`;
 if(design==='French')a+=smile(.62);
 if(design==='Ombré')a+=`<linearGradient id="${id}o" x2="0" y2="1"><stop offset=".1" stop-color="${c}"/><stop offset=".75" stop-color="${c}" stop-opacity="0"/></linearGradient><rect ${box} fill="url(#${id}o)"/>`;
 if(design==='Leopard'){const k=color==='Black'?'#d9a066':'#25120b',m=mix(c,k,38);const q=Math.max(4,Math.round(H/15));for(let j=0;j<q;j++){const sx=[-.62,.1,.68,-.2][j%4]*n,sy=y((j+.6)/q),r=n*(.2+(j%3)*.035),rt=j*67;a+=`<g transform="translate(${sx} ${sy}) rotate(${rt})"><ellipse rx="${r}" ry="${r*.75}" fill="${m}"/><path d="M${-r} ${-r*.3}Q0 ${-r*1.3} ${r} ${-r*.2}M${r*.8} ${r*.6}Q0 ${r*1.2} ${-r*.8} ${r*.55}" fill="none" stroke="${k}" stroke-width="${n*.14}" stroke-linecap="round"/></g>`}}
 if(design==='3D flowers'){a+=smile(.55)+`<path d="M${n*.55} ${y(.96)}Q${n*.5} ${y(.6)} ${-n*.25} ${y(.3)}M${n*.42} ${y(.62)}Q${n*.2} ${y(.5)} ${n*.6} ${y(.36)}" fill="none" stroke="#59616a" stroke-width="3.4"/><path d="M${n*.55} ${y(.96)}Q${n*.5} ${y(.6)} ${-n*.25} ${y(.3)}M${n*.42} ${y(.62)}Q${n*.2} ${y(.5)} ${n*.6} ${y(.36)}" fill="none" stroke="#e9eef2" stroke-width="1.4"/>`;const f=mix(c,'#fff',36);top=flower(-n*.28,y(.29),n*.58,f,8)+flower(n*.58,y(.42),n*.36,f,40)+(p.e>1?flower(n*.12,y(.66),n*.34,f,20):'')}
 if(design==='Charms'){const g=(x,k,r)=>`<circle cx="${x*n+1}" cy="${y(k)+2}" r="${r*n}" fill="#0005"/><circle cx="${x*n}" cy="${y(k)}" r="${r*n}" fill="url(#gold)"/>`,gem=(x,k,r)=>{const X=x*n,Y=y(k),R=r*n;return `<path d="M${X} ${Y-R}L${X+R*.75} ${Y}L${X} ${Y+R}L${X-R*.75} ${Y}Z" fill="#eaf6ff" stroke="#c08a22" stroke-width="1.6"/><path d="M${X} ${Y-R}L${X+R*.75} ${Y}H${X}Z" fill="#a9c6da"/><path d="M${X} ${Y+R}L${X-R*.75} ${Y}H${X}Z" fill="#7f9db3"/>`};top=gem(0,.24,.42)+g(-.52,.3,.13)+g(.52,.3,.13)+g(-.3,.4,.15)+g(.3,.4,.15)+g(0,.45,.17)+(p.e>1?gem(0,.58,.26)+g(0,.7,.11)+g(0,.77,.08):'')}
 const sh=S.finish==='Matte'?`<rect ${box} fill="#fff" opacity=".1"/>`:S.finish==='Chrome'?`<rect ${box} fill="url(#gc)"/>`:`<path d="M${-n*.56} ${C-n*.75}Q${-n*.72} ${-e*.1} ${-n*.42*Math.max(.3,p.x)} ${-e*.72}Q${-n*.4} ${-e*.1} ${-n*.3} ${C-n*.7}Z" fill="#fff" opacity=".72" filter="url(#b2)"/><ellipse cx="${n*.45}" cy="${C-n*.7}" rx="${n*.1}" ry="${n*.24}" fill="#fff" opacity=".5"/>`;
 const o=outline(i,p);
 return `<g class="coat"><clipPath id="${id}"><path d="${o}"/></clipPath><g clip-path="url(#${id})">${a}<path d="${o}" fill="url(#gn)" opacity="${S.finish==='Matte'?.75:1}"/>${sh}</g>${top}</g>`};

export const START={shape:'Stiletto',len:'Long',finish:'Glossy',skin:'Deep',base:'Acrylic nails',target:-1,nails:NAMES.map(()=>({color:'Baby blue',design:'3D flowers'}))}
export const isExtra=S=>/long/i.test(S.len)||S.nails.some(n=>/flower|Charm|Leopard/.test(n.design))
export const words=S=>{
  const count={}
  S.nails.forEach(n=>{const k=[n.color.toLowerCase(),DESIGNS[n.design]].filter(Boolean).join(' ');count[k]=(count[k]||0)+1})
  const l=Object.entries(count).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
  return `${S.len} ${S.shape.toLowerCase()} nails, ${l.length>2?l[0]+' with mixed accents':l.join(' and ')}, ${S.finish.toLowerCase()}`
}
// every nail that differs from the main look, spelled out for the nail tech
export const fullWords=S=>{
  const say=n=>[n.color.toLowerCase(),DESIGNS[n.design]].filter(Boolean).join(' ')
  return new Set(S.nails.map(say)).size<3?words(S):`${S.len} ${S.shape.toLowerCase()} nails, ${S.finish.toLowerCase()}. ${NAMES.map((n,i)=>`${n}: ${say(S.nails[i])}`).join(', ')}`
}
const target=S=>({...SHAPES[S.shape],e:LEN[S.len]})
// five nails side by side, for the booking summary
export const row=S=>S.nails.map((_,i)=>`<g transform="translate(${36+i*66} 172)">${coat(S,i,target(S))}</g>`).join('')
// draws into an <svg> already holding HAND; call it with each new state
export function createHand(svg,first){
  let S=first,cur=target(S),raf
  const nails=[...svg.querySelectorAll('.nail')]
  const draw=(i,brush,delay=0)=>{
    const g=nails[i],old=brush&&g.querySelector('.coat:last-of-type')?.outerHTML||''
    g.innerHTML=`<path d="${outline(i,cur)}" fill="#0006" transform="translate(4 7)" filter="url(#b2)"/>${old}${coat(S,i,cur)}<path class="ring" d="${outline(i,{...cur,e:cur.e+.12})}" transform="scale(1.18)"/>`
    if(brush&&!calm)[...g.querySelectorAll('.coat')].pop().animate([{clipPath:'inset(100% -20% 0 -20%)'},{clipPath:'inset(-10% -20% 0 -20%)'}],{duration:520,delay,fill:'backwards',easing:'cubic-bezier(.4,0,.2,1)'})
  }
  const reshape=()=>{
    cancelAnimationFrame(raf);const a={...cur},b=target(S),t0=performance.now(),d=calm?0:420
    const f=t=>{const k=d?Math.max(0,Math.min(1,(t-t0)/d)):1,q=1-(1-k)**3;for(const x in b)cur[x]=a[x]+(b[x]-a[x])*q;nails.forEach((_,i)=>draw(i));if(k<1)raf=requestAnimationFrame(f)}
    f(t0)
  }
  const label=()=>{
    const [sk,sd,sl]=SKIN[S.skin];svg.style.setProperty('--sk',sk);svg.style.setProperty('--sd',sd);svg.style.setProperty('--sl',sl)
    nails.forEach((g,i)=>{g.classList.toggle('on',S.target===i);g.setAttribute('aria-pressed',S.target===i);g.setAttribute('aria-label',`${NAMES[i]}: ${S.nails[i].color}, ${S.nails[i].design}`)})
  }
  nails.forEach((_,i)=>draw(i));label()
  return{
    repaint:()=>nails.forEach((_,i)=>draw(i,true,i*70)),
    update(next){
      const p=S;S=next
      if(p.shape!==S.shape||p.len!==S.len)reshape()
      else nails.map((_,i)=>i).filter(i=>p.finish!==S.finish||p.nails[i].color!==S.nails[i].color||p.nails[i].design!==S.nails[i].design).forEach((i,n)=>draw(i,true,n*70))
      label()
    },
    stop:()=>cancelAnimationFrame(raf)
  }
}
