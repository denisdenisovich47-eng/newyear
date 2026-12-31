'use strict';
const get = id => document.getElementById(id);
const letter = get('letter'), cover = get('cover'), ending = get('ending');
const music = document.querySelector('.music'), audio = get('melody');
const letterMusic = music.cloneNode(true);
letter.querySelector('article').prepend(letterMusic);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const vertical = matchMedia('(max-aspect-ratio: 1/1)');

get('open').onclick = () => {
  letter.showModal();
  letter.scrollTop = 0;
};
document.querySelector('.close').onclick = () => letter.close();
letter.addEventListener('click',e=>{if(e.target===letter) letter.close()});
const portrait=get('portrait');
portrait.append(get('snapshot').querySelector('img').cloneNode());
get('snapshot').onclick=()=>portrait.showModal();
portrait.onclick=()=>portrait.close();
get('wish').onclick=()=>{
  letter.close();
  cover.hidden=true;
  ending.hidden=false;
  get('result').focus({preventScroll:true});
  celebrate();
};
get('star').onclick=celebrate;
get('again').onclick=()=>{
  ending.hidden=true;
  cover.hidden=false;
  get('open').focus({preventScroll:true});
  clearShow();
};
audio.volume=.55;
music.onclick=letterMusic.onclick=async()=>{
  if (!audio.paused) {audio.pause();return}
  try {await audio.play()} catch {
    for(const button of [music,letterMusic]){
      button.title='Не удалось включить музыку';
      button.setAttribute('aria-label',button.title);
    }
  }
};
function syncSound(){
  for(const button of [music,letterMusic]){
    button.setAttribute('aria-pressed',String(!audio.paused));
    button.title=audio.paused?'Включить музыку':'Выключить музыку';
    button.setAttribute('aria-label',button.title);
  }
}
audio.onplay=audio.onpause=syncSound;

