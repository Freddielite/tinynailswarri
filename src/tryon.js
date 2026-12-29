// Finds the fingernails in a client's photo. Everything happens on their own device.
const BOX={w:500,h:594,x:20,y:4}                    // the builder's drawing area
const FINGERS=[[4,3],[8,7],[12,11],[16,15],[20,19]]  // tip and last joint, thumb to little finger
const REF=[81,64.5,66,60,48]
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
// The finder is only roughly right about fingertips. So learn which colours are skin and which are
// background in this very photo, then slide a finger shape along each finger until it fits best.
const LONG=[1.6,1.57,1.62,1.68,1.7]   // last joint to fingertip, in finger widths
const SHARE=[.6,.67,.66,.67,.69]      // finger width against the finder's fingertip length
function trace(img,lm){
  const k=240/dist(lm[0],lm[9]),[c,x]=canvas(img.width*k,img.height*k);x.filter='blur(1px)';x.drawImage(img,0,0,c.width,c.height)
  const W=c.width,H=c.height,px=x.getImageData(0,0,W,H).data,P=lm.map(p=>[p[0]*k,p[1]*k]),N=20
  const bin=i=>{const r=px[i],g=px[i+1],b=px[i+2],l=(r+g+b)/3,q=v=>Math.max(1,Math.min(N-2,v|0));return(q(Math.sqrt(l/255)*N)*N+q((r-g)/(l+20)*13+N*.32))*N+q((g-b)/(l+20)*13+N*.32)}
  // how far a point is from the bones of the hand
  const bones=[[0,5],[0,17],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[9,10],[10,11],[11,12],[13,14],[14,15],[15,16],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17],[0,9],[0,13],[0,1]]
  const near=(X,Y)=>{let m=1e9;for(const [a,b] of bones){const A=P[a],B=P[b],dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((X-A[0])*dx+(Y-A[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(X-A[0]-dx*t,Y-A[1]-dy*t);if(d<m)m=d}return m}
  const skin=new Float32Array(N**3),back=new Float32Array(N**3);let ns=0,nb=0
  const add=(h,i)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let e=-1;e<2;e++)h[i+(a*N+b)*N+e]+=1/(1+a*a+b*b+e*e)**2}
  for(let Y=1;Y<H;Y+=3)for(let X=1;X<W;X+=3){const d=near(X,Y),i=(Y*W+X)*4;if(d<9){add(skin,bin(i));ns++}else if(d>58){add(back,bin(i));nb++}}
  const Z=new Float32Array(N**3);for(let i=0;i<Z.length;i++)Z[i]=Math.max(-2.5,Math.min(2.5,Math.log((skin[i]/(ns||1)+4e-4)/(back[i]/(nb||1)+4e-4))))
  const at=(X,Y)=>{X=Math.round(X);Y=Math.round(Y);return X<0||Y<0||X>=W||Y>=H?-1:Z[bin((Y*W+X)*4)]}
  const rgb=(X,Y)=>{X=Math.max(0,Math.min(W-1,Math.round(X)));Y=Math.max(0,Math.min(H-1,Math.round(Y)));const i=(Y*W+X)*4;return[px[i],px[i+1],px[i+2]]}
  const len=FINGERS.map(([t,j])=>dist(P[t],P[j])),unit=median(len.map((l,i)=>l/REF[i]))
  const fit=(i,w0,loose)=>{
    const [t,j]=FINGERS[i],T=P[t],D=P[j],M=P[j-1],a0=Math.atan2(T[0]-M[0],M[1]-T[1]),far=dist(D,M);let best=null
    for(let da=-.3;da<=.301;da+=.05)for(let ww=1-loose;ww<=1+loose+.01;ww+=.08){
      const a=a0+da,u=[Math.sin(a),-Math.cos(a)],v=[-u[1],u[0]],w=w0*ww
      for(let o=-.9;o<=.91;o+=.075){
        const C=[D[0]+v[0]*o*w0,D[1]+v[1]*o*w0];let n=0,sum=0
        for(let q=-Math.min(.75*far,1.5*w0);q<1.05*w0;q+=w0*.13){const X=C[0]+u[0]*q,Y=C[1]+u[1]*q,wt=q>.55*w0?.45:1;let inn=0,out=0
          for(const e of[-.42,-.28,-.14,0,.14,.28,.42])inn+=at(X+v[0]*e*w,Y+v[1]*e*w)
          for(const e of[.6,.74])out+=Math.min(1.2,at(X+v[0]*e*w,Y+v[1]*e*w))+Math.min(1.2,at(X-v[0]*e*w,Y-v[1]*e*w))
          sum+=(inn/7-out/4*.9)*wt;n+=wt}
        const score=sum/n-1.6*(ww-1)**2*4-.55*o*o-2.2*da*da
        if(!best||score>best.score)best={score,C,u,v,w}
      }
    }
    // the fingertip: the clearest change along the finger, close to where a fingertip should be
    const {C,u,v,w}=best,want=.65*(LONG[i]*w)+.35*((T[0]-C[0])*u[0]+(T[1]-C[1])*u[1]+.33*len[i]);let end=want,top=-1e9
    const band=(q,n)=>{const s=[0,0,0];let z=0;for(let m=0;m<n;m++)for(const e of[-.2,-.1,0,.1,.2]){const X=C[0]+u[0]*(q+m)+v[0]*e*w,Y=C[1]+u[1]*(q+m)+v[1]*e*w,r=rgb(X,Y);s[0]+=r[0];s[1]+=r[1];s[2]+=r[2];z+=at(X,Y)}return[s.map(a=>a/n/5),z/n/5]}
    for(let q=want-.55*w;q<=want+.55*w;q++){const [a,za]=band(q-6,5),[b,zb]=band(q+2,5),g=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/(40+(a[0]+a[1]+a[2])/6),s=Math.min(1.1,g)+.22*Math.max(-1,Math.min(3,za-zb))-3.2*((q-want)/w)**2;if(s>top){top=s;end=q}}
    return{score:best.score,o:[(C[0]+u[0]*end)/k,(C[1]+u[1]*end)/k],u,w:w/k}
  }
  const first=FINGERS.map((_,i)=>fit(i,unit*REF[i]*SHARE[i],.32)),NORM=REF.map((r,i)=>r*SHARE[i]),size=median(first.map((r,i)=>r.w*k/NORM[i]))
  return first.map((_,i)=>{
    const r=fit(i,size*NORM[i],.16);if(i)return r
    // with the hand flat a thumb rolls outwards, so its nail sits towards the outer edge
    const v=[-r.u[1],r.u[0]],out=(lm[5][0]-r.o[0])*v[0]+(lm[5][1]-r.o[1])*v[1]>0?-1:1
    return{...r,o:[r.o[0]+v[0]*out*r.w*.2-r.u[0]*r.w*.06,r.o[1]+v[1]*out*r.w*.2-r.u[1]*r.w*.06],w:r.w*.88}
  })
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
  // show the whole hand with plenty of the photo around it, and space above for extra long nails
  const bw=lm&&Math.max(...xs)-Math.min(...xs),bh=lm&&Math.max(...ys)-Math.min(...ys)
  const w=lm?Math.max(bw*1.7,bh*1.75/ratio,Math.min(img.width,img.height/ratio)*.76):Math.max(img.width,img.height/ratio),h=w*ratio
  let x0=lm?(Math.max(...xs)+Math.min(...xs)-w)/2:(img.width-w)/2,y0=lm?Math.min(...ys)-h*.27:(img.height-h)/2
  // stay inside the photo when it is big enough
  if(w<=img.width)x0=Math.max(0,Math.min(img.width-w,x0));else x0=(img.width-w)/2
  if(h<=img.height)y0=Math.max(0,Math.min(img.height-h,y0));else y0=Math.min(0,Math.max(img.height-h,y0))
  const [c,x]=canvas(1000,1000*ratio);x.filter='blur(24px)';x.drawImage(img,-60,-60,c.width+120,c.height+120);x.filter='none';x.drawImage(img,-x0*1000/w,-y0*1000/w,img.width*1000/w,img.height*1000/w)
  const src=c.toDataURL('image/jpeg',.88)
  if(!lm)return{src,places:null,failed:failed||'none'}
  const u1=BOX.w/w
  return{src,box:[x0,y0,w],places:trace(img,lm).map((e,i)=>({x:(e.o[0]-x0)*u1+BOX.x,y:(e.o[1]-y0)*u1+BOX.y,k:e.w*u1*1.12/widths[i],a:Math.atan2(e.u[0],-e.u[1])*180/Math.PI}))}
}
