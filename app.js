const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await sleep(500);for(const c of 'WELCOME'){$('typing').textContent+=c;await sleep(75)}await sleep(650);$('entry').hidden=false;let label=document.querySelector('label[for=id]');label.textContent='';for(const c of 'Please input your unique ID'){label.textContent+=c;await sleep(35)}$('id').focus()})();
let active=false,music=true,voice=true,ac,timer,beat=0,clock,announceTimer,phase='intro',elapsed=0,previous=0,taps=0,intense=false,popTimer,bursts=[],sayIndex=0,champ='';
const battleLength=10000, tapGoal=70, introLength=5000;
function tone(freq,start,dur,vol,type='sine',endFreq){let o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(freq,start);if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,start+dur);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+dur);o.connect(g);g.connect(ac.destination);o.start(start);o.stop(start+dur+.02)}
function tick(){if(!active||!music||!ac||document.hidden)return;let t=ac.currentTime+.015;
let notes=intense?[523.25,622.25,783.99,932.33,1046.5,932.33,783.99,622.25]:[261.63,311.13,392,466.16,523.25,466.16,392,311.13];
if(beat%2===0)tone(145,t,.18,.4,'sine',42);
tone(notes[beat%8],t,intense?.09:.15,intense?.09:.065,'triangle');
tone([65.4,77.8,98,87.3][Math.floor(beat/4)%4],t,.16,.09,'sawtooth');
if(intense&&beat%2===1)tone(1600,t,.045,.025,'square',800);
beat++}
function startMusic(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});clearInterval(timer);if(music&&active){tick();timer=setInterval(tick,intense?115:230)}}catch(e){$('sound').textContent='Audio unavailable'}}
function sayName(name){try{if(active&&voice&&'speechSynthesis'in window&&!document.hidden){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(name+'!');u.rate=.95;u.pitch=1.35;speechSynthesis.speak(u)}}catch(e){}}
function announce(){if(!active||phase==='result')return;let name=phase==='battle'?(['Lucy','Danul'][sayIndex++%2]):phase==='result'?champ:'Lucy';sayName(name)}
function pop(){let p=$('pop');p.classList.remove('show');void p.offsetWidth;p.classList.add('show');clearTimeout(popTimer);popTimer=setTimeout(()=>p.classList.remove('show'),1400);
if(music&&ac&&ac.state==='running'){let t=ac.currentTime;let len=Math.floor(ac.sampleRate*.22),buf=ac.createBuffer(1,len,ac.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/len*8);let src=ac.createBufferSource(),g=ac.createGain();src.buffer=buf;g.gain.value=.35;src.connect(g);g.connect(ac.destination);src.start(t);tone(220,t,.22,.14,'sine',65)}}
function updateProgress(){let pct=Math.min(100,100*taps/tapGoal);$('meterFill').style.height=pct+'%';$('meterCount').textContent=taps+' / '+tapGoal;document.querySelector('.meter-track').setAttribute('aria-valuenow',taps);$('chance').textContent=taps+' taps'}
function beginBattle(){if(!active)return;stopWinnerVoice();$('result').hidden=true;phase='battle';intense=true;elapsed=0;taps=0;champ='';sayIndex=0;$('disco').classList.add('battling');$('battle').hidden=false;$('meter').hidden=false;$('battle').classList.remove('champion');document.querySelectorAll('.fighter').forEach(f=>f.classList.remove('champ'));$('battleLive').hidden=false;$('result').hidden=true;$('countdown').textContent='10.0s';$('timeFill').style.width='100%';$('footer').textContent='✦ CHAMPAGNE BATTLE MODE ✦';updateProgress();if(music)startMusic();pop();announce();if(reduced.matches)draw(performance.now())}

