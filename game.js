(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const soundBtn = document.getElementById('soundBtn');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const levelEl = document.getElementById('level');
  const statusEl = document.getElementById('status');
  const titleEl = document.getElementById('overlayTitle');
  const eyebrowEl = document.getElementById('overlayEyebrow');
  const textEl = document.getElementById('overlayText');
  const hintEl = document.getElementById('controlHint');

  const W = canvas.width, H = canvas.height;
  let state = 'ready', score = 0, best = Number(localStorage.getItem('neonDodgeBest') || 0);
  let player, obstacles = [], particles = [], stars = [], keys = {}, last = 0, spawnTimer = 0, soundOn = true, audio;
  bestEl.textContent = String(best).padStart(5, '0');

  for (let i=0;i<95;i++) stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.3,s:Math.random()*.35+.12,a:Math.random()*.6+.2});

  function beep(freq=440,duration=.07,type='sine',volume=.035) {
    if(!soundOn) return;
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.value=volume;o.connect(g);g.connect(audio.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.stop(audio.currentTime+duration); } catch(e) {}
  }
  function reset(){score=0;obstacles=[];particles=[];spawnTimer=0;player={x:W/2,y:H-70,r:14,speed:6.2};updateHud();}
  function updateHud(){scoreEl.textContent=String(Math.floor(score)).padStart(5,'0');levelEl.textContent=String(Math.floor(score/120)+1).padStart(2,'0');}
  function start(){reset();state='playing';overlay.classList.add('hidden');statusEl.textContent='DODGE INCOMING';last=performance.now();requestAnimationFrame(loop);beep(620,.12,'triangle');}
  function pause(){if(state==='playing'){state='paused';showOverlay('PAUSED','Take a breath.','The neon zone will wait for you.','RESUME GAME','Press P to continue');statusEl.textContent='GAME PAUSED';}else if(state==='paused'){state='playing';overlay.classList.add('hidden');last=performance.now();requestAnimationFrame(loop);statusEl.textContent='DODGE INCOMING';}}
  function showOverlay(eyebrow,title,desc,button,hint){eyebrowEl.textContent=eyebrow;titleEl.innerHTML=title; textEl.textContent=desc;startBtn.innerHTML=button+' <span>→</span>';hintEl.textContent=hint;overlay.classList.remove('hidden');}
  function gameOver(){state='over';beep(125,.35,'sawtooth',.05);if(score>best){best=Math.floor(score);localStorage.setItem('neonDodgeBest',best);bestEl.textContent=String(best).padStart(5,'0');}showOverlay('SIGNAL LOST','Game <span>over.</span>',`You scored ${Math.floor(score)} points. Ready for another run?`,'PLAY AGAIN','Tip: keep moving, but watch the gaps.');statusEl.textContent='RUN TERMINATED';}
  function spawn(){const r=10+Math.random()*13;obstacles.push({x:30+Math.random()*(W-60),y:-30,r,v:2.1+Math.random()*1.1+Math.min(score/180,4),h:Math.random()});}
  function burst(x,y,color,n=12){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,v=Math.random()*3+1;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,color});}}
  function movePlayer(dt){let dir=0;if(keys.ArrowLeft||keys.a||keys.A)dir--;if(keys.ArrowRight||keys.d||keys.D)dir++;player.x+=dir*player.speed*dt;player.x=Math.max(player.r+8,Math.min(W-player.r-8,player.x));}
  function update(dt){
    score+=dt*.055;spawnTimer+=dt;
    const interval=Math.max(280,850-score*1.5);if(spawnTimer>interval){spawn();spawnTimer=0;}
    movePlayer(dt/16.67);
    for(let i=obstacles.length-1;i>=0;i--){let o=obstacles[i];o.y+=o.v*dt/16.67;if(o.y>H+40)obstacles.splice(i,1);else if(Math.hypot(o.x-player.x,o.y-player.y)<o.r+player.r-3){burst(player.x,player.y,'#62f5e5',28);gameOver();return;}}
    for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt/16.67;p.y+=p.vy*dt/16.67;p.life-=dt/650;if(p.life<=0)particles.splice(i,1);}
    updateHud();
  }
  function drawShip(x,y){ctx.save();ctx.translate(x,y);ctx.shadowBlur=22;ctx.shadowColor='#62f5e5';ctx.fillStyle='#62f5e5';ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,13);ctx.lineTo(0,8);ctx.lineTo(-13,13);ctx.closePath();ctx.fill();ctx.fillStyle='#eaffff';ctx.beginPath();ctx.arc(0,-3,3.5,0,Math.PI*2);ctx.fill();ctx.restore();}
  function draw(){
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#080d20';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(102,130,210,.07)';ctx.lineWidth=1;for(let x=0;x<W;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    stars.forEach(s=>{s.y+=s.s;if(s.y>H)s.y=0;ctx.globalAlpha=s.a;ctx.fillStyle='#a9c9ff';ctx.fillRect(s.x,s.y,s.r,s.r);});ctx.globalAlpha=1;
    obstacles.forEach(o=>{ctx.save();ctx.shadowBlur=22;ctx.shadowColor='#a78bfa';ctx.fillStyle='#a78bfa';ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#f0eaff';ctx.beginPath();ctx.arc(o.x-o.r*.28,o.y-o.r*.28,o.r*.22,0,Math.PI*2);ctx.fill();ctx.restore();});
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,3,3);});ctx.globalAlpha=1;
    if(player)drawShip(player.x,player.y);
    const glow=ctx.createLinearGradient(0,H-3,0,H);glow.addColorStop(0,'#62f5e5');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,H-3,W,3);
  }
  function loop(now){if(state!=='playing')return;const dt=Math.min(now-last,34);last=now;update(dt);draw();if(state==='playing')requestAnimationFrame(loop);}
  startBtn.addEventListener('click',()=>{if(state==='paused'){pause();}else start();});
  pauseBtn.addEventListener('click',pause);
  soundBtn.addEventListener('click',()=>{soundOn=!soundOn;soundBtn.textContent=soundOn?'♫':'♪';soundBtn.style.color=soundOn?'':'#8992ac';beep(500,.06);});
  window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key.toLowerCase()==='p')pause();if(e.key==='Enter'&&(state==='ready'||state==='over'))start();});
  window.addEventListener('keyup',e=>keys[e.key]=false);
  let pointerDown=false;
  canvas.addEventListener('pointerdown',e=>{pointerDown=true;canvas.setPointerCapture(e.pointerId);setPointer(e);});
  canvas.addEventListener('pointermove',e=>{if(pointerDown&&state==='playing')setPointer(e);});
  canvas.addEventListener('pointerup',()=>pointerDown=false);
  function setPointer(e){if(!player)return;const rect=canvas.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width*W;player.x=Math.max(player.r+8,Math.min(W-player.r-8,x));}
  reset();draw();
})(); 
