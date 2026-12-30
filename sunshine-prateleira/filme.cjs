const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas')
const fs=require('fs')
process.chdir(__dirname)
fs.mkdirSync('testes',{recursive:true})
const W=1080,H=1920,cv=createCanvas(W,H),c=cv.getContext('2d')
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t),S=(t,a,b)=>smooth((t-a)/(b-a))
const step=x=>('00'+x).slice(-3)
const gold='#ffbe3f',cream='#fff2d7'
const spark=new Path2D('M0 -1 Q.08 -.09 .8 0 Q.08 .09 0 1 Q-.08 .09 -.8 0 Q-.08 -.09 0 -1')
function star(x,y,r,color,a){c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);c.fillStyle=color;c.fill(spark);c.restore()}
function sparkle(t,x,y,r){
 if(t<0||t>=1)return
 star(x,y,r*Math.sin(t*Math.PI),cream,t*1.3);star(x+r*.79,y-r*.45,r*.34*Math.sin(t*Math.PI),gold,t*.76)
}
const {spawn}=require('child_process'),{once}=require('events')
async function get(frame){
 let src
 if(frame<72||(frame>=120&&frame<156))src='renders/cenas/'+step(frame)+'.png'
 else{
 let i=frame<120?32+(frame-72)/2:66+(frame-156)/2
 src=(Number.isInteger(i)?'renders/giros/':'renders/intermedios/')+step(Math.floor(i))+'.jpg'
 }
 if(!fs.existsSync(src))throw Error('Quadro ausente em '+src+'. Rode preparar.sh primeiro.')
 return loadImage(src)
}
const prateleira=require('./cor.cjs')
const mc=createCanvas(W,H).getContext('2d')
mc.imageSmoothingQuality='high'
async function vidro(f){
 if(f>=185)return null
 const file='renders/mascaras/'+step(f)+'.png'
 mc.drawImage(await loadImage(file),0,0,W,H)
 return mc.getImageData(0,0,W,H).data
}
async function main(){
 const mark=await loadImage('arte/assinatura.png')
 const over=createCanvas(W,H),oc=over.getContext('2d')
 oc.imageSmoothingQuality='high'

 oc.drawImage(await loadImage('renders/quadros/287.png'),0,0,W,H)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(process.argv.includes('--prova')){
  const frames=[0,32,55,100,130,164,184,192,220]
  for(const f of frames){
   c.drawImage(await get(f),0,0,W,H)
   prateleira(c,W,H,await vidro(f))
   if(f>=72)c.drawImage(await loadImage('renders/quadros/'+step(f)+'.png'),0,0,W,H)
   if(f<60||f>=218)c.drawImage(mark,540-195.5,328-195.5*mark.height/mark.width,391,391*mark.height/mark.width)
   fs.writeFileSync('testes/f'+f+'.jpg',cv.toBuffer('image/jpeg',95))
  }
  return
 }
 const encoder=spawn('ffmpeg',['-v','error','-nostdin','-y','-f','rawvideo','-video_size','1080x1920','-pixel_format','rgba','-framerate','24','-i','pipe:0','-an','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p','-threads','5','-c:v','libx264','-crf','15','-preset','fast','-colorspace','bt709','-color_trc','unknown','-color_primaries','unknown','-force_key_frames','10.416666667,12','-video_track_timescale','24000','renders/fecho.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 let base
 for(let f=0;f<288;f++){
  if(f<=220){
   base=await get(f)
   c.drawImage(base,0,0,W,H)
   prateleira(c,W,H,await vidro(f))
   if(f>=72)c.drawImage(await loadImage('renders/quadros/'+step(f)+'.png'),0,0,W,H)
   if(f===220){
    const save=createCanvas(W,H)
    save.getContext('2d').drawImage(cv,0,0)
    base=save
   }
  }else{
   const a=S(f,210,296),q=S(220,210,296),m=(3.87-.26*q-.18)/(3.87-.26*a-.18)
   const factor=(3.87-.26*S(131,93,138)-.18)/(3.87-.26*a-.18)
   c.save()
   c.translate(540,960)
   c.drawImage(base,-W*m/2,-H*m/2,W*m,H*m)
   c.globalAlpha=S(f,220,229)
   c.beginPath();c.arc(0,0,514*factor,0,2*Math.PI);c.clip()
   c.drawImage(over,-W*factor/2,-H*factor/2,W*factor,H*factor)
   c.restore()
  }
  const apr=1-S(f,57,76)+S(f,210,228)
  c.save()
  if(apr>0){
   c.globalAlpha=Math.min(1,apr)
   const w=391,h=w*mark.height/mark.width
   c.shadowColor='#4c100048';c.shadowBlur=22;c.shadowOffsetY=4
   c.drawImage(mark,540-w/2,328-h/2,w,h)
  }
  c.restore()
  sparkle(f/16,146,492,41)
  sparkle((f-18)/17,849,479,28)
  sparkle((f-40)/18,752,880,37)
  sparkle((f-113)/18,927,629,35)
  sparkle((f-210)/17,908,666,36)
  sparkle((f-232)/19,128,1175,31)
  sparkle((f-258)/18,756,1376,26)
  if(!encoder.stdin.write(Buffer.from(cv.data())))await once(encoder.stdin,'drain')
  if(f%24===0)console.log('Quadro',f)
 }
 for(let f=1;f<=48;f++){
  const a=S(287+f,210,296),q=S(220,210,296)

  const factor=(3.87-.26*S(131,93,138)-.18)/(3.87-.26*a-.18)
  const fade=S(f,0,12),drop=S(f,0,15)
  const bg=c.createRadialGradient(500,860,45,520,905,1180)
  bg.addColorStop(0,'#ba4000');bg.addColorStop(.45,'#9f3000');bg.addColorStop(1,'#5c1400')
  c.fillStyle=bg;c.fillRect(0,0,W,H)
  if(f<12){
   c.save();c.globalAlpha=1-fade
   const bg0=c.createLinearGradient(0,0,0,H)
   bg0.addColorStop(0,'#a83300');bg0.addColorStop(.45,'#8e2500');bg0.addColorStop(1,'#581200')
   c.fillStyle=bg0;c.fillRect(0,0,W,H)
   c.restore()
  }
  if(f<15){
   c.save();c.translate(540,960+1586*drop);c.rotate(.045*drop)
   c.beginPath();c.arc(0,0,503*factor,0,2*Math.PI)
   c.fillStyle='#621302';c.shadowColor='#34080072';c.shadowOffsetY=29;c.shadowBlur=51;c.fill();c.shadowColor='transparent'
   c.clip()
   c.drawImage(over,-W*factor/2,-H*factor/2,W*factor,H*factor)
   c.restore()
  }
  const move=S(f,1,14),settle=S(f,14,21)
  const w=391+(920-391)*move-18*settle,h=w*mark.height/mark.width
  const y=328+645*move-13*settle
  c.save();c.shadowColor='#4c100048';c.shadowBlur=22;c.shadowOffsetY=4
  c.drawImage(mark,540-w/2,y-h/2,w,h);c.restore()
  sparkle((f-11)/14,855,831,37)
  sparkle((f-16)/13,191,1069,23)
  if(!encoder.stdin.write(Buffer.from(cv.data())))await once(encoder.stdin,'drain')
 }
 encoder.stdin.end()
 const [code]=await done
 if(code)throw Error('ffmpeg '+code)
}
main().catch(e=>{console.error(e);process.exit(1)})