let voiceRun=0;
function stopWinnerVoice(){voiceRun++;if('speechSynthesis'in window)speechSynthesis.cancel()}
function speakWinner(){stopWinnerVoice();if(!active||!voice||!('speechSynthesis'in window)||document.hidden)return;let run=voiceRun,rates=[0.55,0.75,1,1.25,1.6,1.95];function next(i){if(run!==voiceRun||!active||!voice||phase!=='result'||i>=rates.length)return;try{let u=new SpeechSynthesisUtterance(champ+'!');u.rate=rates[i];u.pitch=1+i*.05;u.onend=()=>{if(run===voiceRun)setTimeout(()=>next(i+1),65)};speechSynthesis.speak(u)}catch(e){}}next(0)}
function finishBattle(){if(phase!=='battle')return;phase='result';champ=taps>=tapGoal?'Lucy':'Danul';$('meter').hidden=true;$('battle').hidden=true;$('result').hidden=false;$('result').dataset.winner=champ.toLowerCase();$('winner').textContent=champ.toUpperCase()+' WINS!';$('winnerNote').textContent=taps+' / '+tapGoal+' taps · '+(champ==='Lucy'?'Target reached!':'Time is up!');$('footer').textContent='✦ '+champ.toUpperCase()+' IS THE DISCO CHAMPION ✦';try{if(typeof navigator.vibrate==='function')navigator.vibrate([100,60,180,60,300])}catch(e){}speakWinner();pop();if(music&&ac&&ac.state==='running'){let t=ac.currentTime+.05;[523.25,659.25,783.99,1046.5].forEach((n,i)=>tone(n,t+i*.12,.28,.065,'triangle'))}for(let i=0;i<12;i++)addConfetti();if(reduced.matches)draw(performance.now())}
$('winnerVoice').onclick=()=>{if(!voice){voice=true;$('voice').textContent='◖)) Voice on'}speakWinner()};
$('winnerExit').onclick=()=>$('exit').click();
function addConfetti(){if(!reduced.matches)bursts.push({x:w*Math.random(),y:h*(.12+.42*Math.random()),time:performance.now(),seed:Math.random()*6})}
function advance(){let now=performance.now();if(!active||document.hidden){previous=now;return}let delta=Math.max(0,now-previous);previous=now;elapsed+=delta;if(phase==='intro'){$('arrival').textContent=Math.max(0,Math.ceil((introLength-elapsed)/1000));if(elapsed>=introLength)beginBattle();} else if(phase==='battle'){let left=Math.max(0,battleLength-elapsed);$('countdown').textContent=(left/1000).toFixed(1)+'s';$('timeFill').style.width=(100*left/battleLength)+'%';if(left===0)finishBattle()}}
function addTap(x,y){if(phase==='battle')advance();if(phase!=='battle')return;taps++;updateProgress();if(!reduced.matches){bursts.push({x,y,time:performance.now(),seed:Math.random()*6});if(bursts.length>35)bursts.shift()}if(taps>=tapGoal)finishBattle()}
$('disco').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;let rect=$('disco').getBoundingClientRect();addTap(e.clientX-rect.left,e.clientY-rect.top)});
$('tap').addEventListener('pointerdown',e=>{e.preventDefault();addTap(w/2,h*.65)});$('tap').onclick=e=>{if(e.detail===0)addTap(w/2,h*.65)};
$('again').onclick=()=>{beginBattle();previous=performance.now()};
$('entry').addEventListener('submit',e=>{e.preventDefault();if($('id').value.trim().toLowerCase()!=='lazerlight'){$('error').textContent='ID not recognized. Try Lazerlight.';return}
active=true;phase='intro';intense=false;elapsed=0;$('arrival').textContent='5';previous=performance.now();$('terminal').hidden=true;$('disco').hidden=false;resize();clock=setInterval(advance,100);announceTimer=setInterval(announce,1900);requestAnimationFrame(draw);if(music)startMusic();announce()});
$('sound').onclick=()=>{music=!music;$('sound').textContent=music?'♫ Music on':'♫ Music off';if(music)startMusic();else clearInterval(timer)};
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'◖)) Voice on':'◖)) Voice off';if(voice){if(phase==='result')speakWinner();else announce()}else stopWinnerVoice()};
$('exit').onclick=()=>{stopWinnerVoice();$('result').hidden=true;active=false;intense=false;clearInterval(timer);clearInterval(clock);clearInterval(announceTimer);clearTimeout(popTimer);bursts=[];$('pop').classList.remove('show');$('disco').classList.remove('battling');$('battle').hidden=true;$('meter').hidden=true;$('disco').hidden=true;$('terminal').hidden=false;if('speechSynthesis'in window)speechSynthesis.cancel();$('id').value='';$('error').textContent='';$('id').focus()};
document.addEventListener('visibilitychange',()=>{previous=performance.now();if(document.hidden){clearInterval(timer);stopWinnerVoice()}else if(active&&music)startMusic()});
const canvas=$('scene'),ctx=canvas.getContext('2d');let w,h,dpr;
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
window.addEventListener('resize',()=>{resize();if(active&&reduced.matches){lastFrame=0;draw(performance.now())}});
const colors=['#ff39bc','#813cff','#24eaff','#ffca48','#ff58ef','#41ffab'];
let lastFrame=0;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function draw(ms){if(!active)return;if(ms-lastFrame<32){requestAnimationFrame(draw);return}lastFrame=ms;let t=reduced.matches?0:ms/1000;ctx.clearRect(0,0,w,h);
let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#100b32');bg.addColorStop(.52,'#421067');bg.addColorStop(1,'#100a25');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
let cx=w*.5,cy=h*.19,r=Math.min(w*.105,h*.115);
for(let i=0;i<(intense?24:12);i++){let x=w*(i/((intense?24:12)-1)),end=x+Math.sin(t*(intense?2.2:.7)+i)*w*(intense?.48:.25);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(end-w*.09,h*.76);ctx.lineTo(end+w*.09,h*.76);ctx.closePath();ctx.globalAlpha=intense?.25:.16;ctx.fillStyle=colors[i%6];ctx.fill()}ctx.globalAlpha=1;
if(intense){ctx.save();ctx.lineWidth=1.5;ctx.globalAlpha=.65;for(let i=0;i<18;i++){ctx.strokeStyle=colors[i%6];ctx.beginPath();ctx.moveTo(i*w/17,0);ctx.lineTo(w*(.5+.65*Math.sin(t*1.6+i*.8)),h*.85);ctx.stroke()}ctx.restore()}
let horizon=h*.73;ctx.fillStyle='#180d35';ctx.fillRect(0,horizon,w,h-horizon);
for(let row=0;row<9;row++){let y=horizon+(h-horizon)*Math.pow(row/8,1.7),y2=horizon+(h-horizon)*Math.pow((row+1)/8,1.7);if(row===8)break;for(let col=-8;col<9;col++){let a=w*.5+col*w/12*(.35+row/8),b=w*.5+(col+1)*w/12*(.35+row/8),a2=w*.5+col*w/12*(.35+(row+1)/8),b2=w*.5+(col+1)*w/12*(.35+(row+1)/8);ctx.beginPath();ctx.moveTo(a,y);ctx.lineTo(b,y);ctx.lineTo(b2,y2);ctx.lineTo(a2,y2);ctx.closePath();ctx.fillStyle=colors[(col+18+row*2+Math.floor(t*2))%6];ctx.globalAlpha=.2+.12*Math.sin(t*3+col+row);ctx.fill();ctx.globalAlpha=.65;ctx.strokeStyle='#a558ff';ctx.stroke()}}ctx.globalAlpha=1;
for(let i=0;i<70;i++){let x=((i*137.508)%1000)/1000*w,y=((i*83.17)%1000)/1000*h*.7;ctx.fillStyle=colors[i%6];ctx.globalAlpha=.35+.35*Math.sin(t*2+i);ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
ctx.strokeStyle='#aa83dd';ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx,cy-r);ctx.stroke();
ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();ctx.fillStyle='#9b83d8';ctx.fillRect(cx-r,cy-r,2*r,2*r);
for(let j=-6;j<=6;j++){let yy=j/6,span=Math.sqrt(Math.max(0,1-yy*yy));for(let k=-8;k<=8;k++){let xx=(k+Math.sin(t*.8)*.45)/8*span;let sx=cx+xx*r,sy=cy+yy*r;ctx.fillStyle=colors[(j*j+k*k+100)%6];ctx.globalAlpha=.5+.45*Math.sin(k*2+j+t*3)**2;ctx.fillRect(sx-r*span/16,sy-r/13,r*span/8-1,r/6.5-1)}}ctx.restore();ctx.globalAlpha=1;
ctx.fillStyle='#fff';for(let i=0;i<6;i++){let a=t*.7+i*1.05,x=cx+Math.cos(a)*r*.85,y=cy+Math.sin(a)*r*.75;ctx.beginPath();ctx.arc(x,y,2+2*Math.sin(t*4+i)**2,0,7);ctx.fill()}
for(let side of [0,1]){for(let j=0;j<3;j++){let x=side?w*(.84+j*.065):w*(.16-j*.065),y=h*.73,sz=Math.min(w*.035,h*.06),s=Math.sin(t*4+j*2+side);ctx.strokeStyle='#100820';ctx.lineWidth=Math.max(4,sz*.28);ctx.lineCap='round';ctx.beginPath();ctx.arc(x+s*sz*.2,y-sz*1.7,sz*.42,0,7);ctx.fillStyle='#100820';ctx.fill();ctx.beginPath();ctx.moveTo(x,y-sz*1.2);ctx.lineTo(x+s*sz*.3,y);ctx.moveTo(x,y-sz);ctx.lineTo(x-sz,y-sz*(1.3+s));ctx.moveTo(x,y-sz);ctx.lineTo(x+sz,y-sz*(1.8-s));ctx.moveTo(x+s*sz*.3,y);ctx.lineTo(x-sz*.7,y+sz*.8);ctx.moveTo(x+s*sz*.3,y);ctx.lineTo(x+sz*.8,y+sz*.8);ctx.stroke()}}
for(let i=bursts.length-1;i>=0;i--){let b=bursts[i],age=(ms-b.time)/900;if(age>=1){bursts.splice(i,1);continue}ctx.globalAlpha=1-age;for(let j=0;j<10;j++){let a=j*Math.PI/5+b.seed,dist=age*65;ctx.fillStyle=colors[j%6];ctx.fillRect(b.x+Math.cos(a)*dist,b.y+Math.sin(a)*dist+age*age*25,5,5)}}ctx.globalAlpha=1;
if(!reduced.matches)requestAnimationFrame(draw)}