// Positions on the two illustrations, in percentages.
const winterLights=[[1.4,2.7],[1.7,7.1],[11.6,1.4],[17.7,1.1],[1.2,17.1],[5.1,24.3],[9.8,26.3],[2.2,42],[1.9,48.6],[12.5,46.6],[85.7,3.1],[92.6,5.1],[97.4,3.7],[99.4,9.8],[92.8,18.6],[86.9,24.2],[89.1,26.4],[98.6,29.3],[97.5,40.7],[99,52.6],[95.7,73.4],[71,78],[74.5,78],[60.3,79.6],[81.3,68.2],[57,75],[32,79]];
const portraitLights=[[3.1,3.8],[9.9,1.9],[6.7,10.1],[11,13],[15.9,8.1],[17.1,2.8],[22.4,3.8],[97.2,2.1],[88,1.4],[85,4.1],[85.4,10.9],[91.3,15.3],[97.4,14.1],[57,83.7],[66.7,82.1],[74,81.4],[83,80.5],[92.3,76.2],[40,82.9]];
const canvas=get('weather'),ctx=canvas.getContext('2d');
const TAU=Math.PI*2, rand=Math.random;
let w,h,flakes=[],lights=[],particles=[],timers=[],frame,last=0,wind=0,goal=0;
const glow=document.createElement('canvas');
glow.width=glow.height=96;
const g=glow.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48);
for (const [at,color] of [[0,'#fff'],[.09,'#fffde4'],[.24,'#ffdd78a6'],[.6,'#ffaf3038'],[1,'#ffc74200']]) grad.addColorStop(at,color);
g.fillStyle=grad;
g.fillRect(0,0,96,96);
function resize(){
  const ratio=Math.min(2,devicePixelRatio||1);
  w=canvas.clientWidth;h=canvas.clientHeight;
  canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
  const bgW=vertical.matches?(w*1.5<h?w*1.05:w):Math.min(w*1.08,Math.max(w,h*1.51));
  const bgH=vertical.matches?Math.min(h,1.5*w):Math.min(h*1.11,Math.max(h,w*.51));
  lights=(vertical.matches?portraitLights:winterLights).map(([x,y])=>[
    w*.5+(x/100-.5)*bgW,
    bgH*y/100+(h-bgH)*(vertical.matches?(y>50?1:0):.5)
  ]);
  flakes=Array.from({length:Math.min(360,Math.ceil(w*h/5200)+38)},()=>{
    const z=rand()**2;
    return {x:rand()*w,y:rand()*h,a:rand()*TAU,r:.65+z*2.65,v:14+z*46};
  });
  draw(0,0);
}
function star(x,y,r){
  ctx.beginPath();
  ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r*.76,y);
  ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r*.76,y);
  ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill();
}
function draw(t,dt){
  ctx.clearRect(0,0,w,h);
  wind+=(goal-wind)*dt*1.7;
  ctx.globalCompositeOperation='lighter';
  lights.forEach(([x,y],i)=>{
    const k=.5+.5*Math.sin(t*1.77+i*3.8+Math.cos(t+i));
    const s=Math.max(10,Math.min(w,h)*.032)*(1+k*.55);
    ctx.globalAlpha=.12+.57*k;
    ctx.drawImage(glow,x-s,y-s,s*2,s*2);
    if(k>.77){ctx.fillStyle='white';star(x,y,s*(k-.77)*1.85)}
  });
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#fff';
  for(const f of flakes){
    f.y+=f.v*dt;
    f.x+=dt*(f.v*.3*Math.cos(f.a+t*.6)+5+wind*f.r);
    if(f.y>h+6){f.y=-5;f.x=rand()*w}
    if(f.x>w+5)f.x=-4;
    if(f.x< -5)f.x=w+4;
    ctx.globalAlpha=.53+.28*Math.sin(f.a+t*1.3);
    if(f.r>2.85){ctx.globalAlpha*=.22;ctx.beginPath();ctx.arc(f.x,f.y,f.r*1.7,0,TAU);ctx.fill();ctx.globalAlpha*=3}
    ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,TAU);ctx.fill();
  }
  for(const p of particles){
    p.age+=dt;
    if(p.age>p.life)continue;
    const k=1-p.age/p.life, x=p.x, y=p.y;
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    p.vx*=Math.exp(-dt*1.8);p.vy=p.vy*Math.exp(-dt*1.8)+dt*64;
    ctx.globalAlpha=Math.min(1,k*2);
    ctx.fillStyle=ctx.strokeStyle=p.color;
    ctx.lineWidth=p.r*k;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(p.x+p.vx*.04,p.y+p.vy*.04);ctx.stroke();
    if(p.star)star(x,y,p.r*k*(2.6+Math.sin(t*17+p.vx)));
  }
  ctx.globalAlpha=1;
  particles=particles.filter(p=>p.age<p.life);
}
function burst(x,y,size,count){
  if(reduced.matches)return;
  for(let i=0;i<count;i++){
    const a=TAU*i/count, v=size*(.42+rand()*.65);
    particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-size*.09,age:0,life:1+rand()*1.6,r:1+rand()*2.2,star:rand()<.4,color:['#c58b27','#fff','#fffcdb','#e39d33','#d85340'][i%5]});
  }
}
function clearShow(){timers.forEach(clearTimeout);timers=[];particles=[]}
function celebrate(){
  clearShow();
  if(reduced.matches)return;
  const size=Math.min(w,h)*.43;
  [[.22,.24],[.77,.19],[.49,.13],[.87,.45],[.13,.46],[.31,.18],[.71,.26]].forEach(([x,y],i)=>{
    timers.push(setTimeout(()=>burst(w*x,h*y,size,78),240+i*430));
  });
}
function animate(t){
  const dt=Math.min(.045,(t-last)/1000);
  if(dt>.015){draw(t/1000,dt);last=t}
  frame=requestAnimationFrame(animate);
}
function start(){
  cancelAnimationFrame(frame);
  if(reduced.matches)clearShow();
  resize();
  if(!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate);
}
addEventListener('pointermove',e=>{goal=(e.clientX/w-.5)*14},{passive:true});
addEventListener('click',e=>{
  if(!letter.open&&!e.target.closest('button,dialog'))burst(e.clientX,e.clientY,95,20);
});
addEventListener('resize',resize);
document.addEventListener('visibilitychange',start);
reduced.addEventListener('change',start);
start();

