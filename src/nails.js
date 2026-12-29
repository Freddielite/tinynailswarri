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
export const SKIN={Deep:'#5f3527',Rich:'#7d4a36',Warm:'#a56e55',Light:'#d09c81'};
export const NAMES=['Thumb','Index','Middle finger','Ring finger','Little finger'];
export const NUDE='#e0a196';
// where each nail sits on the hand photo: fingertip x, y, scale, finger width, angle
const F=[[83.6,334.3,0.5,92,-19],[197.9,129.4,0.6,82,-2.5],[297.7,97.8,0.617,84,-1],[379.8,154.4,0.59,82,0.5],[461.1,266.7,0.563,68,4]];
export const DEFS=`
<linearGradient id="gn"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".09" stop-color="#000" stop-opacity=".22"/><stop offset=".26" stop-color="#fff" stop-opacity=".1"/><stop offset=".42" stop-color="#fff" stop-opacity=".16"/><stop offset=".62" stop-color="#000" stop-opacity=".03"/><stop offset=".86" stop-color="#000" stop-opacity=".24"/><stop offset=".95" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="gl" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<linearGradient id="gw" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".25" stop-color="#fff" stop-opacity=".95"/><stop offset=".8" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
<linearGradient id="gc" x2=".5" y2="1">${[[0,'#fff',.85],[.16,'#000',.3],[.3,'#fff',.75],[.44,'#fff',.05],[.56,'#000',.42],[.7,'#fff',.7],[.86,'#000',.2],[1,'#fff',.4]].map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>
<filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.4"/></filter><filter id="b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter><filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
<radialGradient id="gold" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6cf"/><stop offset=".45" stop-color="#e4b13c"/><stop offset="1" stop-color="#8a5c0d"/></radialGradient>
<clipPath id="skinonly"><rect x="-34" y="26" width="68" height="100"/></clipPath>`
// One AI-generated hand photo in four skin tones, lined up exactly, each covering x 20 to 520 and y 0 to 600.
const photo=tone=>`/img/hand-${tone.toLowerCase()}.webp`
const skin=tone=>`<image class="skin" href="${photo(tone)}" x="20" y="0" width="500" height="600"/>`
export const HAND=`<defs>${DEFS}</defs><g id="skins"></g><clipPath id="cut"><rect x="270" y="-60" width="900" height="760"/></clipPath><g id="set">${F.map(([x,y,k,,a],i)=>`<g class="nail" data-i="${i}" tabindex="0" role="button" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"></g>`).join('')}</g><g id="bar" role="slider" aria-label="Before and after" aria-valuemin="0" aria-valuemax="100"><path d="M0 0V604" stroke="#fff" stroke-width="3"/><circle cy="470" r="25" fill="#fff"/><path d="m-6-7-7 7 7 7M6-7l7 7-7 7" transform="translate(0 470)" fill="none" stroke="#18332a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const nw=i=>F[i][3]/2*.7, cut=i=>F[i][3]/2*1.86;
export const outline=(i,p)=>{const n=nw(i),c=cut(i),e=p.e*n*(i?1:.8),t=p.t*n,r=p.t>.3?Math.min(t,6):0;return `M0 ${c}C${n*.72} ${c} ${n} ${c-n*.4} ${n} ${c-n}L${n*1.02} 0C${n*1.02} ${-e*p.a} ${p.x*n} ${-e*p.b} ${t} ${-e+r}Q${t} ${-e} ${t-r} ${-e}L${r-t} ${-e}Q${-t} ${-e} ${-t} ${-e+r}C${-p.x*n} ${-e*p.b} ${-n*1.02} ${-e*p.a} ${-n*1.02} 0L${-n} ${c-n}C${-n} ${c-n*.4} ${-n*.72} ${c} 0 ${c}Z`};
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
 // a tall studio light on the left, a slim one on the right, both following the nail's sides
 const tx=Math.max(.16,p.x*.8),l=(u,v)=>`${-n*u} ${C-n*.62}C${-n*v} ${C-n*1.1} ${-n*v} ${-e*.05} ${-n*v*tx} ${-e*.8}`;
 const soft=`<path d="M${l(.5,.66)}L${-n*.3*tx} ${-e*.8}C${-n*.3} ${-e*.05} ${-n*.3} ${C-n*1.1} ${-n*.22} ${C-n*.66}Z"`,slim=`<path d="M${n*.7} ${C-n*1}C${n*.84} ${C-n*1.5} ${n*.86} ${-e*.05} ${n*.8*tx} ${-e*.66}" fill="none"`;
 const sh=S.finish==='Matte'?`<rect ${box} fill="#fff" opacity=".08"/>${soft} fill="#fff" opacity=".2" filter="url(#b3)"/>`:S.finish==='Chrome'?`<rect ${box} fill="url(#gc)"/>${soft} fill="#fff" opacity=".42" filter="url(#b1)"/>`:`${soft} fill="#fff" opacity=".28" filter="url(#b3)"/>${soft} fill="url(#gw)" opacity=".82" filter="url(#b1)"/>${slim} stroke="#fff" stroke-width="${n*.07}" stroke-linecap="round" opacity=".5" filter="url(#b1)"/>`;
 const o=outline(i,p);
 return `<g class="coat"><clipPath id="${id}"><path d="${o}"/></clipPath><g clip-path="url(#${id})">${a}<path d="${o}" fill="url(#gn)" opacity="${S.finish==='Matte'?.8:1}"/><path d="${o}" fill="url(#gl)"/>${sh}<path d="${o}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3" filter="url(#b1)"/></g>${top}</g>`};

