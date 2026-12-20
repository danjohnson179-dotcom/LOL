const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function type(s){for(const c of s){$('typing').textContent+=c;await sleep(75)}}
(async()=>{await sleep(500);await type('WELCOME');await sleep(650);$('entry').hidden=false;let label=document.querySelector('label[for=id]');let promptText='Please input your unique ID';label.textContent='';for(const c of promptText){label.textContent+=c;await sleep(35)}$('id').focus()})();
let active=false, music=true, voice=true, ac, timer, beat=0, speechTimer;
function tone(freq,start,dur,vol,type='sine'){let o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+dur);o.connect(g);g.connect(ac.destination);o.start(start);o.stop(start+dur+.02)}
function tick(){if(!active||!music||!ac)return;let t=ac.currentTime+.015;let notes=[261.63,311.13,392,466.16,523.25,466.16,392,311.13];if(beat%2===0){let o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(135,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.19);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.2)}tone(notes[beat%8],t,.15,.07,'triangle');tone([65.4,77.8,98,87.3][Math.floor(beat/4)%4],t,.19,.12,'sawtooth');beat++}
function startMusic(){try{ac=ac||new AudioContext();ac.resume();clearInterval(timer);tick();timer=setInterval(tick,230)}catch(e){$('sound').textContent='Audio unavailable'}}
function say(){if(active&&voice&&'speechSynthesis'in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance('Lucy!');u.rate=.85;u.pitch=1.4;speechSynthesis.speak(u)}}
$('entry').addEventListener('submit',e=>{e.preventDefault();if($('id').value.trim().toLowerCase()!=='lazerlight'){$('error').textContent='ID not recognized. Try Lazerlight.';return}active=true;$('terminal').hidden=true;$('disco').hidden=false;startMusic();say();speechTimer=setInterval(say,4200);resize();if(!reduced.matches)requestAnimationFrame(draw)});
$('sound').onclick=()=>{music=!music;$('sound').textContent=music?'♫ Music on':'♫ Music off';if(music)startMusic();else clearInterval(timer)};
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'◖)) Voice on':'◖)) Voice off';if(voice)say();else if('speechSynthesis'in window)speechSynthesis.cancel()};
$('exit').onclick=()=>{active=false;clearInterval(timer);clearInterval(speechTimer);if('speechSynthesis'in window)speechSynthesis.cancel();$('disco').hidden=true;$('terminal').hidden=false;$('id').value='';$('error').textContent='';$('id').focus()};
const canvas=$('scene'),ctx=canvas.getContext('2d');let w,h,dpr;
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
window.addEventListener('resize',resize);
const colors=['#ff39bc','#813cff','#24eaff','#ffca48','#ff58ef','#41ffab'];
let lastFrame=0;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function draw(ms){if(!active)return;if(ms-lastFrame<32){requestAnimationFrame(draw);return}lastFrame=ms;let t=reduced.matches?0:ms/1000;ctx.clearRect(0,0,w,h);
let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#100b32');bg.addColorStop(.52,'#421067');bg.addColorStop(1,'#100a25');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
let cx=w*.5,cy=h*.19,r=Math.min(w*.105,h*.115);
for(let i=0;i<12;i++){let x=w*(i/11),end=x+Math.sin(t*.7+i)*w*.25;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(end-w*.09,h*.76);ctx.lineTo(end+w*.09,h*.76);ctx.closePath();ctx.globalAlpha=.16;ctx.fillStyle=colors[i%6];ctx.fill()}ctx.globalAlpha=1;
let horizon=h*.73;ctx.fillStyle='#180d35';ctx.fillRect(0,horizon,w,h-horizon);
for(let row=0;row<9;row++){let y=horizon+(h-horizon)*Math.pow(row/8,1.7),y2=horizon+(h-horizon)*Math.pow((row+1)/8,1.7);if(row===8)break;for(let col=-8;col<9;col++){let a=w*.5+col*w/12*(.35+row/8),b=w*.5+(col+1)*w/12*(.35+row/8),a2=w*.5+col*w/12*(.35+(row+1)/8),b2=w*.5+(col+1)*w/12*(.35+(row+1)/8);ctx.beginPath();ctx.moveTo(a,y);ctx.lineTo(b,y);ctx.lineTo(b2,y2);ctx.lineTo(a2,y2);ctx.closePath();ctx.fillStyle=colors[(col+18+row*2+Math.floor(t*2))%6];ctx.globalAlpha=.2+.12*Math.sin(t*3+col+row);ctx.fill();ctx.globalAlpha=.65;ctx.strokeStyle='#a558ff';ctx.stroke()}}ctx.globalAlpha=1;
for(let i=0;i<70;i++){let x=((i*137.508)%1000)/1000*w,y=((i*83.17)%1000)/1000*h*.7;ctx.fillStyle=colors[i%6];ctx.globalAlpha=.35+.35*Math.sin(t*2+i);ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
ctx.strokeStyle='#aa83dd';ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx,cy-r);ctx.stroke();
ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();ctx.fillStyle='#9b83d8';ctx.fillRect(cx-r,cy-r,2*r,2*r);
for(let j=-6;j<=6;j++){let yy=j/6,span=Math.sqrt(Math.max(0,1-yy*yy));for(let k=-8;k<=8;k++){let xx=(k+Math.sin(t*.8)*.45)/8*span;let sx=cx+xx*r,sy=cy+yy*r;ctx.fillStyle=colors[(j*j+k*k+100)%6];ctx.globalAlpha=.5+.45*Math.sin(k*2+j+t*3)**2;ctx.fillRect(sx-r*span/16,sy-r/13,r*span/8-1,r/6.5-1)}}ctx.restore();ctx.globalAlpha=1;
ctx.fillStyle='#fff';for(let i=0;i<6;i++){let a=t*.7+i*1.05,x=cx+Math.cos(a)*r*.85,y=cy+Math.sin(a)*r*.75;ctx.beginPath();ctx.arc(x,y,2+2*Math.sin(t*4+i)**2,0,7);ctx.fill()}
for(let side of [0,1]){for(let j=0;j<3;j++){let x=side?w*(.84+j*.065):w*(.16-j*.065),y=h*.73,sz=Math.min(w*.035,h*.06),s=Math.sin(t*4+j*2+side);ctx.strokeStyle='#100820';ctx.lineWidth=Math.max(4,sz*.28);ctx.lineCap='round';ctx.beginPath();ctx.arc(x+s*sz*.2,y-sz*1.7,sz*.42,0,7);ctx.fillStyle='#100820';ctx.fill();ctx.beginPath();ctx.moveTo(x,y-sz*1.2);ctx.lineTo(x+s*sz*.3,y);ctx.moveTo(x,y-sz);ctx.lineTo(x-sz,y-sz*(1.3+s));ctx.moveTo(x,y-sz);ctx.lineTo(x+sz,y-sz*(1.8-s));ctx.moveTo(x+s*sz*.3,y);ctx.lineTo(x-sz*.7,y+sz*.8);ctx.moveTo(x+s*sz*.3,y);ctx.lineTo(x+sz*.8,y+sz*.8);ctx.stroke()}}
if(!reduced.matches)requestAnimationFrame(draw)}



document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterval(timer);if('speechSynthesis' in window)speechSynthesis.cancel()}else if(active&&music){startMusic()}});
