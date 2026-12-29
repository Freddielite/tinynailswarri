// Finds the fingernails in a client's photo. Everything happens on their own device.
const BOX={w:500,h:594,x:20,y:4}                    // the builder's drawing area
const FINGERS=[[4,3],[8,7],[12,11],[16,15],[20,19]]  // tip and last joint, thumb to little finger
const REF=[81,64.5,66,60,48],WIDTH=[.64,.72,.7,.72,.76],BACK=[.27,.35,.34,.33,.27]
let loading,answer
function finder(){
  return loading||=new Promise((ok,no)=>{
    const s=document.createElement('script');s.src='/hands/hands.js';s.onerror=()=>no(new Error('offline'))
    s.onload=()=>{const h=new window.Hands({locateFile:f=>'/hands/'+f});h.setOptions({staticImageMode:true,maxNumHands:1,modelComplexity:0,minDetectionConfidence:.4});h.onResults(r=>answer?.(r));h.initialize().then(()=>ok(h),no)}
    document.head.append(s)
  }).catch(e=>{loading=null;throw e})
}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return[c,c.getContext('2d')]}
// One look often misses darker skin or an odd angle, so look several times: brighter, wider and turned.
const TRIES=[[1,1.4,0],[1.6,1.4,15],[1,1.8,-15],[1.6,1.8,0],[1,1,15],[1.6,1,-15],[1,1.4,-15],[1,1.8,15],[1.6,1.4,0],[1.6,1.8,-15],[1,1,0],[3,1.4,0]]
const TURNED=[[1,1.4,180],[1.6,1.8,180],[1,1.4,90],[1,1.4,-90],[2.4,1.8,15]]
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]}
// keep the reading most of the others agree with, then average those
function agree(all){
  const size=median(all.map(p=>dist(p[0],p[9]))),gap=(a,b)=>a.reduce((n,q,i)=>n+dist(q,b[i]),0)/a.length/size
  let best=[],sum=1e9
  for(const a of all){const near=all.filter(b=>gap(a,b)<.12),s=near.reduce((n,b)=>n+gap(a,b),0);if(near.length>best.length||(near.length===best.length&&s<sum)){best=near;sum=s}}
  return{n:best.length,lm:best[0].map((_,i)=>[median(best.map(b=>b[i][0])),median(best.map(b=>b[i][1]))])}
}
async function landmarks(img,tries=TRIES,found=[]){
  const h=await finder(),k=640/Math.max(img.width,img.height),w=img.width*k,ht=img.height*k
  for(const [light,pad,turn] of tries){
    const S=Math.max(w,ht)*pad,[c,x]=canvas(S,S),a=turn*Math.PI/180
    x.fillStyle='#b9b2aa';x.fillRect(0,0,S,S);x.translate(S/2,S/2);x.rotate(a);x.drawImage(img,-w/2,-ht/2,w,ht)
    if(light>1){x.setTransform(1,0,0,1,0,0);const d=x.getImageData(0,0,c.width,c.height),q=d.data;for(let i=0;i<q.length;i++)if(i%4<3)q[i]=255*(q[i]/255)**(1/light);x.putImageData(d,0,0)}
    const r=await new Promise((ok,no)=>{answer=ok;h.send({image:c}).catch(no)}),lm=r.multiHandLandmarks?.[0]
    if(lm)found.push(lm.map(p=>{const X=p.x*S-S/2,Y=p.y*S-S/2;return[(X*Math.cos(a)+Y*Math.sin(a)+w/2)/k,(-X*Math.sin(a)+Y*Math.cos(a)+ht/2)/k]}))
    if(found.length>6){const g=agree(found);if(g.n>5)return g.lm}
  }
  if(found.length)return agree(found).lm
  return tries===TRIES?landmarks(img,TURNED):null
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// The finder is only roughly right about fingertips, so follow each finger's edges in the photo itself.
function trace(img,lm){
  const k=260/dist(lm[0],lm[9]),[c,x]=canvas(img.width*k,img.height*k);x.filter='blur(1.2px)';x.drawImage(img,0,0,c.width,c.height)
  const W=c.width,H=c.height,px=x.getImageData(0,0,W,H).data,P=lm.map(p=>[p[0]*k,p[1]*k])
  // compare colour more than brightness, since light falls unevenly over a hand
  const at=(X,Y)=>{X=Math.round(X);Y=Math.round(Y);if(X<0||Y<0||X>=W||Y>=H)return null;const i=(Y*W+X)*4,l=(px[i]+px[i+1]+px[i+2])/3;return[(px[i]-l)/(l+25)*150,(px[i+1]-l)/(l+25)*150,(px[i+2]-l)/(l+25)*150,Math.log(l+12)*26]}
  const off=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2],a[3]-b[3])
  // skin from the back of the hand, to tell when a fingertip guess has landed beside its finger
  let palm=[];for(const [a,b] of [[0,5],[0,9],[0,13],[0,17],[5,9],[9,13],[13,17],[5,17]])for(let q=.25;q<.95;q+=.1){const s=at(P[a][0]+(P[b][0]-P[a][0])*q,P[a][1]+(P[b][1]-P[a][1])*q);if(s)palm.push(s)}
  if(palm.length){const m=[0,1,2,3].map(i=>median(palm.map(s=>s[i])));palm=palm.filter(s=>off(s,m)<26)}
  const isSkin=(X,Y)=>{const f=at(X,Y);return!!f&&palm.some(s=>off(s,f)<13)}
  const res=FINGERS.map(([t,j])=>{
    let T=P[t],D=P[j];const M=P[j-1],R=dist(T,M),side=[-(T[1]-M[1])/R,(T[0]-M[0])/R]
    let best=0,top=-1;for(let o=-1.1;o<=1.1;o+=.1){let n=0;for(let i=0;i<10;i++){const q=.35+i*.06;for(const e of[-.09,0,.09])if(isSkin(M[0]+(T[0]-M[0])*q+side[0]*(o*q+e)*R*.6,M[1]+(T[1]-M[1])*q+side[1]*(o*q+e)*R*.6))n++}const v=n/30-Math.abs(o)*.22;if(v>top+1e-6){top=v;best=o}}
    if(Math.abs(best)>.15){const m=dist(D,M)/R;T=[T[0]+side[0]*best*R*.6,T[1]+side[1]*best*R*.6];D=[D[0]+side[0]*best*m*R*.6,D[1]+side[1]*best*m*R*.6]}
    const L=Math.max(18,dist(T,D)),far=dist(T,M),u=[(T[0]-M[0])/far,(T[1]-M[1])/far],v=[-u[1],u[0]]
    let skin=[];for(let q=0;q<9;q++)for(const o of[-3,0,3]){const f=q*.75/8,s=at(M[0]+(T[0]-M[0])*f+v[0]*o,M[1]+(T[1]-M[1])*f+v[1]*o);if(s)skin.push(s)}
    if(skin.length<6)return null
    const mid=[0,1,2,3].map(i=>median(skin.map(s=>s[i])));skin=skin.filter(s=>off(s,mid)<22)
    const on=(X,Y)=>{const f=at(X,Y);return!!f&&skin.some(s=>off(s,f)<11)}
    const reach=(X,Y,dx,dy,max,slack)=>{let m=0,miss=0;for(let z=1;z<max;z++){if(on(X+dx*z,Y+dy*z)){m=z;miss=0}else if(++miss>slack)break}return m}
    const cs=[],ws=[]
    for(let i=0;i<12;i++){const q=-.35+i*1.05/11,X=D[0]+(T[0]-D[0])*q,Y=D[1]+(T[1]-D[1])*q,a=reach(X,Y,-v[0],-v[1],L*.75,3),b=reach(X,Y,v[0],v[1],L*.75,3);if(a+b>L*.35&&a+b<L*1.25){cs.push([X+v[0]*(b-a)/2,Y+v[1]*(b-a)/2]);ws.push(a+b)}}
    if(cs.length<5)return null
    const c0=[0,1].map(i=>cs.reduce((n,p)=>n+p[i],0)/cs.length);let xx=0,xy=0,yy=0;for(const p of cs){const a=p[0]-c0[0],b=p[1]-c0[1];xx+=a*a;xy+=a*b;yy+=b*b}
    const an=.5*Math.atan2(2*xy,xx-yy);let d=[Math.cos(an),Math.sin(an)],dot=d[0]*u[0]+d[1]*u[1];if(dot<0){d=[-d[0],-d[1]];dot=-dot}if(dot<.93)d=u
    const along=p=>(p[0]-c0[0])*d[0]+(p[1]-c0[1])*d[1],st=along(D),end=st+reach(c0[0]+d[0]*st,c0[1]+d[1]*st,d[0],d[1],L*2.4,5),w=median(ws),more=end-along(T)
    if(more<-.1*L||more>.75*L)return null
    return{o:[(c0[0]+d[0]*(end+w*.06))/k,(c0[1]+d[1]*(end+w*.06))/k],u:d,w:w/k}
  })
  // a finger much wider or thinner than the rest was probably traced onto its neighbour
  const NORM=[49,41,43,40,33],m=median(res.map((r,i)=>r&&r.w/NORM[i]).filter(Boolean));return{fit:m,list:res.map((r,i)=>r&&Math.abs(r.w/NORM[i]/m-1)<.28?r:null)}
}
export async function readPhoto(file,widths){
  let img=await createImageBitmap(file,{imageOrientation:'from-image'})
  const k=Math.min(1,1800/Math.max(img.width,img.height));if(k<1){const [c,x]=canvas(img.width*k,img.height*k);x.drawImage(img,0,0,c.width,c.height);img=c}
  let lm=null,failed=''
  try{lm=await landmarks(img)}catch{failed='load'}
  if(lm){
    // stand the hand up so the fingers point to the top
    const q=Math.round(Math.atan2(lm[9][0]-lm[0][0],lm[0][1]-lm[9][1])/(Math.PI/2))
    if(q){const flip=q%2,[c,x]=canvas(flip?img.height:img.width,flip?img.width:img.height),a=-q*Math.PI/2,W=img.width/2,H=img.height/2;x.translate(c.width/2,c.height/2);x.rotate(a);x.drawImage(img,-W,-H);lm=lm.map(([X,Y])=>[(X-W)*Math.cos(a)-(Y-H)*Math.sin(a)+c.width/2,(X-W)*Math.sin(a)+(Y-H)*Math.cos(a)+c.height/2]);img=c}
  }
  // frame the hand, with room above for long nails
  const shown=lm?.slice(2),xs=shown?.map(p=>p[0]),ys=shown?.map(p=>p[1]),ratio=BOX.h/BOX.w
  let w=lm?Math.max((Math.max(...xs)-Math.min(...xs))*1.4,(Math.max(...ys)-Math.min(...ys))*1.38/ratio):Math.max(img.width,img.height/ratio),h=w*ratio
  let x0=lm?(Math.max(...xs)+Math.min(...xs)-w)/2:(img.width-w)/2,y0=lm?Math.min(...ys)-h*.17:(img.height-h)/2
  if(w<=img.width)x0=Math.max(0,Math.min(img.width-w,x0));if(h<=img.height)y0=Math.max(0,Math.min(img.height-h,y0))
  const [c,x]=canvas(1000,1000*ratio);x.filter='blur(24px)';x.drawImage(img,-60,-60,c.width+120,c.height+120);x.filter='none';x.drawImage(img,-x0*1000/w,-y0*1000/w,img.width*1000/w,img.height*1000/w)
  const src=c.toDataURL('image/jpeg',.88)
  if(!lm)return{src,places:null,failed:failed||'none'}
  const u1=BOX.w/w,at=p=>[(p[0]-x0)*u1+BOX.x,(p[1]-y0)*u1+BOX.y],pts=FINGERS.map(([t,j])=>[at(lm[t]),at(lm[j])]),len=pts.map(([t,j])=>dist(t,j)),mid=median(len.map((l,i)=>l/REF[i])),edge=trace(img,lm)
  return{src,places:pts.map(([t,j],i)=>{
    const e=edge.list[i],L=Math.max(.75*mid*REF[i],Math.min(1.25*mid*REF[i],len[i])),u=e?.u||[(t[0]-j[0])/len[i],(t[1]-j[1])/len[i]]
    const wide=e?e.w*u1*1.08:edge.fit?edge.fit*[49,41,43,40,33][i]*u1*1.08:L*WIDTH[i],[X,Y]=e?at(e.o):[t[0]+u[0]*L*BACK[i],t[1]+u[1]*L*BACK[i]]
    return{x:X,y:Y,k:wide/widths[i],a:Math.atan2(u[0],-u[1])*180/Math.PI}
  })}
}
