'use strict';
const $=s=>document.querySelector(s),stage=$('#stage');let timers=[],ac,out,music,noise,muted=false,loops=[],raf;
const later=(f,ms)=>timers.push(setTimeout(f,ms)),every=(f,ms)=>loops.push(setInterval(f,ms));
function audio(){if(ac){ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=muted?0:1;out.connect(ac.destination);music=ac.createGain();music.connect(out);
noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);noise.getChannelData(0).forEach((_,i,d)=>d[i]=Math.random()*2-1)}
function env(node,vol,dur,at,dest){const g=ac.createGain(),t=ac.currentTime+at;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(dur*.2,.4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);node.connect(g).connect(dest||out);node.start(t);node.stop(t+dur)}
function tone(f,dur,vol=.1,at=0,type='sine',dest){if(!ac)return;const o=ac.createOscillator();o.type=type;o.frequency.value=f;env(o,vol,dur,at,dest)}
function hiss(f,dur,vol=.1,at=0){if(!ac)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=noise;s.loop=true;q.type='bandpass';q.frequency.value=f;s.connect(q);const g=ac.createGain();q.connect(g);const t=ac.currentTime+at;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(out);s.start(t);s.stop(t+dur)}
const whistle=()=>[392,466,587].forEach(f=>tone(f,2,.05,0,'triangle'));
const click=()=>hiss(2500,.04,.15),thud=()=>{tone(80,.25,.3);hiss(600,.12,.2)};
let score=false,beat=0;
function startMusic(){if(score)return;score=true;const ch=[[146,220,349],[116,233,293],[130,196,329],[110,220,277]];
const play=()=>{const c=ch[beat++%4];c.forEach(f=>tone(f,5,.035,0,'triangle',music));[0,1,2,1].forEach((n,i)=>tone(c[n]*2,1.4,.025,i*1.1,'sine',music))};play();setInterval(()=>{if(!document.hidden)play()},4600)}
const wheels=()=>every(()=>[0,.16,.55,.71].forEach(t=>hiss(180,.12,.25,t)),1300);
const vol=v=>music&&music.gain.setTargetAtTime(v,ac.currentTime,.8);
$('#mute').onclick=e=>{muted=!muted;audio();out.gain.value=muted?0:1;song.muted=muted;if(muted)window.speechSynthesis?.cancel();e.target.textContent=muted?'Sound off':'Sound on'};
document.addEventListener('visibilitychange',()=>ac&&(document.hidden?ac.suspend():ac.resume()));
let bye=()=>{},told=false,note;
const song=new Audio('assets/audio/mr-snow.mp3'),sb=$('#song');song.loop=true;song.preload='auto';song.volume=1;
song.volume=.5;const fixedVolume=song.volume!==.5;song.volume=1;let held=false;
const duck=on=>{if(!fixedVolume){song.volume=on?.08:1;return}if(on&&!song.paused){held=true;song.pause()}else if(!on&&held){held=false;song.play().catch(()=>{})}};
const label=()=>sb.textContent=song.paused?'Play Mr Snow':'Stop Mr Snow';
sb.onclick=()=>{if(!song.paused){song.pause();return}song.muted=muted;if(song.error)song.load();song.play().catch(()=>sb.textContent='Add mr-snow.mp3')};
song.onplay=song.onpause=label;
let resume=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=!song.paused;song.pause()}else if(resume)song.play().catch(()=>{})});
function clear(){document.querySelector('.party')?.remove();bye();bye=()=>{};timers.forEach(clearTimeout);loops.forEach(clearInterval);timers=[];loops=[];cancelAnimationFrame(raf);const c=$('#fx');c.getContext('2d').clearRect(0,0,c.width,c.height)}
function scene(cls,html){stage.innerHTML=`<section class="sc ${cls}">${html}</section>`;return stage.firstChild}
function go(fn){const v=$('#veil');v.classList.add('on');hiss(300,.7,.15);setTimeout(()=>{clear();fn();v.classList.remove('on')},750)}
const btn=(s,t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{b.disabled=true;audio();f()};s.append(b);return b};

