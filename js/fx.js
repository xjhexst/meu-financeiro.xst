/* ===== Toque de tecla (som sintetizado, sem arquivos) e animações leves ===== */
const TECLAS={azul:'Switch azul (clique)',thock:'Thock (grave)',suave:'Suave'};
const teclaAtual=()=>TECLAS[S.tecla]?S.tecla:'azul';
let ruido;
function audio(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function estalo(t,freq,q,vol,dur){const a=audio();if(!ruido){ruido=a.createBuffer(1,a.sampleRate*.1,a.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=ruido;f.type='bandpass';f.frequency.value=freq*(.94+Math.random()*.12);f.Q.value=q;
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur)}
function nota(t,f,vol,dur,tipo='sine'){const a=audio(),o=a.createOscillator(),g=a.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur)}
function tecla(){if(!S.sound)return;try{const t=audio().currentTime,k=teclaAtual();
if(k==='azul'){estalo(t,4200,4,.5,.018);estalo(t+.006,1800,2,.25,.03);estalo(t+.07,3200,4,.18,.015)}
else if(k==='thock'){estalo(t,700,1.5,.55,.05);nota(t,150,.16,.06,'triangle');estalo(t+.08,1100,2,.12,.02)}
else estalo(t,2200,1,.12,.02)}catch(e){}}
// os bipes antigos viram: clique (no toque) + musiquinha só nas conquistas
snd=function(f){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}if(!S.sound||f<850)return;try{const t=audio().currentTime+.06;[660,880,1320].forEach((n,i)=>nota(t+i*.08,n,.07,.18))}catch(e){}};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button,select,input[type=checkbox],.cartao,.bolso,.cat,.ri,.pfb,.tn,th,summary,.kp-sal'))tecla()},true);

const calmo=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let ultimo={x:innerWidth/2,y:innerHeight/2};
document.addEventListener('pointerdown',e=>{ultimo={x:e.clientX,y:e.clientY}},true);
function confete(){if(calmo())return;const cores=['#f472b6','#db2777','#fbbf24','#34d399','#c4b5fd'];
for(let i=0;i<22;i++){const p=document.createElement('i');p.className='cf';const a=Math.random()*6.28,r=40+Math.random()*70;
p.style.cssText=`left:${ultimo.x}px;top:${ultimo.y}px;background:${cores[i%5]};--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r-30}px`;document.body.append(p);setTimeout(()=>p.remove(),800)}}
const tg0=tg;tg=function(id){tg0(id);const i=S.items.find(x=>x.id==id);if(i&&i.paid&&!i.skip)confete()};
const toast0=toast;toast=function(m){toast0(m);if(String(m).startsWith('🎉'))confete()};
// entrada suave só quando troca de tela
let telaAntes=tab;const render0=render;render=function(){render0();if(tab!==telaAntes){telaAntes=tab;const v=$('#v');v.classList.remove('entra');void v.offsetWidth;v.classList.add('entra')}};
function trocarTecla(){const k=Object.keys(TECLAS);S.tecla=k[(k.indexOf(teclaAtual())+1)%k.length];S.sound=true;save();tecla();config()}

