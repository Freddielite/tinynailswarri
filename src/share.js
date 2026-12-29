import {cleanDesign,words} from './nails.js'
// a design as a short code for links
export const encode=S=>{const n=S.nails.map(n=>[n.color,n.design]),same=new Set(n.map(String)).size===1;return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([S.shape,S.len,S.finish,S.skin,S.base,same?[n[0]]:n])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
export const decode=code=>{try{
  if(!code||code.length>900)return null
  const [shape,len,finish,skin,base,n]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))
  return cleanDesign({shape,len,finish,skin,base,nails:[0,1,2,3,4].map(i=>{const [color,design]=n[i]||n[0];return{color,design}})})
}catch{return null}}
export const linkFor=S=>`${location.origin}/?design=${encode(S)}#build`
const load=src=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>no(new Error('picture'));i.src=src})
const inline=async url=>{if(url.startsWith('data:'))return url;const b=await (await fetch(url)).blob();return new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)})}
// a 4:5 picture with the design, its name and the salon's address
export async function picture(svg,S,site){
  const s=svg.cloneNode(true);s.querySelectorAll('.ring,#bar').forEach(e=>e.remove())
  s.querySelector('#set')?.removeAttribute('clip-path')
  const imgs=[...s.querySelectorAll('#skins image')];imgs.slice(0,-1).forEach(e=>e.remove());const last=imgs.at(-1);last?.setAttribute('href',await inline(last.getAttribute('href')))
  s.querySelectorAll('.coat:not(:last-of-type)').forEach(e=>e.nextElementSibling?.classList.contains('coat')&&e.remove())
  s.setAttribute('xmlns','http://www.w3.org/2000/svg');s.setAttribute('width',1000);s.setAttribute('height',1188);s.removeAttribute('style')
  const hand=await load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s)))
  await Promise.all(['500 60px "Bodoni Moda"','600 34px Figtree'].map(f=>document.fonts.load(f).catch(()=>{})))
  const c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=1080,H=c.height=1350,t=site.theme
  x.fillStyle=t.red;x.fillRect(0,0,W,H)
  const L=130,R=W-130,T=70,B=1010,r=(R-L)/2;x.save();x.beginPath();x.moveTo(L,B-30);x.lineTo(L,T+r*.82);x.bezierCurveTo(L,T+r*.2,L+r*.4,T,L+r,T);x.bezierCurveTo(R-r*.4,T,R,T+r*.2,R,T+r*.82);x.lineTo(R,B-30);x.quadraticCurveTo(R,B,R-30,B);x.lineTo(L+30,B);x.quadraticCurveTo(L,B,L,B-30);x.closePath();x.clip()
  const g=x.createRadialGradient(W*.42,300,40,W*.5,500,720);g.addColorStop(0,'#fff');g.addColorStop(1,t.mint);x.fillStyle=g;x.fillRect(L,T,R-L,B-T)
  const hw=R-L,hh=hw*1.188;x.drawImage(hand,L,B-hh,hw,hh);x.restore()
  x.fillStyle=t.blush;x.textAlign='center';x.font='500 58px "Bodoni Moda",serif'
  const lines=[''];for(const w of words(S).split(' ')){const n=lines.length-1,q=(lines[n]+' '+w).trim();x.measureText(q).width>880&&lines[n]?lines.push(w):lines[n]=q}
  if(lines.length>2){lines.length=2;lines[1]=lines[1].replace(/,?\s*\S*$/,'')+'…'}
  lines.forEach((l,i)=>x.fillText(l,W/2,(lines.length>1?1090:1122)+i*64))
  x.font='600 32px Figtree,sans-serif';x.textAlign='right';x.fillText(location.host,W-130,1288)
  try{const i=await load(site.logo),h=92,w=h*i.width/i.height,o=document.createElement('canvas');o.width=w*2;o.height=h*2;const y=o.getContext('2d');y.drawImage(i,0,0,w*2,h*2);y.globalCompositeOperation='source-in';y.fillStyle=t.blush;y.fillRect(0,0,w*2,h*2);x.drawImage(o,130,1226,w,h)}catch{}
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('picture')),'image/jpeg',.92))
}