const PIP='<svg class="pip" viewBox="0 0 80 100" aria-hidden="true"><ellipse cx="30" cy="94" rx="11" ry="5" fill="#e0983f"/><ellipse cx="52" cy="94" rx="11" ry="5" fill="#e0983f"/><path class="wing" d="M62 52q20 6 14 28q-12-6-18-16" fill="#1d2733"/><path d="M18 52q-16 10-12 30q12-6 16-18" fill="#1d2733"/><ellipse cx="40" cy="58" rx="27" ry="36" fill="#1d2733"/><ellipse cx="40" cy="66" rx="19" ry="26" fill="#fff5e6"/><g class="eyes"><circle cx="31" cy="42" r="6" fill="#fff"/><circle cx="49" cy="42" r="6" fill="#fff"/><circle cx="32" cy="43" r="3"/><circle cx="48" cy="43" r="3"/></g><path class="beak" d="M33 51h14l-7 11z" fill="#e0983f"/><circle cx="23" cy="53" r="4" fill="#e7a0b0"/><circle cx="57" cy="53" r="4" fill="#e7a0b0"/><path d="M20 27q20-20 40 0z" fill="#5a1622"/><path d="M18 27h44v6H18z" fill="#c29b52"/></svg>';
function buddy(text,mood=''){const d=document.createElement('div');d.className='buddy '+mood;d.innerHTML=PIP+'<p class="cloud"></p>';d.querySelector('p').innerHTML=text;return d}
function type(el,text,done){const c=[...text];let i=0;el.textContent='';const step=()=>{el.textContent+=c[i++];if(i%3==0)click();if(i<c.length)later(step,45);else done?.()};step()}
function party(){const d=document.createElement('div');d.className='party';d.innerHTML='<div class="year">'+[...'2027'].map((n,i)=>`<b style="animation-delay:${i*.18}s">${n}</b>`).join('')+'</div>'+Array.from({length:navigator.hardwareConcurrency<5?50:90},(_,i)=>`<i style="--x:${Math.random()*100-50}vw;--y:${-35-Math.random()*60}vh;left:${i%2?100:0}%;background:${['#ffd36b','#ff7fa8','#7fd6ff','#b9f27c','#fff'][i%5]};animation-delay:${Math.random()*2.5}s"></i>`).join('');document.body.append(d)}
function invite(){$('#rose')?.remove();said=0;vol(1);const s=scene('invite',`<div class="ticket"><h1>THE MIDNIGHT EXPRESS</h1>${[['PASSENGER','SAFIYYAH'],['DEPARTURE','31 DECEMBER 2026'],['DESTINATION','2027'],['CLASS','FIRST CLASS'],['TRAIN NO','00127']].map(r=>`<p><span>${r[0]}</span><span>${r[1]}</span></p>`).join('')}</div><p class="say">Your first journey of 2027.<br>Some journeys begin without knowing exactly where they lead.</p>`);
btn(s,'Accept your ticket',()=>{whistle();click();startMusic();song.muted=muted;song.play().catch(()=>{});$('.ticket').classList.add('fold');later(()=>go(station),900)})}