export const START={shape:'Stiletto',len:'Long',finish:'Glossy',skin:'Deep',base:'Acrylic nails',target:-1,nails:NAMES.map(()=>({color:'Baby blue',design:'3D flowers'}))}
// designs arrive from links, saved visits and the database, so check every part before drawing one
export const cleanDesign=d=>{
  if(!d||!SHAPES[d.shape]||!LEN[d.len]||!FINISH.includes(d.finish)||!Array.isArray(d.nails)||d.nails.length!==5||d.nails.some(n=>!n||typeof n.color!=='string'||n.color.length>40||!(n.design in DESIGNS)))return null
  return{shape:d.shape,len:d.len,finish:d.finish,skin:SKIN[d.skin]?d.skin:'Deep',base:String(d.base||'').slice(0,80),target:-1,nails:d.nails.map(n=>({color:n.color,design:n.design}))}
}
export const WIDTHS=F.map(f=>f[3])
export const PLACES=F.map(([x,y,k,,a])=>({x,y,k,a}))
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
export const row=S=>S.nails.map((_,i)=>`<g transform="translate(${36+i*66} 160)">${coat(S,i,target(S))}</g>`).join('')
// draws into an <svg> already holding HAND; call it with each new state
export function createHand(svg,first){
  let S=first,cur=target(S),raf
  const nails=[...svg.querySelectorAll('.nail')],skins=svg.querySelector('#skins');let shown
  skins.replaceChildren()
  let mine=null
  const seat=p=>p.forEach((q,i)=>nails[i].setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.k})`))
  const draw=(i,brush,delay=0)=>{
    const g=nails[i],old=brush&&g.querySelector('.coat:last-of-type')?.outerHTML||''
    g.innerHTML=`<g clip-path="url(#skinonly)"><path d="${outline(i,cur)}" fill="#000" opacity=".5" transform="translate(1.5 6)" filter="url(#b3)"/><path d="${outline(i,cur)}" fill="#1a0803" opacity=".6" transform="translate(.6 2)" filter="url(#b1)"/></g>${old}${coat(S,i,cur)}<path class="ring" d="${outline(i,{...cur,e:cur.e+.12})}" transform="scale(1.18)"/>`
    if(brush&&!calm)[...g.querySelectorAll('.coat')].pop().animate([{clipPath:'inset(100% -20% 0 -20%)'},{clipPath:'inset(-10% -20% 0 -20%)'}],{duration:520,delay,fill:'backwards',easing:'cubic-bezier(.4,0,.2,1)'})
  }
  const reshape=()=>{
    cancelAnimationFrame(raf);const a={...cur},b=target(S),t0=performance.now(),d=calm?0:420
    const f=t=>{const k=d?Math.max(0,Math.min(1,(t-t0)/d)):1,q=1-(1-k)**3;for(const x in b)cur[x]=a[x]+(b[x]-a[x])*q;nails.forEach((_,i)=>draw(i));if(k<1)raf=requestAnimationFrame(f)}
    f(t0)
  }
  const label=()=>{
    if(!mine&&shown!==S.skin){
      const tone=shown=S.skin,img=new Image();img.src=photo(tone)
      img.decode().catch(()=>{}).then(()=>{if(mine||shown!==tone||!skins.isConnected)return;skins.insertAdjacentHTML('beforeend',skin(tone));const now=skins.lastChild,done=()=>{while(skins.firstChild!==now&&now.parentNode)skins.firstChild.remove()};calm||!skins.children[1]?done():now.animate([{opacity:0},{opacity:1}],{duration:320}).finished.then(done,done)})
    }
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
    // a client's own photo with their nail positions, or null for the model's hand
    seat(p){
      if(p?.src!==mine?.src){mine=p;if(p){skins.innerHTML=`<image x="20" y="4" width="500" height="594" preserveAspectRatio="xMidYMid slice"/>`;skins.firstChild.setAttribute('href',p.src)}else{shown=null;skins.replaceChildren();label()}}
      seat(p?p.places:PLACES)
    },
    stop:()=>cancelAnimationFrame(raf)
  }
}
