(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=420,H=740, $=id=>document.getElementById(id);
const img={}; const files=['player','bullet_gold','bullet_blue','bullet_red','enemy_1','enemy_2','enemy_3','enemy_4','enemy_5','enemy_6','bot_1','bot_2','bot_3','bot_4','bot_5','bot_6','power_shield','power_health','power_spread','power_rapid','power_magnet','power_double','power_nitro','power_speed','power_freeze','power_star','boss','explosion_1','explosion_2','explosion_3'];
files.forEach(n=>{img[n]=new Image();img[n].src=`assets/${n}.png`;});
let state='ready',score=0,level=1,best=+(localStorage.getItem('nebulaBest')||0),lives=3,player,bullets=[],foes=[],enemyShots=[],drops=[],fx=[],stars=[],boss=null,spawn=0,killCount=0,fireClock=0,keys={},pointer=null,nitro=100,nitroOn=false,autoFire=true,power={spread:0,rapid:0,heavy:0,shield:0,magnet:0},last=0,elapsed=0;
$('best').textContent=String(best).padStart(6,'0');
function reset(){score=0;level=1;lives=3;bullets=[];foes=[];enemyShots=[];drops=[];fx=[];boss=null;killCount=0;spawn=0;nitro=100;power={spread:0,rapid:0,heavy:0,shield:0,magnet:0};player={x:W/2,y:H-112,w:74,h:92,inv:0};$('score').textContent='000000';$('level').textContent='01';$('bossUI').classList.add('hidden');}
function start(){reset();state='play';$('overlay').classList.add('hidden');$('mobileHint').style.display='block';last=performance.now();requestAnimationFrame(loop);}
function endGame(win=false){state='over';$('overlayTitle').innerHTML=win?'MISSION<br><em>COMPLETE</em>':'SHIP<br><em>DESTROYED</em>';$('overlayText').textContent=`Score ${score.toLocaleString()} · Level ${level}. ${win?'The galaxy is safe... for now.':'The bots have overrun this sector.'}`;$('startBtn').textContent='PLAY AGAIN  ▶';$('overlay').classList.remove('hidden');$('mobileHint').style.display='none';}
function rand(a,b){return a+Math.random()*(b-a)}
function drawImage(name,x,y,w,h,angle=0){const im=img[name];if(!im||!im.complete||!im.naturalWidth)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}
function makeStars(){stars=Array.from({length:180},()=>({x:Math.random()*W,y:Math.random()*H,r:rand(.35,1.5),v:rand(15,75),a:rand(.25,1),h:Math.random()<.12?190:210}));}
function background(dt){ctx.fillStyle='#020817';ctx.fillRect(0,0,W,H);let g=ctx.createRadialGradient(W*.48,H*.48,10,W*.48,H*.48,500);g.addColorStop(0,'#102c52');g.addColorStop(.55,'#07152b');g.addColorStop(1,'#01040c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
stars.forEach(s=>{s.y+=s.v*dt;if(s.y>H){s.y=0;s.x=Math.random()*W;}ctx.globalAlpha=s.a;ctx.fillStyle=s.h===190?'#8ceaff':'#d8eaff';ctx.fillRect(s.x,s.y,s.r,s.r*1.7);});ctx.globalAlpha=1;}
function fire(){if(!player)return;let spread=power.spread>0?[-1,0,1]:[0];if(power.spread>0&&power.double>0)spread=[-2,-1,0,1,2];spread.forEach(a=>bullets.push({x:player.x+a*12,y:player.y-43,v:610,dx:a*65,r:power.heavy>0?7:4,damage:power.heavy>0?3:1,blue:power.heavy>0}));}
function spawnEnemy(){let n=Math.min(6,Math.floor(Math.random()*Math.min(6,2+level)));foes.push({x:rand(42,W-42),y:-40,w:rand(42,58),h:rand(45,62),hp:1+Math.floor(level/3),v:rand(55,90)+level*5,phase:rand(0,7),kind:n,shot:rand(1.5,3.5)});}
function spawnDrop(x,y){if(Math.random()<.22){let types=['shield','health','spread','rapid','magnet','double','nitro','speed','freeze'];let t=types[Math.floor(Math.random()*types.length)];drops.push({x,y,type:t,v:75,r:18});}}
function spawnBoss(){let names=['HELLFIRE TITAN','VOID REAVER','ABYSS OVERLORD','NOVA DESTROYER'];boss={x:W/2,y:-125,w:220,h:205,hp:80+level*24,max:80+level*24,phase:0,shot:1.1,name:names[(level-1)%names.length]};$('bossName').textContent=boss.name;$('bossUI').classList.remove('hidden');}
function explosion(x,y,big=false){fx.push({x,y,t:0,d:big?.55:.38,big});}
function hitPlayer(){if(player.inv>0||power.shield>0)return;lives--;player.inv=1.5;explosion(player.x,player.y);if(lives<=0)endGame();}
function collect(d){let t=d.type;if(t==='health')lives=Math.min(3,lives+1);else if(t==='nitro')nitro=Math.min(100,nitro+45);else if(t==='shield')power.shield=9;else if(t==='spread')power.spread=10;else if(t==='rapid')power.rapid=10;else if(t==='double')power.double=10;else if(t==='magnet')power.magnet=10;else if(t==='speed')nitro=Math.min(100,nitro+25);else if(t==='freeze'){foes.forEach(f=>f.frozen=3);}score+=25;}
function update(dt){if(state!=='play')return;elapsed+=dt;Object.keys(power).forEach(k=>power[k]=Math.max(0,power[k]-dt));if(player.inv>0)player.inv-=dt;
let dx=0,dy=0;if(keys.ArrowLeft||keys.a)dx--;if(keys.ArrowRight||keys.d)dx++;if(keys.ArrowUp||keys.w)dy--;if(keys.ArrowDown||keys.s)dy++;
if(pointer){let tx=pointer.x,ty=pointer.y;player.x+=(tx-player.x)*Math.min(1,dt*13);player.y+=(ty-player.y)*Math.min(1,dt*13);}else{player.x+=dx*(power.speed>0?370:280)*dt;player.y+=dy*240*dt;}
player.x=Math.max(42,Math.min(W-42,player.x));player.y=Math.max(H*.52,Math.min(H-65,player.y));
nitroOn=(keys.Shift||keys.shift)&&nitro>0;if(nitroOn){nitro=Math.max(0,nitro-38*dt);player.y=Math.max(H*.45,player.y-100*dt);}else nitro=Math.min(100,nitro+5*dt);
fireClock-=dt;if(autoFire&&fireClock<=0){fire();fireClock=power.rapid>0?.105:.22;}if(keys[' ']&&!autoFire&&fireClock<=0){fire();fireClock=.12;}
bullets.forEach(b=>{b.y-=b.v*dt;b.x+=b.dx*dt;});bullets=bullets.filter(b=>b.y>-30);
spawn-=dt;if(!boss&&killCount>=8+(level-1)*4){spawnBoss();}if(!boss&&spawn<=0){spawnEnemy();spawn=rand(.55,1.15)*Math.max(.55,1-level*.035);}
foes.forEach(f=>{if(f.frozen>0){f.frozen-=dt;return;}f.phase+=dt*2;f.y+=f.v*dt;f.x+=Math.sin(f.phase)*30*dt;f.shot-=dt;if(f.shot<=0&&f.y>0){enemyShots.push({x:f.x,y:f.y+15,v:190+level*8,r:5});f.shot=rand(2.3,4.2);}if(f.y>H+40){f.dead=true;hitPlayer();}});
for(let i=foes.length-1;i>=0;i--){let f=foes[i];for(let j=bullets.length-1;j>=0;j--){let b=bullets[j];if(Math.abs(f.x-b.x)<f.w*.38+b.r&&Math.abs(f.y-b.y)<f.h*.35+8){f.hp-=b.damage;bullets.splice(j,1);if(f.hp<=0){f.dead=true;score+=10;killCount++;explosion(f.x,f.y);spawnDrop(f.x,f.y);}break;}}if(Math.hypot(f.x-player.x,f.y-player.y)<34){f.dead=true;hitPlayer();}if(f.dead)foes.splice(i,1);}
enemyShots.forEach(b=>b.y+=b.v*dt);enemyShots=enemyShots.filter(b=>b.y<H+20);enemyShots.forEach(b=>{if(Math.hypot(b.x-player.x,b.y-player.y)<28){b.dead=true;hitPlayer();}});enemyShots=enemyShots.filter(b=>!b.dead);
if(boss){boss.phase+=dt;boss.y=Math.min(125,boss.y+90*dt);boss.x=W/2+Math.sin(boss.phase*.8)*105;boss.shot-=dt;if(boss.shot<=0){[-1,0,1].forEach(a=>enemyShots.push({x:boss.x+a*35,y:boss.y+75,v:230+level*10,r:7}));boss.shot=Math.max(.55,1.3-level*.04);}
for(let j=bullets.length-1;j>=0;j--){let b=bullets[j];if(Math.abs(b.x-boss.x)<boss.w*.42&&Math.abs(b.y-boss.y)<boss.h*.42){boss.hp-=b.damage;bullets.splice(j,1);}}if(boss.hp<=0){explosion(boss.x,boss.y,true);score+=500;boss=null;level++;killCount=0;foes=[];enemyShots=[];$('bossUI').classList.add('hidden');$('level').textContent=String(level).padStart(2,'0');if(level>10)endGame(true);}}
drops.forEach(d=>{d.y+=d.v*dt;if(power.magnet>0){d.x+=(player.x-d.x)*dt*2;}if(Math.hypot(d.x-player.x,d.y-player.y)<43){collect(d);d.dead=true;}});drops=drops.filter(d=>d.y<H+30&&!d.dead);
fx.forEach(f=>f.t+=dt);fx=fx.filter(f=>f.t<f.d);
$('score').textContent=String(score).padStart(6,'0');$('bossHealth').style.width=boss?`${Math.max(0,boss.hp/boss.max*100)}%`:'100%';$('nitroFill').style.transform=`scaleX(${nitro/100})`;
}
function draw(){background(1/60);
bullets.forEach(b=>drawImage(b.blue?'bullet_blue':'bullet_gold',b.x,b.y,b.r*3,b.r*5));
foes.forEach(f=>drawImage(`enemy_${f.kind+1}`,f.x,f.y,f.w,f.h));
enemyShots.forEach(b=>drawImage('bullet_red',b.x,b.y,17,25));
drops.forEach(d=>{let nm='power_'+(d.type==='speed'?'speed':d.type==='freeze'?'freeze':d.type);drawImage(nm,d.x,d.y,34,34);});
if(boss)drawImage('boss',boss.x,boss.y,boss.w,boss.h);
fx.forEach(f=>drawImage(f.big?'explosion_3':(f.t<.18?'explosion_1':'explosion_2'),f.x,f.y, f.big?210:80,f.big?210:80));
if(player&&!(player.inv>0&&Math.floor(elapsed*12)%2===0)){drawImage('player',player.x,player.y,player.w,player.h);if(nitroOn){ctx.fillStyle='#36dfff';ctx.shadowColor='#00cfff';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(player.x-10,player.y+42);ctx.lineTo(player.x,player.y+88+Math.random()*15);ctx.lineTo(player.x+10,player.y+42);ctx.fill();ctx.shadowBlur=0;}}
ctx.fillStyle='#d9f9ff';ctx.font='11px Orbitron';ctx.textAlign='left';ctx.fillText('♥'.repeat(lives)+'♡'.repeat(3-lives),14,H-18);
}
function loop(now){if(state!=='play')return;let dt=Math.min(.033,(now-last)/1000||0);last=now;update(dt);draw();requestAnimationFrame(loop);}
function coords(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
canvas.addEventListener('pointerdown',e=>{if(state!=='play')return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer=coords(e);});
canvas.addEventListener('pointermove',e=>{if(pointer){e.preventDefault();pointer=coords(e);}});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>pointer=null));
$('nitroBtn').addEventListener('pointerdown',e=>{e.preventDefault();keys.Shift=true;});['pointerup','pointercancel','pointerleave'].forEach(ev=>$('nitroBtn').addEventListener(ev,()=>keys.Shift=false));
$('startBtn').addEventListener('click',()=>{if(state==='pause'){ $('overlay').classList.add('hidden'); state='play'; last=performance.now(); requestAnimationFrame(loop); } else { start(); }});$('pauseBtn').addEventListener('click',()=>{if(state==='play'){state='pause';$('overlayTitle').innerHTML='MISSION<br><em>PAUSED</em>';$('overlayText').textContent='Take a breath, pilot. The galaxy can wait.';$('startBtn').textContent='RESUME MISSION ▶';$('overlay').classList.remove('hidden');}else if(state==='pause'){$('overlay').classList.add('hidden');state='play';last=performance.now();requestAnimationFrame(loop);}});
window.addEventListener('keydown',e=>{keys[e.key]=true;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='p')$('pauseBtn').click();if(e.key.toLowerCase()==='f'){autoFire=!autoFire;}});window.addEventListener('keyup',e=>keys[e.key]=false);
makeStars();draw();
})();