function flap(row,text){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';text=text.padEnd(18).slice(0,18);row.innerHTML='<b></b>'.repeat(18);[...row.children].forEach((c,i)=>{let n=5+i;const t=setInterval(()=>{c.textContent=n--?A[Math.random()*36|0]:text[i];if(i%6==0)click();if(n<0){clearInterval(t)}},70);loops.push(t)})}
function station(){const s=scene('station',`<div class="clock"></div><div class="board" aria-live="polite"><div></div><div></div><div></div><div></div></div><p class="say" id="pa"></p><div class="train"><div class="door"><i></i></div></div><div class="steam"></div>`);
const rows=[...s.querySelectorAll('.board div')],set=a=>a.forEach((t,i)=>flap(rows[i],t));hiss(400,6,.06);
set(['VIENNA      DELAYED','LISBON     BOARDING','NOWHERE IN A HURRY','TEATIME     ON TIME']);
later(()=>set(['TRAIN 00127','DESTINATION: 2027','PASSENGER SAFIYYAH','STATUS: ON TIME']),3000);
later(()=>{type($('#pa'),'Passengers for the Midnight Express, please make your way to the Platform to 2027.',()=>{$('#pa').after(buddy('it might sound little childish but it would be fun?😅','laugh'));btn(s,'Board the train',()=>{whistle();wheelsBrief();const t=$('.train');t.classList.add('in');later(()=>{t.classList.add('open');thud();hiss(3000,2,.1)},3600);later(()=>{t.classList.add('enter');go(boarding)},5200)})})},4800)}
const wheelsBrief=()=>{for(let i=0;i<10;i++)hiss(180,.15,.25,i*.25+i*i*.015)};

function boarding(){const s=scene('cabin',`<h2>The conductor</h2><div class="cond" role="img" aria-label="Silhouette of a train conductor"></div><p class="say" aria-live="polite"></p>`);
later(()=>{thud();type(s.querySelector('.say'),'Conductor validated the ticket😝. Journey to 2027 is about to begin😋',()=>later(()=>go(windowSeat),3000))},900)}

const MEMORIES=['Feb 2','Feb 15','Feb 27','April 9','April 24','May 6','June 7','June 13','September 4','September 10','Dec 15'].map(d=>({date:d,src:`assets/recap/${d}/video.mp4`}));
const AT=[.4,.7,1,1.2,1.4,1.8,2,2.3,3,3.1,4];
/* sky, horizon, far hill, ground, leaves, snow, flowers, falling leaves : winter, spring, summer, autumn, winter */
const K=[['#40586f','#b9cbd8','#8d9fb0','#dfe7ec','#dfe7ec',1,0,0],['#6f9fc0','#f4ddb8','#6c8a72','#5f8a45','#76a84e',0,1,0],['#4a8fc4','#ffd98a','#557a4c','#8a9a35','#3f7a34',0,.4,0],['#7a6a86','#f0a85c','#7d5c48','#8a6a2e','#d0801f',0,0,1],['#27364f','#93a7bd','#6d7f95','#cfd9e2','#cfd9e2',1,0,0]];
const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-f)+parseInt(b.substr(i,2),16)*f).toString(16).padStart(2,'0')).join('');
function scenery(x,W,H,t,dist,now){const i=Math.min(t|0,3),f=t-i,c=j=>mix(K[i][j],K[i+1][j],f),m=j=>K[i][j]*(1-f)+K[i+1][j]*f;
const g=x.createLinearGradient(0,0,0,H*.7);g.addColorStop(0,c(0));g.addColorStop(1,c(1));x.fillStyle=g;x.fillRect(0,0,W,H);
const dot=(a,b,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()};dot(450,90+m(5)*40,30,mix('#ffe7a8','#e8eef5',m(5)));
const hill=(y,amp,sp,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let a=0;a<=W;a+=15){const u=a+dist*sp;x.lineTo(a,y+Math.sin(u/90)*amp+Math.sin(u/37)*amp*.3)}x.lineTo(W,H);x.fill()};
hill(H-170,35,.15,c(2));hill(H-110,14,.5,c(3));
for(let k=0;k<7;k++){const a=((k*113-dist)%790+790)%790-90,b=H-100+k%3*14;x.strokeStyle='#3b281c';x.lineWidth=6;x.beginPath();x.moveTo(a,b);x.lineTo(a,b-60);x.moveTo(a,b-35);x.lineTo(a-22,b-70);x.moveTo(a,b-45);x.lineTo(a+22,b-78);x.stroke();
const leaf=1-m(5);if(leaf>.02)[[0,-75,24],[-22,-65,17],[21,-72,18]].forEach(q=>dot(a+q[0],b+q[1],q[2]*leaf,c(4)));else dot(a,b-63,5,'#fff')}
for(let k=0;k<60;k++){const a=((k*97+k*k*13-dist*1.6)%W+W)%W;if(k/60<m(6))dot(a,H-70+k*13%65,3,['#f6d5dc','#fff4c2','#c96a7a'][k%3]);
const fall=(k*31+now/(m(5)>m(7)?22:14))%H,sway=Math.sin(now/600+k)*14;if(k/60<m(5))dot(a+sway,fall,2.2,'#fff');if(k/90<m(7))dot(a+sway,fall,4,['#c9641c','#e0a02c','#8e3b1c'][k%3])}
if(m(5)>0){const q=x.createRadialGradient(300,H/2,H*.35,300,H/2,H*.75);q.addColorStop(0,'#fff0');q.addColorStop(1,`rgba(225,240,255,${m(5)*.75})`);x.fillStyle=q;x.fillRect(0,0,W,H)}
}
function windowSeat(){const s=scene('cabin',`<h2>January 2026</h2><div class="win"><canvas></canvas></div><div class="seat"></div><p class="say">The train begins.</p>`);
const x=s.querySelector('canvas').getContext('2d'),c=x.canvas;c.width=600;c.height=400;let t0=performance.now();
const draw=now=>{scenery(x,600,400,0,(now-t0)*.09,now);raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);whistle();wheels();
later(()=>s.querySelector('.say').replaceWith(buddy('This is a year recap, so the solar system will tell it🌍✨','laugh')),2000);later(()=>go(orrery),5500)}

