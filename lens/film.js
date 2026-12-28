const introDuration = 2.4;
const film = gsap.timeline({defaults:{ease:'power3.out',duration:.44}});
const list = gsap.utils.toArray;
const slides = list('section');
const stops = [...list('video').map(el=>Number(el.dataset.start)-introDuration),29.2];
const purple = '#7143d2';

film.from('#phone',{x:80,rotation:5,scale:.88,duration:.76},0);
film.from('.halo',{opacity:.2,scale:.72,duration:1},0);
film.from('section:first-child h1',{y:35,duration:.55},0);

// Os instantes são os quadros de troca de valor na captura a 30 fps.
const values = list('em');
[0,42,72,98,126].forEach((frame,i)=>{
  film.from(values[i],{opacity:0,y:20,duration:.2},frame/30);
  film.to(values[i],{opacity:0,y:-20,duration:.13},[42,72,98,126,152][i]/30-.13);
});
film.fromTo(slides[0].querySelector('p'),{y:20},{autoAlpha:1,y:0},5.06);

stops.slice(1).forEach((at,i)=>{
  film.to(slides[i],{autoAlpha:0,y:-35,duration:.22,ease:'power2.in'},at-.22)
      .fromTo(slides[i+1],{y:46},{autoAlpha:1,y:0},at)
      .from(slides[i+1].querySelector('p'),{y:24,opacity:0},at+.15);
  if(i===5) return;
  const legend = list('#legend>div')[i];
  // Um rótulo por vez. O segundo entra quando a régua passa pelo centro.
  Array.from(legend.children).forEach((label,index)=>{
    const start = at + 2.2 * index;
    film.fromTo(label,{y:88,autoAlpha:0},
      {y:0,autoAlpha:1,duration:.32,ease:'power3.out'},start)
      .to(label,{y:-60,autoAlpha:0,duration:.26,ease:'power2.in'},start+1.91);
  });
  film.to(list('footer i')[i+1],{backgroundColor:purple},at)
      .set(legend,{autoAlpha:1},at)
      .set(legend,{autoAlpha:0},at+4.4)
      .to('#phone',{scale:1.036,ease:'sine.inOut',duration:1.9},at)
      .to('#phone',{scale:1,ease:'sine.inOut',duration:1},at+3.4);
  if (legend.classList.contains('residual')) return;
  film.fromTo('.divider',{x:-1.5},{x:414.5,ease:'sine.inOut',duration:2.4,immediateRender:false},at+1)
      .to('.divider',{autoAlpha:1,duration:.15},at+1.12)
      .to('.divider',{autoAlpha:0,duration:.15},at+3.1);
});
film.set('.home',{backgroundColor:'#fff'},7.2)
    .set('#logo',{autoAlpha:1},29.2)
    .from('#logo img',{scale:.23,rotation:-14,duration:.68,ease:'back.out(1.5)'},29.2)
    .to('#phone',{rotation:4,scale:.94,duration:1},29.2)
    .to('footer',{opacity:0},29.2)
    .to('#lens',{opacity:0,duration:.38},31.62);
window.__timelines=window.__timelines||{};
const master = gsap.timeline({paused:true});
master.from('#intro div:first-child',{scale:.89,duration:.6,ease:'power3.out'},0)
      .from('#intro div:last-child',{y:68,opacity:0,duration:.6,ease:'power3.out'},.28)
      .to('#intro div',{y:-72,opacity:0,stagger:.06,duration:.32,ease:'power2.in'},1.94)
      .to('#intro',{autoAlpha:0,duration:.26},2.14)
      .set('#copy',{autoAlpha:1},introDuration)
      .add(film,introDuration);
window.__timelines.lens=master;
