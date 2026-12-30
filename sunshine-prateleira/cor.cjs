// Grade the original studio lighting separately from the glass reflections and screenprints.
const clamp=x=>Math.min(Math.max(x,0),1);
const s=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const logo=new Uint32Array(1<<24),plate=new Uint32Array(1<<24)
const lim=x=>Math.min(255,Math.max(0,Math.round(x)))
const pack=(r,g,b)=> (255<<24)|(lim(b)<<16)|(lim(g)<<8)|lim(r)
// RGB médio da prateleira (00:03 e 00:14,85). Pontos da curva do cenário.
const guide=[
 [0, 0,0,0],[24, 44,7,1],[49, 82,18,1],[80, 122,30,1],
 [101,144,38,1],[130,162,48,1],[173,186,64,1],[209,209,79,6],[255,245,125,50]
]
function tone(r,g,b) {
 let n=1
 while(guide[n][0]<r)n++
 const a=guide[n-1],z=guide[n],p=(r-a[0])/(z[0]-a[0])
 const R=a[1]+p*(z[1]-a[1])
 const G=a[2]+p*(z[2]-a[2])+.24*(g-.000835*r*r)
 const B=a[3]+p*(z[3]-a[3])+.55*b
 return pack(R,G,B)
}
function glass(r,g,b) {
 // Refletir a luz do móvel no vidro, mantendo os brilhos e o contorno da alça.
 const w=(1-s(48,198,b))*s(0,46,r)*s(0,62,r-b)
 const shade=1-s(60,211,r)
 return pack(r+(7+24*shade)*w, g+(13+6*shade)*w, b+(6+3*shade)*w)
}
function mix(c,d,j){
 return pack((c&255)*(1-j)+(d&255)*j,((c>>8)&255)*(1-j)+((d>>8)&255)*j,((c>>16)&255)*(1-j)+((d>>16)&255)*j)
}
function prateleira(ctx,w,h,m){
 let src=ctx.getImageData(0,0,w,h), rgba=new Uint32Array(src.data.buffer,src.data.byteOffset,w*h);
 for(let i=0;i<rgba.length;i++){
  const rgb=rgba[i]&0xffffff, r=rgb&255, g=(rgb>>8)&255, b=rgb>>16
  const bg=plate[rgb]||(plate[rgb]=tone(r,g,b))
  if(!m||!m[i*4]){rgba[i]=bg;continue}
  const c=logo[rgb]||(logo[rgb]=glass(r,g,b))
  const k=m[i*4]/255,print=m[i*4+1]/255
  let p=k>.996?c:mix(bg,c,k)
  if(print>0)p=mix(p,rgb,Math.min(1,1.1*print))
  rgba[i]=p;
 }
 ctx.putImageData(src,0,0);
}
module.exports=prateleira