function weather(x,t,now){const w=k=>Math.max(0,1-Math.abs(t-k)),winter=w(0)+w(4),spring=w(1),summer=w(2),autumn=w(3);
const fall=(i,sp)=>[(i*89+i*i*7)%600+Math.sin(now/700+i)*35,(i*137+now*sp*(1+i%3*.3))%1040-20];
if(winter){const g=x.createLinearGradient(0,0,0,1000);[[0,.3],[.5,.15],[1,.65]].forEach(q=>g.addColorStop(q[0],`rgba(230,238,248,${q[1]*winter})`));x.fillStyle=g;x.fillRect(0,0,600,1000);
x.fillStyle=`rgba(255,255,255,${winter})`;for(let i=0;i<170;i++){const[a,b]=fall(i,.06);x.beginPath();x.arc(a,b,2+i%4,0,7);x.fill()}}
if(summer){x.globalAlpha=summer;const g=x.createRadialGradient(470,110,20,470,110,520);g.addColorStop(0,'#fffbe0');g.addColorStop(.12,'#ffd23f');g.addColorStop(.3,'#ff9a1f99');g.addColorStop(1,'#ff7a0022');x.fillStyle=g;x.fillRect(0,0,600,1000);
x.strokeStyle='#fff1a8aa';x.lineWidth=7;for(let i=0;i<12;i++){const a=i*.524+now/4000,r=125+Math.sin(now/250+i)*22;x.beginPath();x.moveTo(470+Math.cos(a)*78,110+Math.sin(a)*78);x.lineTo(470+Math.cos(a)*r,110+Math.sin(a)*r);x.stroke()}x.globalAlpha=1}
const drop=(n,sp,weight,draw)=>{if(!weight)return;x.globalAlpha=weight;for(let i=0;i<n;i++){x.save();x.translate(...fall(i,sp));x.rotate(now/600+i);draw(i);x.restore()}x.globalAlpha=1};
const oval=(a,b,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()};
drop(45,.07,spring,i=>{for(let k=0;k<5;k++){x.rotate(1.2566);oval(0,-7,5,8,['#ffb3c6','#fff','#ffd86b'][i%3])}oval(0,0,4,4,'#e0983f')});
drop(48,.09,autumn,i=>{oval(0,0,14,7,['#8b4a1f','#a5672a','#6e3814'][i%3]);x.strokeStyle='#4a2408';x.lineWidth=1.5;x.beginPath();x.moveTo(-19,0);x.lineTo(12,0);x.stroke()})}
function orrery(){vol(.8);const S=['winter','spring','summer','autumn'];const s=scene('space',`<div class="seasons"><canvas width="600" height="1000"></canvas>${S.map(n=>`<video muted loop playsinline preload="none" src="assets/seasons/${n}.mp4" data-s="${n}"></video>`).join('')}</div><h2>One trip around the Sun</h2><canvas class="orb" width="600" height="600" role="img" aria-label="Brass model of the solar system. Earth completes one orbit."></canvas><h2 id="mo">January 2026</h2><p class="say" aria-live="polite">Pip is riding the Earth 🌍</p>`);
const bg=s.querySelector('.seasons canvas').getContext('2d'),vids=[...s.querySelectorAll('.seasons video')];let bt=0,cur='';
vids.forEach(v=>{v.muted=true;v.onerror=()=>v.remove()});bye=()=>vids.forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
const x=s.querySelector('.orb').getContext('2d'),say=s.querySelector('.say'),mo=$('#mo');
const days=[33,46,58,99,114,126,158,164,247,253,349],M='January February March April May June July August September October November December'.split(' ');
/* radius, orbits per Earth year, size, colour */
const P=[[55,4.15,5,'#b7a48c'],[88,1.63,8,'#e8b98a'],[130,1,11,'#5b9bd5'],[172,.53,7,'#c65d3d'],[228,.084,19,'#d9b07a'],[278,.034,15,'#d8c58f']];
let start=0,day=0,from=0,to=0,v,proj,wait,fx=[],trail=[];const cv=s.querySelector('.orb');
const burst=(a,b,c)=>{for(let i=0;i<22;i++)fx.push({a,b,u:Math.cos(i/3.5)*(1+i%3),v:Math.sin(i/3.5)*(1+i%3),l:50,c})};
cv.onpointerdown=e=>{const r=cv.getBoundingClientRect(),a=(e.clientX-r.left)*600/r.width,b=(e.clientY-r.top)*600/r.height;burst(a,b,'#ffd36b');tone(600+a,1,.08);say.textContent=['Make a wish ✨','A star, just for you 🌠','Pip says hi from space 🐧','That one was pretty, na? 🌸'][Math.random()*4|0]};
const at=(r,a)=>[300+Math.cos(a)*r,300+Math.sin(a)*r*.6],dot=(q,r,c,g=0)=>{x.shadowColor=c;x.shadowBlur=g;x.fillStyle=c;x.beginPath();x.arc(q[0],q[1],r,0,7);x.fill();x.shadowBlur=0};
function draw(now){const q=Math.min((now-start)/2200,1);day=from+(to-from)*q*q*(3-2*q);const p=day/365;x.clearRect(0,0,600,600);
const mi=Math.min(day/365*12|0,11);bt+=([0,0,1,1,2,2,2,2,3,3,3,4][mi]-bt)*.04;scenery(bg,600,1000,bt,now*.05,now);weather(bg,bt,now);
const want=S[[0,0,1,1,2,2,2,2,3,3,3,0][mi]];if(want!==cur){cur=want;vids.forEach(v=>{const on=v.dataset.s===want;v.classList.toggle('on',on);if(on)v.play().catch(()=>{});else v.pause()})}
[['#e7a0b0',150,160],['#6a5acd',470,420],['#3aa6b9',430,120]].forEach(([c,a,b],i)=>{const g=x.createRadialGradient(a,b,0,a,b,190+Math.sin(now/900+i)*25);g.addColorStop(0,c+'55');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,600,600)});
for(let i=0;i<130;i++)dot([i*137%600,(i*i*53+i*7)%600],.6+Math.max(0,Math.sin(now/300+i))*1.7,i%5?'#f1e8d4aa':'#ffb3c6');
const m=now%2600/700;if(m<1){const a=80+m*380,b=40+m*170,g=x.createLinearGradient(a-90,b-40,a,b);g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff');x.strokeStyle=g;x.lineWidth=3;x.beginPath();x.moveTo(a-90,b-40);x.lineTo(a,b);x.stroke()}
for(let i=0;i<14;i++){const a=i/14*6.283+now/3000;dot([300+Math.cos(a)*(34+Math.sin(now/200+i)*6),300+Math.sin(a)*(34+Math.sin(now/200+i)*6)],4,'#ffb36b',14)}
x.lineWidth=1.5;P.forEach((q,i)=>{x.strokeStyle=i==2?'#e7a0b0':'#c29b5255';x.beginPath();x.ellipse(300,300,q[0],q[0]*.6,0,0,7);x.stroke()});
dot([300,300],26,'#ffc56b',50);
days.forEach((d,i)=>{const lit=day>=d-.5;dot(at(130,d/365*6.283-1.57),lit?5:3,lit?'#ffb3c6':'#8a6a6a',lit?14:0)});
P.forEach((q,i)=>{const pos=at(q[0],p*q[1]*6.283-1.57+(i==2?0:i*1.9));x.strokeStyle='#c29b5233';x.beginPath();x.moveTo(300,300);x.lineTo(...pos);x.stroke();dot(pos,q[2],q[3],i==2?22:6);
if(i==4){x.strokeStyle='#e8d3a8';x.beginPath();x.ellipse(pos[0],pos[1],31,9,-.3,0,7);x.stroke()}});
const e=at(130,p*6.283-1.57);trail.push(e);if(trail.length>45)trail.shift();trail.forEach((q,i)=>dot(q,i/6,`rgba(150,210,255,${i/60})`));x.font='30px serif';x.textAlign='center';x.fillText('🐧',e[0],e[1]-12+Math.sin(now/150)*3);
fx=fx.filter(q=>q.l-->0);fx.forEach(q=>{q.a+=q.u;q.b+=q.v;x.globalAlpha=q.l/50;dot([q.a,q.b],3,q.c,8);x.globalAlpha=1});
const today=new Date(2026,0,1+Math.min(364,Math.round(day)));mo.textContent=today.getDate()+' '+M[today.getMonth()]+' 2026';
raf=requestAnimationFrame(draw)}
raf=requestAnimationFrame(draw);
function release(){s.classList.remove('watching');duck(false);clearTimeout(wait);if(v){v.onended=v.onerror=v.onplay=v.onpause=v.onloadeddata=v.onwaiting=null;v.pause();v.removeAttribute('src');v.load();v=null}proj?.remove();proj=null;note?.remove();note=null}
const clean=bye;bye=()=>{release();clean()};
const nav=k=>{const d=document.createElement('nav');d.className='dates';MEMORIES.forEach((m,i)=>{const e=document.createElement('button');e.textContent=m.date.replace('September','Sept');if(i===k)e.setAttribute('aria-current','true');e.onclick=()=>{timers.forEach(clearTimeout);timers=[];s.querySelectorAll(':scope>button').forEach(b=>b.remove());travel(i)};d.append(e)});return d};
const move=d=>{from=day;to=d;start=performance.now()},setNav=k=>{s.querySelector('.dates')?.remove();s.append(nav(k))},tidy=()=>s.querySelectorAll(':scope>.buddy,:scope>button').forEach(e=>e.remove());
function travel(k){release();tidy();setNav(k);vol(.6);say.textContent='Earth is on its way to '+MEMORIES[k].date+'…';move(days[k]);whistle();
later(()=>{burst(...at(130,days[k]/365*6.283-1.57),'#ffb3c6');tone(520+k*45,1.2,.08);say.textContent=MEMORIES[k].date+', 2026';later(()=>show(k),700)},2200)}
const st=f=>`<img class="sticker" src="assets/stickers/${f}.webp" alt="sticker">`;
const NOTES=['A small recap of 2026 starts here🥳','i dont know why this story gave me shiver like this man🥺😝'+st('feb15'),'It was total Islamic fun😅. “Iconic” was hilarious🤣🤣, but “khudgharz” was real😒','April 9 🌸','Surgical wards in 2nd year😅. This made you score good in the finals i guess😅.','That arabic kufiya was meant for everyone to wear on their heads🥲. Anyways, it was fun too🥳🥳🥳.','i wont forget this day ever.😋','No words i have to say about this.','No words about this too.😅','the funfair🥹, i wish i could say.....','and here it was the BIRTHDAY🥳🥳.<br>please dont forget that Birthday site, it was made with huge struggle.'+st('dec15')];
function show(k){s.classList.add('watching');const m=MEMORIES[k];proj=document.createElement('div');proj.className='proj';
proj.innerHTML=`<p>THE 2026 MEMORY ARCHIVE<br>STOP NO. ${k+1}<br>${m.date.toUpperCase()}</p><div class="film"><video playsinline preload="auto" aria-label="Memory from ${m.date}"></video><span>Loading…</span></div><div class="ctl"></div>`;
proj.append(nav(k));document.body.append(proj);proj.querySelector('.film').after(buddy(NOTES[k],k%3==1?'laugh':''));const me=proj,vid=v=me.querySelector('video'),msg=me.querySelector('span'),ctl=me.querySelector('.ctl');
const b=(txt,f)=>{const e=document.createElement('button');e.textContent=txt;e.onclick=f;ctl.append(e);return e};
const next=()=>k<10?travel(k+1):finish();
const toggle=()=>{clearTimeout(wait);if(vid.error)return;vid.paused?vid.play().catch(()=>msg.textContent='Tap to play'):vid.pause()};
b('Previous',()=>travel(k-1)).disabled=!k;const pp=b('Play',toggle);b('Replay',()=>{clearTimeout(wait);if(!vid.error){vid.currentTime=0;toggle.call();vid.play().catch(()=>{})}});b(k<10?'Next':'Finish',next);
vid.onloadeddata=()=>msg.textContent='';vid.onwaiting=()=>msg.textContent='Loading…';vid.onplaying=()=>msg.textContent='';
vid.onplay=()=>{duck(true);msg.textContent='';pp.textContent='Pause';vol(.05)};vid.onpause=()=>{duck(false);pp.textContent='Play';vol(.6)};
vid.onerror=()=>{msg.innerHTML='THIS MEMORY IS WAITING TO BE ADDED.';pp.disabled=true};
vid.onended=()=>{msg.textContent='The train leaves shortly. Tap Replay to stay.';wait=setTimeout(next,1500)};
vid.onclick=msg.onclick=toggle;vid.src=encodeURI(m.src);const run=()=>vid.play().catch(()=>{if(!vid.error)msg.textContent='Tap to play'});if(told)run();else note=pop('These memories are there on @serotoninscrubs highlights😝, but have a lil glance here🥳','Have a glance 🥳',()=>{told=true;run()})}
function finish(){release();tidy();setNav(-1);vol(.8);say.textContent='';move(365);
later(()=>{say.after(buddy('Today Earth has completed One trip around the sun, and we humans are happy for it😝, idk Why?','laugh'));btn(s,'Enter the last tunnel',()=>go(tunnel))},2300)}
setNav(-1);s.querySelector('.dates').before(buddy('Click here to start a small recap of 2026. 👇','point'));s.querySelector('.dates button').classList.add('pulse')}

function pop(text,label,done){const d=document.createElement('div');d.className='pop';d.setAttribute('role','dialog');d.innerHTML=`<div><p>${text}</p><button>${label}</button></div>`;d.querySelector('button').onclick=()=>{d.remove();done?.()};document.body.append(d);return d}
const SAYINGS=['KEEP ME, please 🥺','Still blooming. No watering needed.','You look like someone who is about to have a good year.','Future doctor spotted. I feel healthier already.','Psst… smile. It suits you. 🌹'];
let said=0;
const ROSE='<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 45Q26 70 32 98" stroke="#3f7a44" stroke-width="4" fill="none"/><path d="M29 70Q8 62 8 52Q28 52 29 70M31 80Q52 74 53 62Q32 63 31 80" fill="#4f8a4a"/><circle cx="30" cy="28" r="21" fill="#b3203f"/><path d="M13 22Q30 48 47 22Q45 46 30 48Q15 46 13 22" fill="#d63a5c"/><path d="M20 22q10-14 20 0q-4 13-14 9q-6-7 4-10q7 0 4 6" stroke="#f3a0b2" stroke-width="2.5" fill="none"/></svg>';
function meetRose(done){if($('#rose'))return done();const r=document.createElement('button');r.id='rose';r.setAttribute('aria-label','Talk to the rose');r.innerHTML=ROSE+'<span class="cloud" aria-live="polite"></span>';document.body.append(r);
const c=r.querySelector('.cloud'),icon=r.querySelector('svg'),dx=-(innerWidth/2-30),dy=-(innerHeight/2-60),at=(y,d)=>`translate(${dx}px,${y}px) rotate(${d}deg)`;let hide;
const speak=t=>{c.textContent=t;c.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>c.classList.remove('on'),4000)};
icon.animate([{transform:'rotate(-1080deg)'},{transform:'none'}],{duration:1500});
r.animate([{transform:at(-innerHeight,0),offset:0},{transform:at(dy,0),offset:.5},{transform:at(dy-110,0),offset:.66},{transform:at(dy,0),offset:.8},{transform:at(dy-35,0),offset:.9},{transform:at(dy,0),offset:1}],{duration:2200,fill:'forwards'});
setTimeout(()=>{c.classList.add('mid');speak('Hi, i am that rose if you remember me. I am still here🥳')},2200);
setTimeout(()=>{c.classList.remove('on','mid');r.getAnimations().forEach(a=>a.cancel());r.animate([{transform:at(dy,0)},{transform:'none'}],{duration:1200,easing:'ease-in'});icon.animate([{transform:'rotate(-720deg)'},{transform:'none'}],{duration:1200});later(done,1300)},5800);
r.onclick=()=>speak(SAYINGS[said++%SAYINGS.length])}
function countdown(s,el,step,end){let n=10,id;const skip=document.createElement('button');skip.textContent='Skip countdown';skip.className='skip';
const tick=()=>{if(n<0)return;if(!n){skip.remove();n=-1;el.textContent='0';tone(1400,.6,.2);later(end,700);return}el.textContent=n;el.animate([{transform:'scale(1.6)'},{transform:'none'}],500);tone(900,.08,.2,0,'square');step?.(n);n--;id=setTimeout(tick,1000);timers.push(id)};
skip.onclick=()=>{clearTimeout(id);n=Math.min(n,2);skip.remove();tick()};s.append(skip);tick()}
function tunnel(){vol(.25);scene('tunnel',`<div class="light"></div><p class="say">Every journey has a moment when the old scenery disappears...</p>`);wheels();hiss(120,8,.3);later(whistle,3000);later(()=>go(arrival),8000)}
function arrival(){vol(.6);const T='M149 0h2v60h5v45h7v55h9v60h10v70h11v90h12v120H95V380h12V290h11V220h10V160h9v-55h7V60h5z';
const s=scene('arrive',`<div class="sign">WELCOME TO 2027</div><svg class="tower" viewBox="0 0 300 510" role="img" aria-label="Burj Khalifa at night"><defs><clipPath id="t"><path d="${T}"/></clipPath></defs><path d="${T}" fill="#1b2a44" stroke="#c29b52"/><g clip-path="url(#t)"><g class="show"><text transform="translate(162 450) rotate(-90)" fill="#ffd9e2" font-size="40" letter-spacing="6">SAFIYYAH</text><image href="assets/burj/picture.jpg" x="95" y="170" width="110" height="330" preserveAspectRatio="xMidYMid slice" onerror="this.remove()"/></g><path d="${Array.from({length:40},(_,i)=>'M80 '+(70+i*11)+'h140').join('')}" stroke="#ffd98a44"/></g><path d="M0 500h300" stroke="#c29b52" stroke-width="3"/></svg><div class="count" aria-live="assertive"></div>`);
btn(s,'Start the countdown',()=>{s.lastChild.remove();countdown(s,s.querySelector('.count'),n=>{s.style.filter=`brightness(${.6+(10-n)*.06})`;vol(.6+(10-n)*.15)},()=>finale(s))})}
function fireworks(){const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;let p=[],f=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,N=calm?12:navigator.hardwareConcurrency<5?30:60;
const frame=()=>{x.clearRect(0,0,c.width,c.height);if(f<600&&f%(calm?120:35)==0){const a=Math.random()*c.width,b=c.height*(.1+Math.random()*.4),h=[40,340,325,20][Math.random()*4|0];for(let i=0;i<N;i++){const t=i/N*6.28,v=1+Math.random()*3;p.push({x:a,y:b,u:Math.cos(t)*v,v:Math.sin(t)*v,l:70,h})}thud();hiss(4000,.8,.08,.1)}
p=p.filter(q=>q.l-->0);p.forEach(q=>{q.x+=q.u;q.y+=q.v;q.v+=.03;x.fillStyle=`hsla(${q.h},90%,70%,${q.l/70})`;x.fillRect(q.x,q.y,3,3)});if(++f<700)raf=requestAnimationFrame(frame)};frame();}
function finale(s){party();whistle();s.style.filter='';s.classList.add('lit');s.querySelector('.count').remove();vol(2.5);[293,370,440,587,740].forEach((f,i)=>tone(f,6,.07,i*.15,'triangle'));fireworks();
later(()=>meetRose(()=>{const h=document.createElement('h2');h.style.textAlign='center';h.innerHTML='END OF JOURNEY<br>BEGINNING OF 2027';s.append(h);btn(s,'Replay the journey',()=>go(invite))}),3500)}
invite();

for(let i=0;i<12;i++){const p=document.createElement('i');p.className='petal';p.style.cssText=`left:${i*29%100}%;animation-duration:${11+i%5*2}s;animation-delay:-${i*1.7}s`;document.body.append(p)}
