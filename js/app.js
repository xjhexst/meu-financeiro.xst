const $=s=>document.querySelector(s);
const brl=v=>(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const sum=a=>a.reduce((s,i)=>s+i.value,0);
const uid=()=>Math.random().toString(36).slice(2,9);
const num=s=>{s=String(s).trim();if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s)||0};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const td=()=>fmt(new Date());
const fd=s=>s.split('-').reverse().join('/');
const addM=(s,k)=>{const[y,m,d]=s.split('-').map(Number);const dim=new Date(y,m+k,0).getDate();return fmt(new Date(y,m-1+k,Math.min(d,dim)))};
const CATS={Contas:'📄',Moradia:'🏠',Alimentação:'🍽️',Transporte:'🚗',Saúde:'💊',Lazer:'🎮',Educação:'📚',Compras:'🛍️',Assinaturas:'📱',Outros:'📦'};
const DT={Parcela:'🧾',Cartão:'💳',Recorrente:'🔁',Compromisso:'🤝'};
const ICO={...CATS,...DT};
const KEY='meu_financeiro_primeira_v1'+pfSuf(PF.ativo),OLD='jhennifer_financeiro_v1';
function seed(){return{seeded:true,salary:0,sound:true,rt:0,goals:[],aportes:[],items:[],fixos:[],cards:[]}}
// traz os dados do projeto anterior (chave jhennifer_financeiro_v1), sem duplicar descontos
function fromOld(o){const d=td().slice(0,7)+'-10',s={salary:+o.income||0,sound:o.sound!==false,rt:+o.goal||0,goals:[],aportes:[],items:[]},cm={Casa:'Moradia',Reserva:'Outros'};
(o.expenses||[]).forEach(e=>{const dv=e.kind==='divida'||e.category==='Cartões';let c=cm[e.category]||e.category;if(c==='Cartões')c=dv?'Cartão':'Outros';if(!ICO[c])c='Outros';
s.items.push({id:e.id||uid(),kind:dv?'divida':'gasto',name:e.name,value:+e.amount||0,cat:c,due:e.date||d,paid:e.status==='pago'})});
(o.wishlist||[]).forEach(g=>{const id=g.id||uid();s.goals.push({id,name:g.name,target:+g.price||0,prio:g.prio||'Média'});if(+g.saved)s.aportes.push({id:uid(),to:id,value:+g.saved,date:td(),pre:true})});
if(+o.saved)s.aportes.push({id:uid(),to:'reserva',value:+o.saved,date:td(),pre:true});return s}
function loadS(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.items))return x}catch(e){}
try{const o=PF.ativo==='p1'&&JSON.parse(localStorage.getItem(OLD));if(o&&Array.isArray(o.expenses))return fromOld(o)}catch(e){}return seed()}
let S=loadS();normS();
let tab='painel',ym=td().slice(0,7);
const defDue=()=>ym==td().slice(0,7)?td():ym+'-01';
function save(){if(S.seeded)delete S.seeded;if(typeof syStampHook==='function')syStampHook();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Armazenamento cheio: use fotos menores ou faça backup')}render()}
let ac;function snd(f=520,d=.1){try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}if(!S.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.06;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}}
let tt;function toast(m){const t=$('#to');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function tsd(){S.sound=!S.sound;snd(660);save()}
function mv(k){const[y,m]=ym.split('-').map(Number);ym=fmt(new Date(y,m-1+k,1)).slice(0,7);snd(400,.06);render()}
const mLabel=()=>{const[y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
const mi=()=>S.items.filter(i=>i.due.slice(0,7)==ym);
const ma=()=>mi().filter(i=>!i.skip);// só o que conta nos cálculos
// Indicativo de cores: verde = positivo/pago, amarelo = atenção, vermelho = negativo/a pagar
const lvl=d=>!S.salary?'':d<0?'neg':d<S.salary*.1?'amb':'pos';
const pcol=p=>p>=100?'var(--bad)':p>=80?'#fb923c':p>=60?'var(--wa)':'var(--ok)';
const rcol=p=>p>=75?'var(--ok)':p>=25?'var(--wa)':'var(--bad)';
const lateK=k=>S.items.some(i=>i.kind==k&&!i.paid&&!i.skip&&!i.nd&&i.due<td());
const LEG='<div class="lg"><span><i class="pos"></i>Positivo / pago</span><span><i class="amb"></i>Atenção</span><span><i class="neg"></i>Negativo / a pagar</span></div>';
function calc(){const it=ma(),tot=sum(it),paid=sum(it.filter(i=>i.paid&&!i.skip));const res=S.aportes.filter(a=>!a.pre&&a.date.slice(0,7)==ym).reduce((s,a)=>s+a.value,0);
return{tot,paid,pend:tot-paid,res,div:sum(it.filter(i=>i.kind=='divida'&&!i.paid)),disp:S.salary-tot-res,cash:S.salary-paid-res,pct:S.salary?tot/S.salary*100:0}}
const bar=(p,c)=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%;background:${c||'linear-gradient(90deg,var(--pri),var(--vio))'}"></i></div>`;
const empty=t=>`<div class="em">${t}</div>`;
const gSaved=g=>S.aportes.filter(a=>a.to==g.id).reduce((s,a)=>s+a.value,0);

/* ---------- sheet ---------- */
let cb;
function sheet(t,h,f,l='Salvar'){cb=f;$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn"><h3>${t}</h3>${h}<div class="bt"><button class="gh" onclick="cl()">Cancelar</button><button class="pr" onclick="ok()">${l}</button></div></div>`;$('#sh').classList.add('open');setTimeout(()=>{const i=$('#sh input:not([type=file])');i&&i.focus()},80)}
function cl(){$('#sh').classList.remove('open')}
function ok(){if(cb()){cl();snd(720);save()}}

/* ---------- ações ---------- */
function editSalary(){sheet('Salário mensal',`<label>Valor líquido (R$)<input id="f1" inputmode="decimal" value="${S.salary||''}" placeholder="0,00"></label>`,()=>{const v=num($('#f1').value);if(!(v>=0))return toast('Valor inválido');S.salary=v;return true})}
function editRT(){sheet('Meta da reserva',`<label>Quanto quer juntar (R$)<input id="f1" inputmode="decimal" value="${S.rt||''}" placeholder="Ex.: 6000"></label>`,()=>{S.rt=num($('#f1').value);return true})}
const mnome=s=>{const[y,m]=s.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long'})};
function itemForm(kind,id,fixo){const i=id?S.items.find(x=>x.id==id):{name:'',value:'',cat:kind=='gasto'?'Alimentação':'Cartão',due:'',nd:true};kind=i.kind||kind;
const o=Object.keys(kind=='gasto'?CATS:DT).map(k=>`<option ${k==i.cat?'selected':''}>${k}</option>`).join('');
sheet(id?'Editar lançamento':kind=='gasto'?'Novo gasto':'Nova dívida ou compromisso',`<label>Nome<input id="f1" value="${esc(i.name)}" placeholder="Ex.: Mercado"></label><label>Valor (R$)<input id="f2" inputmode="decimal" value="${i.value}" placeholder="0,00"></label><label>${kind=='gasto'?'Categoria':'Tipo'}<select id="f3">${o}</select></label><label>Vencimento <span style="color:var(--vio)">(opcional)</span><input id="f4" type="date" value="${i.nd?'':i.due}"></label><small style="display:block;margin:-4px 0 10px">Sem data, a conta fica no mês que está aberto (${mLabel()}).</small>${kind=='divida'&&S.cards.length?`<label>Cartão de crédito (opcional)<select id="f7"><option value="">Nenhum</option>${S.cards.map(c=>`<option value="${c.id}" ${c.id===i.card?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:''}${i.fx&&S.fixos.some(f=>f.id===i.fx)?'<small style="display:block;margin-bottom:10px">Conta fixa: a mudança aqui vale só para este mês. Para mudar todos, use o quadro Gastos fixos.</small>':`<label class="chk"><input type="checkbox" id="f6" ${fixo?'checked':''}> Gasto fixo (repete todo mês)</label>`}${id?'':'<label>Repetir por quantos meses? (parcelas e contas fixas)<input id="f5" type="number" min="1" max="60" value="1"></label>'}`,()=>{
const name=$('#f1').value.trim(),v=num($('#f2').value),due=$('#f4').value,cat=$('#f3').value;
if(!name||!(v>0))return toast('Preencha nome e valor');
const nd=!due,base=due||(id?i.due.slice(0,7):ym)+'-01';
const card=$('#f7')?$('#f7').value:(i.card||''),fx=$('#f6')&&$('#f6').checked;
if(id){Object.assign(i,{name,value:v,cat,due:base,nd,card});delete i.auto;if(fx)tornarFixo(i)}
else if(fx){const it={id:'',kind,name,value:v,cat,due:base,nd,paid:false,card};tornarFixo(it);it.id='fx_'+it.fx+'_'+base.slice(0,7);S.items.push(it)}
else{const n=Math.max(1,Math.min(60,+$('#f5').value||1));for(let k=0;k<n;k++)S.items.push({id:uid(),kind,name:n>1?`${name} (${k+1}/${n})`:name,value:v,cat,due:addM(base,k),nd,paid:false,card})}
return true})}
function adiar(id){const i=S.items.find(x=>x.id==id);i.due=addM(i.due,1);i.moved=true;delete i.auto;snd(600);save();toast('Adiada para '+(i.nd?mnome(i.due):fd(i.due))+' (próximo mês)')}
function dupForm(id){const i=S.items.find(x=>x.id==id);
sheet('Duplicar “'+esc(i.name)+'”',`<p style="margin:0 0 12px;font-size:13px;color:var(--mu)">Cria uma cópia (não paga) em <b style="color:var(--tx)">${mnome(addM(i.due,1))}</b>. Esta conta continua em ${mnome(i.due)}.</p><label>Repetir nos próximos quantos meses?<input id="f1" type="number" min="1" max="24" value="1"></label>`,()=>{
const n=Math.max(1,Math.min(24,+$('#f1').value||1));let c=0;
for(let k=1;k<=n;k++){const d=addM(i.due,k);if(S.items.some(x=>x.name==i.name&&x.value==i.value&&x.due.slice(0,7)==d.slice(0,7)))continue;S.items.push({id:uid(),kind:i.kind,name:i.name,value:i.value,cat:i.cat,due:d,nd:!!i.nd,paid:false,card:i.card||''});c++}
if(!c){toast('Já existe uma cópia igual nesse período');return false}
toast(c==1?'Duplicada para '+mnome(addM(i.due,n)):'Duplicada em '+c+' meses seguintes');return true},'Duplicar')}
function menu(id){const i=S.items.find(x=>x.id==id),A=[];
if(!i.paid&&!i.skip)A.push(['⏭','Adiar para o próximo mês',(i.nd?'Passa para '+mnome(addM(i.due,1)):'Passa a vencer em '+fd(addM(i.due,1)))+' e sai deste mês',()=>adiar(id)]);
A.push(i.skip?['↩','Voltar a considerar','Volta a entrar nos cálculos',()=>{i.skip=false;delete i.auto;snd(700);save();toast('Conta considerada novamente')}]:['🚫','Desconsiderar','Sai dos cálculos, mas continua na lista',()=>{i.skip=true;delete i.auto;snd(300);save();toast('Desconsiderada: não conta nos cálculos')}]);
A.push(['⧉','Duplicar para o próximo mês','Cria uma cópia em '+mnome(addM(i.due,1)),()=>dupForm(id)],['✎','Editar','Nome, valor, categoria e vencimento (opcional)',()=>itemForm(i.kind,id)],['🗑','Excluir','Remove de vez',()=>del(id)]);
window.__A=A;$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn"><h3>${esc(i.name)}</h3><small>${brl(i.value)} · ${i.nd?'sem vencimento':'vence '+fd(i.due)}</small><div style="height:10px"></div>${A.map((x,n)=>`<button class="ac" onclick="act(${n})"><span>${x[0]}</span><div><b>${x[1]}</b><small>${x[2]}</small></div></button>`).join('')}<button class="gh" style="width:100%;margin-top:4px" onclick="cl()">Fechar</button></div>`;$('#sh').classList.add('open')}
function act(n){const f=window.__A[n][3];cl();f()}
function tg(id){const i=S.items.find(x=>x.id==id);if(i.skip)return toast('Conta desconsiderada. Volte a considerar para marcar como paga.');i.paid=!i.paid;delete i.auto;snd(i.paid?880:440);save()}
function del(id){const i=S.items.find(x=>x.id==id);sheet('Excluir lançamento?',`<p style="margin:0 0 12px">“${esc(i.name)}” (${brl(i.value)}) será removido.</p>`,()=>{const f=i.fx&&S.fixos.find(x=>x.id===i.fx);if(f)f.x=[...new Set([...(f.x||[]),fxMes(i)])];S.items=S.items.filter(x=>x.id!=id);return true},'Excluir')}
let gImg='',gCr={z:1,x:.5,y:.5},gflt='todas',dr=null;
const cropStyle=c=>{c=c||{z:1,x:.5,y:.5};return`object-position:${c.x*100}% ${c.y*100}%;transform-origin:${c.x*100}% ${c.y*100}%;transform:scale(${c.z})`};
const c01=v=>Math.max(0,Math.min(1,v));
const phHtml=()=>gImg?`<img id="pi" src="${gImg}" alt="" draggable="false" style="${cropStyle(gCr)}"><span class="ph-hint">✥ Arraste para ajustar</span><button class="phx" type="button" onclick="gClear()" aria-label="Remover foto">✕</button>`:'<span>📷<br>Toque ou arraste uma imagem aqui</span>';
function gClear(){gImg='';gCr={z:1,x:.5,y:.5};$('#ph').innerHTML=phHtml();$('#zr').style.display='none'}
function upCr(){const i=$('#pi');if(i)i.style.cssText=cropStyle(gCr)}
function gz(){gCr.z=$('#gz').value/100;upCr()}
function gReset(){gCr={z:1,x:.5,y:.5};$('#gz').value=100;upCr();snd(500,.06)}
document.addEventListener('pointerdown',e=>{const p=e.target.closest&&e.target.closest('#ph');if(!p||!gImg||e.target.closest('.phx'))return;dr={x:e.clientX,y:e.clientY,w:p.clientWidth,h:p.clientHeight};try{p.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener('pointermove',e=>{if(!dr)return;gCr.x=c01(gCr.x-(e.clientX-dr.x)/dr.w);gCr.y=c01(gCr.y-(e.clientY-dr.y)/dr.h);dr.x=e.clientX;dr.y=e.clientY;upCr()});
document.addEventListener('pointerup',()=>{dr=null});document.addEventListener('pointercancel',()=>{dr=null});
function readImg(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.78))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
async function pickImg(i){const f=i.files[0];i.value='';await setImgFile(f)}
async function setImgFile(f){if(!f)return;if(!/^image\//.test(f.type||'')&&!/\.(jpe?g|png|webp|gif|bmp|avif|heic)$/i.test(f.name||'')){toast('Esse arquivo não é uma imagem');return}try{gImg=await readImg(f);gCr={z:1,x:.5,y:.5};$('#ph').innerHTML=phHtml();$('#gz').value=100;$('#zr').style.display='flex';snd(640,.08)}catch(e){toast('Não consegui abrir essa imagem')}}
/* arrastar e soltar (ou colar) uma imagem no quadro da foto da meta */
const dzOn=()=>$('#sh').classList.contains('open')&&document.getElementById('ph');
const temArq=e=>[...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files');
['dragenter','dragover'].forEach(t=>document.addEventListener(t,e=>{if(!temArq(e))return;e.preventDefault();if(dzOn()){e.dataTransfer.dropEffect='copy';$('#ph').classList.add('drop')}else e.dataTransfer.dropEffect='none'}));
document.addEventListener('dragleave',e=>{const p=document.getElementById('ph');if(p&&(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('#sh')))p.classList.remove('drop')});
document.addEventListener('drop',e=>{if(!temArq(e))return;e.preventDefault();const p=document.getElementById('ph');p&&p.classList.remove('drop');if(!dzOn())return;const fs=[...e.dataTransfer.files];const f=fs.find(x=>/^image\//.test(x.type))||fs[0];setImgFile(f)});
document.addEventListener('paste',e=>{if(!dzOn())return;const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(x=>/^image\//.test(x.type));if(f){e.preventDefault();setImgFile(f)}});
function goalForm(id){const g=id?S.goals.find(x=>x.id==id):{name:'',target:'',prio:'Média',dl:'',img:''};gImg=g.img||'';gCr=g.cr?{...g.cr}:{z:1,x:.5,y:.5};
sheet(id?'Editar meta':'Nova meta',`<div class="ph" id="ph" onclick="if(!gImg)$('#gf').click()">${phHtml()}</div><div class="zr" id="zr" style="display:${gImg?'flex':'none'}"><span>🔍</span><input type="range" id="gz" min="100" max="300" value="${Math.round(gCr.z*100)}" oninput="gz()" aria-label="Zoom da imagem"><button type="button" class="qk" onclick="gReset()">Resetar</button><button type="button" class="qk" onclick="$('#gf').click()">Trocar foto</button></div><input type="file" id="gf" accept="image/*" style="display:none" onchange="pickImg(this)"><label>O que você quer comprar?<input id="f1" value="${esc(g.name)}" placeholder="Ex.: Notebook"></label><label>Valor desejado (R$)<input id="f2" inputmode="decimal" value="${g.target}" placeholder="0,00"></label><label>Prioridade<select id="f3">${['Alta','Média','Baixa'].map(p=>`<option ${p==g.prio?'selected':''}>${p}</option>`).join('')}</select></label><label>Quero conquistar até (opcional)<input id="f4" type="month" value="${g.dl||''}"></label>`,()=>{
const name=$('#f1').value.trim(),t=num($('#f2').value);if(!name||!(t>0))return toast('Preencha nome e valor');
const d={name,target:t,prio:$('#f3').value,dl:$('#f4').value,img:gImg,cr:{...gCr}};
if(id)Object.assign(g,d);else S.goals.push({id:uid(),...d});return true})}
function delGoal(id){const g=S.goals.find(x=>x.id==id);sheet('Excluir meta?',`<p style="margin:0 0 12px">“${esc(g.name)}” e os valores guardados nela serão removidos.</p>`,()=>{S.goals=S.goals.filter(x=>x.id!=id);S.aportes=S.aportes.filter(a=>a.to!=id);return true},'Excluir')}
function aporteForm(to){const g=to=='reserva'?null:S.goals.find(x=>x.id==to),fal=g?Math.max(0,g.target-gSaved(g)):0;
const q=[25,50,100].map(v=>`<button type="button" class="qk" onclick="$('#f1').value='${v}'">+${v}</button>`).join('')+(fal>0?`<button type="button" class="qk" onclick="$('#f1').value='${fal.toFixed(2).replace('.',',')}'">Falta ${brl(fal)}</button>`:'');
sheet(to=='reserva'?'Depositar na reserva':'Guardar para “'+esc(g.name)+'”',`<label>Valor (R$)<input id="f1" inputmode="decimal" placeholder="0,00"></label><div class="qks">${q}</div><label>Data<input id="f2" type="date" value="${defDue()}"></label>`,()=>{
const v=num($('#f1').value);if(!(v>0))return toast('Informe o valor');if(v>Math.max(0,calc().disp))toast('Atenção: passa do que está disponível');
S.aportes.push({id:uid(),to,value:v,date:$('#f2').value||td()});if(g&&gSaved(g)>=g.target){toast('🎉 Meta conquistada: '+g.name+'!');snd(980,.25)}return true})}
function delA(id){S.aportes=S.aportes.filter(a=>a.id!=id);snd(300);save()}
function chk(v){const x=num(v),c=calc(),r=$('#pr');if(!x){r.innerHTML='';return}
const left=c.disp-x;let k,m;
if(left<0){k='bad';m=`Não cabe: passa do disponível em ${brl(-left)}. Deixe para o próximo mês ou divida em parcelas.`}
else if(left<S.salary*.1){k='warn';m=`Cabe, mas deixa só ${brl(left)} livres. Pense bem antes.`}
else{k='ok';m=`Cabe no orçamento. Sobram ${brl(left)} depois dessa compra.`}
r.innerHTML=`<div class="in ${k}">${m}</div>`}

/* ---------- inteligência ---------- */
function insights0(c){const a=[];if(!S.salary)return[['warn','Informe seu salário para eu calcular tudo por você.']];
const p=c.pct.toFixed(0);
if(c.pct>=100)a.push(['bad',`Suas despesas passam da renda em ${brl(c.tot-S.salary)}. Priorize o essencial e adie compras.`]);
else if(c.pct>=80)a.push(['warn',`${p}% da renda já está comprometida. Evite novos gastos neste mês.`]);
else if(c.pct>=60)a.push(['warn',`${p}% da renda comprometida. Acompanhe de perto os próximos gastos.`]);
else if(c.tot)a.push(['ok',`Bom controle: só ${p}% da renda está comprometida.`]);
if(c.disp>=0&&c.disp<S.salary*.1)a.push(['bad',`Seu saldo está perto de zero (${brl(c.disp)}). Segure os gastos extras.`]);
const it=ma().filter(i=>!i.paid),late=it.filter(i=>!i.nd&&i.due<td()),lim=fmt(new Date(Date.now()+3*864e5)),soon=it.filter(i=>!i.nd&&i.due>=td()&&i.due<=lim);
if(late.length)a.push(['bad',`${late.length} conta(s) em atraso somando ${brl(sum(late))}. Pague primeiro para evitar juros.`]);
if(soon.length)a.push(['warn',`${soon.length} conta(s) vencem nos próximos dias (${brl(sum(soon))}).`]);
const g=ma().filter(i=>i.kind=='gasto'),gt=sum(g);
if(gt>0){const m={};g.forEach(i=>m[i.cat]=(m[i.cat]||0)+i.value);const[k,v]=Object.entries(m).sort((x,y)=>y[1]-x[1])[0];if(v/gt>.4&&g.length>2)a.push(['warn',`${k} concentra ${(v/gt*100).toFixed(0)}% dos seus gastos. Vale revisar essa categoria.`])}
if(!c.res&&c.disp>0)a.push(['ok',`Sugestão: separe ${brl(S.salary*.1)} (10%) para a reserva neste mês.`]);
if(c.disp<0){const cand=ma().filter(i=>!i.paid).sort((x,y)=>x.value-y.value),pick=cand.find(i=>i.value>=-c.disp)||cand[cand.length-1];if(pick)a.push(['warn',`Sugestão: adie “${esc(pick.name)}” (${brl(pick.value)}) para o próximo mês${pick.value>=-c.disp?' e seu saldo volta ao positivo.':' para aliviar este mês.'}`,pick.id])}
return a}

/* ---------- telas ---------- */
function row(i){const late=!i.paid&&!i.skip&&!i.nd&&i.due<td(),soon=!i.paid&&!i.skip&&!i.nd&&!late&&i.due<=fmt(new Date(Date.now()+3*864e5));const[y,m,d]=i.due.split('-');
return `<div class="row ${i.skip?'skip':i.paid?'paid':late?'late':soon?'soon':'pend'}"><button class="ck" onclick="tg('${i.id}')" aria-label="Marcar como pago">${i.paid?'✓':''}</button><div class="ri" onclick="itemForm('${i.kind}','${i.id}')"><b>${esc(i.name)}</b><small>${ICO[i.cat]||'📦'} ${i.cat}${i.nd?' · sem vencimento':' · vence '+d+'/'+m}${late?' · <span class="neg">atrasada</span>':i.paid?' · <span class="pos">paga</span>':soon?' · <span class="amb">vence em breve</span>':''}${i.skip?' · <span class="mu">desconsiderada</span>':i.moved&&!i.paid?' · <span class="amb">adiada</span>':''}</small></div><div class="rv">${i.paid?'':'− '}${brl(i.value)}</div><button class="x dots" onclick="menu('${i.id}')" aria-label="Mais ações">⋯</button></div>`}
function pPainel(c){const col=pcol(c.pct),pv=ymAdd(ym,-1);
const ins=insights(c).map(([k,m,id])=>`<div class="in ${k}"><span>${k=='ok'?'✅':k=='warn'?'⚠️':'🚨'}</span><span>${m}${id?`<br><button class="gh sm" onclick="adiar('${id}')">⏭ Adiar para o próximo mês</button>`:''}</span></div>`).join('');
return `${S.salary?'':`<div class="card" onclick="editSalary()">👋 Para começar, informe seu salário mensal.<br><b style="color:var(--vio)">Toque aqui</b></div>`}
<div class="kpis"><div class="card hero h-${lvl(c.disp)}"><div class="hh"><small>Disponível para gastar</small>${stB(c)}</div><div class="big ${lvl(c.disp)}">${brl(c.disp)}</div><small>Em conta agora <b class="${lvl(c.cash)}">${brl(c.cash)}</b> · A pagar <b class="${c.pend?'neg':'pos'}">${brl(c.pend)}</b></small><small class="pcsal" onclick="editSalary()">Salário <b class="pos">+ ${brl(S.salary)}</b></small></div>
<div class="grid"><div class="card kp-sal" onclick="editSalary()"><small>Salário</small><b class="pos">+ ${brl(S.salary)}</b></div><div class="card"><small>Despesas</small><span class="bdg ${pcl(c.pct)}">${c.pct.toFixed(0)}%</span><b class="neg">− ${brl(c.tot)}</b>${dlt(c.tot,mTot(pv),false)}</div><div class="card"><small>Dívidas pendentes</small><span class="bdg ${c.div?'neg':'pos'}">${c.div?'a pagar':'quitadas'}</span><b class="${c.div?'neg':'pos'}">${brl(c.div)}</b></div><div class="card"><small>Reservado no mês</small>${S.rt?`<span class="bdg pos">${Math.min(100,sum(S.aportes.filter(a=>a.to=='reserva'))/S.rt*100).toFixed(0)}% da meta</span>`:''}<b class="pos">${brl(c.res)}</b>${dlt(c.res,mRes(pv),true)}</div></div></div>${LEG}${chartHtml(c)}
<div class="r3">${stCard()}${barsCard(c)}</div>
<div class="r4"><div class="col"><div class="card"><div class="cl" style="border:0;padding:0"><span>Renda comprometida</span><b style="color:${col}">${c.pct.toFixed(0)}%</b></div>${bar(c.pct,col)}</div>${catCard()}</div><div class="col"><h4>Orientações</h4>${ins}<h4>Posso comprar?</h4><div class="card"><label style="font-size:12px;color:var(--mu)">Valor da compra (R$)</label><input id="pc" inputmode="decimal" placeholder="0,00" oninput="chk(this.value)" style="width:100%;margin-top:6px;background:#131315;color:var(--tx);border:1px solid #47474d;border-radius:10px;padding:11px;font:inherit;font-size:16px"><div id="pr"></div></div></div></div>
<button class="pr" style="width:100%;margin-top:6px" onclick="pdfForm()">📄 Relatório em PDF</button>
<div class="two" style="margin-top:8px"><button class="gh" onclick="expo()">⬇ Backup</button><button class="gh" onclick="$('#imf').click()">⬆ Restaurar</button></div><input type="file" id="imf" accept=".json" hidden onchange="impo(this)">`}
function pGastos(c){const it=mi().filter(i=>i.kind=='gasto');
return `<div class="card hero h-${lvl(c.disp)}"><div class="hh"><small>Caixinha de gastos</small>${stB(c)}</div><div class="cl"><span>Salário</span><b class="pos">+ ${brl(S.salary)}</b></div><div class="cl"><span>− Gastos e dívidas do mês</span><b class="neg">− ${brl(c.tot)}</b></div><div class="cl"><span>− Reservado</span><b class="vi">− ${brl(c.res)}</b></div><div class="cl tt"><span>= Disponível</span><b class="${lvl(c.disp)}">${brl(c.disp)}</b></div></div>${LEG}
${fixosCard('gasto')}<h4><span>Gastos de ${mLabel()}</span><span>${brl(sum(it.filter(i=>!i.skip)))}</span></h4>${skN(it)}${toolbar('gasto')}<div id="glist">${lst('gasto')}</div><button class="fab" onclick="itemForm('gasto')" aria-label="Novo gasto">＋</button>`}
function pDividas(c){const it=mi().filter(i=>i.kind=='divida');
return `<div class="grid"><div class="card"><small>A pagar</small><b class="${c.div?'neg':'pos'}">${brl(c.div)}</b></div><div class="card"><small>Já quitado</small><b class="pos">${brl(sum(it.filter(i=>!i.skip&&i.paid)))}</b></div></div>
${cardsHtml()}${S.fixos.some(f=>f.kind=='divida')?fixosCard('divida'):''}<h4><span>Dívidas e compromissos de ${mLabel()}</span></h4>${skN(it)}${toolbar('divida')}<div id="glist">${lst('divida')}</div><button class="fab" onclick="itemForm('divida')" aria-label="Nova dívida">＋</button>`}
function setGF(f){gflt=f;snd(480,.06);render()}
const mDiff=dl=>{const[y,m]=dl.split('-').map(Number),n=new Date();return(y-n.getFullYear())*12+(m-1-n.getMonth())};
function pMetas(){const o={Alta:0,'Média':1,Baixa:2},pc={Alta:'pa','Média':'pm',Baixa:'pb'},c=calc();
const all=S.goals.map(g=>{const s=gSaved(g);return{g,s,fal:Math.max(0,g.target-s),done:s>=g.target}});
const tt=all.reduce((a,x)=>a+x.g.target,0),ts=all.reduce((a,x)=>a+Math.min(x.s,x.g.target),0),nd=all.filter(x=>x.done).length;
const it=all.filter(x=>gflt=='todas'||(gflt=='feitas'?x.done:!x.done)).sort((a,b)=>o[a.g.prio]-o[b.g.prio]||a.fal-b.fal);
const card=({g,s,fal,done})=>{const p=Math.min(100,s/g.target*100);let dl='';
if(g.dl&&!done){const n=mDiff(g.dl),[y,m]=g.dl.split('-');if(n<0)dl=`<span class="neg">⏰ O prazo de ${m}/${y} já passou</span>`;else{const per=fal/(n+1);dl=`<span class="${per>Math.max(0,c.disp)?'neg':'pos'}">📅 Guarde ${brl(per)}/mês até ${m}/${y}</span>`}}
const im=g.img&&g.img.startsWith('data:image/')?`<img src="${g.img}" alt="" style="${cropStyle(g.cr)}">`:'<span class="wph">🎁</span>';
return `<div class="wc"><div class="wi">${im}<span class="chip ${pc[g.prio]} wp">${g.prio.toUpperCase()}</span>${done?'<span class="wd">🎉 Conquistada</span>':''}</div><div class="wb"><div class="wn"><b>${esc(g.name)}</b><span class="wpct">${p.toFixed(0)}%</span></div>${bar(p,done?'var(--ok)':'')}<div class="wm"><span class="pos">Guardado ${brl(s)}</span><span>Meta ${brl(g.target)}</span></div><div class="wf">${done?'<span class="pos">Você já tem o valor total!</span>':`Faltam <b class="lil">${brl(fal)}</b>`}${dl?'<br>'+dl:''}</div><div class="wa"><button class="pr" onclick="aporteForm('${g.id}')">＋ Guardar</button><button class="gh" onclick="goalForm('${g.id}')" aria-label="Editar">✎</button><button class="gh" onclick="delGoal('${g.id}')" aria-label="Excluir">🗑</button></div></div></div>`};
return `${S.goals.length?`<div class="card hero"><small>Lista de desejos</small><div class="big ${tt-ts>0?'lil':'pos'}">${brl(tt-ts)}</div><small>faltam para realizar tudo · ${nd} de ${S.goals.length} conquistada${S.goals.length>1?'s':''}</small>${bar(tt?ts/tt*100:0)}<small>Guardado ${brl(ts)} de ${brl(tt)}</small></div>
<div class="fl">${[['todas','Todas'],['andamento','Em andamento'],['feitas','Conquistadas']].map(([k,l])=>`<button class="${gflt==k?'on':''}" onclick="setGF('${k}')">${l}</button>`).join('')}</div>`:''}
${it.map(card).join('')||empty(S.goals.length?'Nada por aqui neste filtro.':'Nenhuma meta ainda.<br>Toque no ＋ e cadastre o que deseja, com foto.')}<button class="fab" onclick="goalForm()" aria-label="Nova meta">＋</button>`}
function pReserva(){const h=S.aportes.filter(a=>a.to=='reserva').sort((a,b)=>b.date.localeCompare(a.date)),tot=sum(h),t=S.rt||0,p=t?tot/t*100:0;
const mo=t>tot&&S.salary?Math.ceil((t-tot)/(S.salary*.1)):0;
return `<div class="card hero"><small>Reserva de emergência</small><div class="big pos">${brl(tot)}</div>${bar(p,t?rcol(p):'')}<small>${t?`Meta ${brl(t)} · ${Math.min(100,p).toFixed(0)}% · faltam ${brl(Math.max(0,t-tot))}`:'Defina quanto quer juntar'}</small>${mo?`<br><small>Guardando 10% do salário, chega lá em cerca de ${mo} ${mo>1?'meses':'mês'}.</small>`:''}</div>
<div class="two"><button class="pr" onclick="aporteForm('reserva')">＋ Depositar</button><button class="gh" onclick="editRT()">🎯 Definir meta</button></div>
<h4>Depósitos</h4>${h.map(a=>`<div class="row inc"><div class="ri"><b class="pos">+ ${brl(a.value)}</b><small>${a.pre?'Saldo anterior':fd(a.date)}</small></div><button class="x" onclick="delA('${a.id}')" aria-label="Excluir">🗑</button></div>`).join('')||empty('Nenhum depósito ainda.')}`}

/* ---------- Relatório em PDF (gerado no próprio aparelho, sem internet) ---------- */
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const tw=(s,z,b)=>{let w=0;for(const ch of String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'')){const c=ch.charCodeAt(0);w+=c>=32&&c<=126?HW[c-32]:556}return w*z/1000*(b?1.06:1)};
const pe=s=>{let o='';for(const ch of String(s).replace(/\u00a0/g,' ')){let c=ch.codePointAt(0);const m={'•':149,'—':151,'–':150,'“':147,'”':148,'’':146,'‘':145,'−':45};if(m[ch])c=m[ch];else if(c>255)continue;o+=c<32?' ':c>126?'\\'+c.toString(8).padStart(3,'0'):(ch==='('||ch===')'||ch==='\\')?'\\'+ch:ch}return o};
const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(' ');
const fit=(s,w,z)=>{s=String(s);if(tw(s,z)<=w)return s;while(s.length>1&&tw(s+'...',z)>w)s=s.slice(0,-1);return s+'...'};
const wrapT=(s,w,z)=>{const out=[];let l='';for(const wd of String(s).split(/\s+/)){const t=l?l+' '+wd:wd;if(tw(t,z)>w&&l){out.push(l);l=wd}else l=t}if(l)out.push(l);return out};
function mkPdf(){const pages=[];let cur;const np=()=>{cur=[];pages.push(cur)};np();
return{page:np,
rect:(x,y,w,h,c)=>cur.push(`${rgb(c)} rg ${x} ${y} ${w} ${h} re f`),
line:(x1,y1,x2,y2,c)=>cur.push(`${rgb(c)} RG .6 w ${x1} ${y1} m ${x2} ${y2} l S`),
text:(x,y,s,z=9,c='#111111',b=false,al='l')=>{if(al==='r')x-=tw(s,z,b);else if(al==='c')x-=tw(s,z,b)/2;cur.push(`BT /F${b?2:1} ${z} Tf ${rgb(c)} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${pe(s)}) Tj ET`)},
out(){const n=pages.length;pages.forEach((p,i)=>{cur=p;const t=`Meu Financeiro  •  relatório de ${pfNome()}  •  página ${i+1} de ${n}`;cur.push(`${rgb('#cccccc')} RG .5 w 40 38 m 555 38 l S`,`BT /F1 8 Tf ${rgb('#888888')} rg ${(297.5-tw(t,8)/2).toFixed(1)} 26 Td (${pe(t)}) Tj ET`)});
const o=[];o[1]='<< /Type /Catalog /Pages 2 0 R >>';o[2]=`<< /Type /Pages /Kids [${pages.map((_,i)=>`${5+i*2} 0 R`).join(' ')}] /Count ${n} >>`;
o[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';o[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
pages.forEach((p,i)=>{const s=p.join('\n');o[5+i*2]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+i*2} 0 R >>`;o[6+i*2]=`<< /Length ${s.length} >>\nstream\n${s}\nendstream`});
let pdf='%PDF-1.4\n';const off=[];for(let i=1;i<o.length;i++){off[i]=pdf.length;pdf+=`${i} 0 obj\n${o[i]}\nendobj\n`}
const x=pdf.length;pdf+=`xref\n0 ${o.length}\n0000000000 65535 f \n`+off.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${o.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
return new Uint8Array(pdf.length).map((_,i)=>pdf.charCodeAt(i))}}}
function buildPdf(op){const D=mkPdf(),c=calc(),H=842,L=40,R=555,GR='#059669',RD='#dc2626',AM='#d97706',PU='#8f8f98';
const items=mi().slice().sort((a,b)=>a.due.localeCompare(b.due)),rows=items.filter(i=>!i.skip),mn=mLabel().replace(/^./,x=>x.toUpperCase());
D.rect(0,H-84,595,84,'#222225');D.rect(0,H-88,595,4,PU);
D.text(L,H-40,'Relatório financeiro',22,'#ffffff',true);D.text(L,H-62,pfNome()+'  •  '+mn,11,'#dddddf');D.text(R,H-62,'Gerado em '+fd(td()),9,'#dddddf',false,'r');
let y=H-118;
const dc=c.disp<0?RD:S.salary&&c.disp<S.salary*.1?AM:GR,pc=c.pct>=100?RD:c.pct>=80?'#ea580c':c.pct>=60?AM:GR;
const cards=[['SALÁRIO','+ '+brl(S.salary),GR],['GASTOS DO MÊS','- '+brl(c.tot),RD],['JÁ PAGO',brl(c.paid),GR],['A PAGAR',brl(c.pend),c.pend?RD:GR],['DISPONÍVEL',brl(c.disp),dc],['DÍVIDAS PENDENTES',brl(c.div),c.div?RD:GR],['GUARDADO NO MÊS',brl(c.res),PU],['RENDA COMPROMETIDA',c.pct.toFixed(0)+'%',pc]];
const cw=(R-L-24)/4,ch=46;
cards.forEach(([t,v,col],k)=>{const x=L+(k%4)*(cw+8),yy=y-Math.floor(k/4)*(ch+8);D.rect(x,yy-ch,cw,ch,'#f7f7f7');D.rect(x,yy-ch,3,ch,col);D.text(x+10,yy-15,t,7,'#72727c',true);D.text(x+10,yy-35,v,12.5,col,true)});
y-=2*(ch+8)+14;
const need=h=>{if(y<h+50){D.page();y=H-50}};
const cols=[[L+6,'Conta'],[222,'Categoria'],[302,'Tipo'],[352,'Vence'],[398,'Situação']];
const thead=()=>{D.rect(L,y-17,R-L,17,'#3a3a3e');cols.forEach(([x,t])=>D.text(x,y-12,t,8,'#ffffff',true));D.text(R-6,y-12,'Valor',8,'#ffffff',true,'r');y-=17};
D.text(L,y-4,'Relação de gastos e dívidas',12,'#222225',true);y-=14;thead();
rows.forEach((i,k)=>{if(y<70){D.page();y=H-50;thead()}
const late=!i.paid&&!i.nd&&i.due<td(),st=i.paid?['Paga',GR]:late?['Atrasada',RD]:i.moved?['Adiada',AM]:['Pendente','#b45309'],[,m,d]=i.due.split('-').map(Number);
if(k%2===0)D.rect(L,y-17,R-L,17,'#fbfbfc');
D.text(L+6,y-12,fit(i.name,172,9),9);D.text(222,y-12,fit(i.cat,74,9),9,'#444444');D.text(302,y-12,i.kind=='divida'?'Dívida':'Gasto',9,'#444444');D.text(352,y-12,i.nd?'-':pd2(d)+'/'+pd2(m),9,'#444444');D.text(398,y-12,st[0],9,st[1],true);D.text(R-6,y-12,(i.paid?'':'- ')+brl(i.value),9,i.paid?GR:RD,true,'r');y-=17});
if(!rows.length){D.text(L+6,y-14,'Nenhum lançamento neste mês.',9,'#777777');y-=24}
D.line(L,y-2,R,y-2,'#222225');D.text(L+6,y-16,`Total (${rows.length} lançamento${rows.length==1?'':'s'})`,9,'#111111',true);D.text(R-6,y-16,brl(c.tot),10,RD,true,'r');y-=36;
const sk=items.filter(i=>i.skip);
if(sk.length){need(40);D.text(L,y,'Contas desconsideradas neste mês (não entram nos totais)',9.5,'#72727c',true);y-=14;sk.forEach(i=>{need(16);D.text(L+6,y,fit(i.name,300,9)+'  -  '+brl(i.value),9,'#888888');y-=13});y-=10}
if(op.extra){need(70);D.text(L,y,'Reserva e metas',12,'#222225',true);y-=17;
const rs=sum(S.aportes.filter(a=>a.to=='reserva')),rp=S.rt?Math.min(100,rs/S.rt*100):0;
D.text(L+6,y,'Reserva de emergência: '+brl(rs)+(S.rt?' de '+brl(S.rt)+' ('+rp.toFixed(0)+'%)':''),9.5);y-=15;
S.goals.forEach(g=>{need(16);const s=gSaved(g),p=Math.min(100,s/g.target*100);D.text(L+6,y,fit(`${g.name} (prioridade ${g.prio.toLowerCase()})`,300,9),9);D.text(R-6,y,`${brl(s)} de ${brl(g.target)} • ${p.toFixed(0)}%`,9,p>=100?GR:'#444444',false,'r');y-=14});y-=10}
if(op.note){need(50);D.text(L,y,'Observação',11,'#222225',true);y-=15;wrapT(op.note,R-L-12,9.5).forEach(l=>{need(14);D.text(L+6,y,l,9.5,'#333333');y-=13});y-=10}
need(86);D.text(L,y,'Ciência dos responsáveis',11,'#222225',true);y-=44;
[[L,'Assinatura - Pai'],[R-230,'Assinatura - Mãe']].forEach(([x,t])=>{D.line(x,y,x+230,y,'#555555');D.text(x,y-12,t,8,'#777777')});
return D.out()}
const pd2=n=>String(n).padStart(2,'0');
function pdfForm(){sheet('Relatório em PDF',`<p style="margin:0 0 12px;font-size:13px;color:var(--mu)">Gera um PDF de <b style="color:var(--tx)">${mLabel()}</b> com o resumo, a relação de gastos e dívidas e espaço para a ciência do pai e da mãe. Para outro mês, troque o mês no topo antes.</p><label>Observação para seus pais (opcional)<input id="rn" maxlength="220" placeholder="Ex.: pago o cartão no dia 10"></label><label style="display:flex;align-items:center;gap:10px;font-size:13px"><input type="checkbox" id="rx" style="display:inline-block;width:20px;height:20px;margin:0;padding:0;flex:none"> Incluir reserva e metas</label><button class="gh" style="width:100%;margin:0 0 10px" onclick="pdfGo('share')">📤 Compartilhar (WhatsApp, e-mail…)</button>`,()=>{pdfGo('dl');return false},'⬇ Baixar PDF')}
async function pdfGo(mode){try{const bytes=buildPdf({note:$('#rn').value.trim(),extra:$('#rx').checked}),name='relatorio-financeiro-'+ym+'.pdf',file=new File([bytes],name,{type:'application/pdf'});
if(mode==='share'&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Relatório financeiro',text:'Relatório financeiro de '+mLabel()});cl();toast('Relatório compartilhado');return}
const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);cl();snd(720);toast(mode==='share'?'Não deu para compartilhar aqui: o PDF foi baixado':'PDF salvo na pasta Downloads')}catch(e){if(e&&e.name==='AbortError')return;toast('Não foi possível gerar o PDF')}}
/* ---------- estilo dashboard: ícones, badges, gráfico e categorias ---------- */
const svg=(p,f)=>`<svg viewBox="0 0 24 24"${f?' fill="currentColor"':''}>${p}</svg>`;
const IC={painel:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',gastos:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',dividas:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h3"/>',metas:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',reserva:'<path d="M12 3l8 3v6c0 4.5-3.3 7.7-8 9-4.7-1.3-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
som:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>',mudo:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/>',lua:'<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',contraste:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 000-18z" fill="currentColor"/>',logo:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M13 16.5h7"/>'};
const pcl=p=>p>=80?'neg':p>=60?'amb':'pos';
const pHex=p=>p>=100?'#fb7185':p>=80?'#fb923c':p>=60?'#fbbf24':'#34d399';
const stB=c=>{const l=lvl(c.disp);return l?`<span class="bdg ${l}">${{pos:'Saudável',amb:'Atenção',neg:'Negativo'}[l]}</span>`:''};
const kfmt=v=>v>=1000?(v/1000).toFixed(1).replace('.0','')+'k':String(Math.round(v));
function chartHtml(c){if(!S.salary&&!c.tot)return'';
const[y,m]=ym.split('-').map(Number),N=new Date(y,m,0).getDate(),per=Array(N+1).fill(0);
ma().forEach(i=>{per[i.nd?1:Math.max(1,Math.min(N,+i.due.slice(8,10)||1))]+=i.value});
let acc=0;const cum=[];for(let d=1;d<=N;d++){acc+=per[d];cum.push(acc)}
const W=Math.round(Math.max(300,Math.min(1000,($('#v').clientWidth||600)-34))),H=W<520?220:260,L=46,R=12,T=14,B=30,base=S.salary||acc||1,mx=Math.max(S.salary,acc,1)*1.06,X=d=>L+(d-1)/(N-1)*(W-L-R),Y=v=>T+(H-T-B)*(1-v/mx),col=pHex(c.pct);
const ln=cum.map((v,k)=>(k?'L':'M')+X(k+1).toFixed(1)+' '+Y(v).toFixed(1)).join(' '),ar=ln+` L${X(N).toFixed(1)} ${Y(0).toFixed(1)} L${X(1).toFixed(1)} ${Y(0).toFixed(1)}Z`;
const grid=[0,.5,1].map(f=>{const v=f*base,yy=Y(v).toFixed(1);return `<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" style="stroke:var(--line)"/><text x="${L-8}" y="${(+yy+4).toFixed(1)}" text-anchor="end" style="fill:var(--mu)" font-size="11">${kfmt(v)}</text>`}).join('');
const xl=[1,8,15,22,N].filter((d,i,a)=>a.indexOf(d)==i&&d<=N).map(d=>`<text x="${X(d).toFixed(1)}" y="${H-10}" text-anchor="middle" style="fill:var(--mu)" font-size="11">${d}</text>`).join('');
const sal=S.salary?`<line x1="${L}" x2="${W-R}" y1="${Y(S.salary).toFixed(1)}" y2="${Y(S.salary).toFixed(1)}" stroke="#22c55e" stroke-opacity=".6" stroke-dasharray="4 4"/>`:'';
let tm='';if(ym==td().slice(0,7)){const dd=Math.min(N,+td().slice(8,10)),x=X(dd).toFixed(1),yv=Y(cum[dd-1]).toFixed(1);tm=`<line x1="${x}" x2="${x}" y1="${T}" y2="${H-B}" style="stroke:var(--tx)" stroke-opacity=".45"/><circle style="fill:var(--tx);stroke:var(--bg)" cx="${x}" cy="${yv}" r="4.5" stroke-width="2"/><rect x="${x-34}" y="${H-24}" width="68" height="20" rx="10" style="fill:var(--tx)"/><text x="${x}" y="${H-10}" text-anchor="middle" style="fill:var(--bg)" font-size="11" font-weight="600">Hoje ${dd}</text>`}
CH={N,W,H,L,R,T,B,cum,per,mx,y,m};return `<div class="card chart"><div class="ch"><div><small>Gastos ao longo do mês</small><div class="cv">${brl(c.tot)}</div></div>${S.salary?`<span class="bdg ${pcl(c.pct)}">${c.pct.toFixed(0)}% do salário</span>`:''}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gastos acumulados no mês"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".3"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>${grid}${sal}<path d="${ar}" fill="url(#cg)"/><path d="${ln}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>${tm}${xl}<g id="cx"></g></svg><div class="cap"><span><i style="background:${col}"></i>Gasto acumulado</span>${S.salary?'<span><i class="ds"></i>Salário</span>':''}</div></div>`}
/* =====================  VERSÃO PC: busca, gráficos, tabela, limites, atalhos  ===================== */
Object.assign(IC,{busca:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',doc:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',cog:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'});
const nrm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ymAdd=(k,n)=>{const[y,m]=k.split('-').map(Number);return fmt(new Date(y,m-1+n,1)).slice(0,7)};
const mTot=k=>sum(S.items.filter(i=>!i.skip&&i.due.slice(0,7)==k));
const mRes=k=>S.aportes.filter(a=>!a.pre&&a.date.slice(0,7)==k).reduce((s,a)=>s+a.value,0);
const MS=k=>{const[y,m]=k.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'short'}).replace('.','')};
const isPC=()=>window.matchMedia&&window.matchMedia('(min-width:1100px)').matches;
let wasPC=isPC(),CH=null,stTab='sit',gq='',gf='todos',gs={k:'due',d:1},lastKind='gasto';
const isLate=i=>!i.paid&&!i.skip&&!i.nd&&i.due<td();
const stOf=i=>i.skip?['Desconsiderada','mu2']:i.paid?['Paga','pos']:isLate(i)?['Atrasada','neg']:(!i.nd&&i.due<=fmt(new Date(Date.now()+3*864e5)))?['Vence em breve','amb']:i.moved?['Adiada','amb']:['Pendente','neg'];
const dlt=(cur,prev,upGood)=>{if(!prev)return'';const d=cur-prev,p=d/prev*100;if(Math.abs(p)<1)return'<small>igual ao mês anterior</small>';const bad=upGood?d<0:d>0;return `<small><span class="${bad?'neg':'pos'}">${d>0?'+':'−'}${brl(Math.abs(d))} (${Math.abs(p).toFixed(0)}%)</span> vs mês anterior</small>`};
function novo(){snd(520,.06);tab=='metas'?goalForm():tab=='reserva'?aporteForm('reserva'):itemForm(tab=='dividas'?'divida':'gasto')}
// ----- gráfico interativo (cursor, data e valor) -----
function bindChart(){const sv=document.querySelector('.chart svg');if(!sv||!CH)return;
const mv=e=>{const r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*CH.W,d=Math.max(1,Math.min(CH.N,Math.round((x-CH.L)/(CH.W-CH.L-CH.R)*(CH.N-1))+1)),px=CH.L+(d-1)/(CH.N-1)*(CH.W-CH.L-CH.R),v=CH.cum[d-1],py=CH.T+(CH.H-CH.T-CH.B)*(1-v/CH.mx),tx=px>CH.W-190?px-186:px+12,dd=CH.per[d],dt=new Date(CH.y,CH.m-1,d).toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');
document.getElementById('cx').innerHTML=`<line x1="${px}" x2="${px}" y1="${CH.T}" y2="${CH.H-CH.B}" style="stroke:var(--tx)" stroke-opacity=".7"/><circle style="fill:var(--tx);stroke:var(--bg)" cx="${px}" cy="${py}" r="5" stroke-width="2"/><g transform="translate(${tx},${Math.max(CH.T,py-50)})"><rect style="fill:var(--c2);stroke:var(--line)" width="176" height="${dd?58:40}" rx="9"/><text x="10" y="16" style="fill:var(--mu)" font-size="10.5">${dt}</text><text x="10" y="32" style="fill:var(--tx)" font-size="12" font-weight="600">Acumulado ${brl(v)}</text>${dd?`<text x="10" y="49" style="fill:var(--bad)" font-size="10.5">No dia: − ${brl(dd)}</text>`:''}</g><rect x="${px-32}" y="${CH.H-24}" width="64" height="20" rx="10" style="fill:var(--tx)"/><text x="${px}" y="${CH.H-10}" text-anchor="middle" style="fill:var(--bg)" font-size="11" font-weight="600">${d} ${MS(ym)}</text>`};
sv.onpointermove=mv;sv.onpointerdown=mv;sv.onpointerleave=()=>{document.getElementById('cx').innerHTML=''}}
// ----- situação das contas (abas) -----
function stCard(){const all=mi(),act=ma();let tiles=[],seg=[];
if(stTab=='sit'){const P=all.filter(i=>!i.skip&&i.paid),L=all.filter(isLate),Q=all.filter(i=>!i.skip&&!i.paid&&!isLate(i)),K=all.filter(i=>i.skip);tiles=[['Pagas',P,'pos'],['Pendentes',Q,'neg'],['Atrasadas',L,'neg'],['Desconsideradas',K,'mu2']];seg=[[P,'#34d399'],[Q,'#fb7185'],[L,'#ef4444'],[K,'#52525b']].map(([a,c])=>[sum(a),c])}
else if(stTab=='cat'){const m={};act.forEach(i=>(m[i.cat]=m[i.cat]||[]).push(i));const e=Object.entries(m).sort((a,b)=>sum(b[1])-sum(a[1])).slice(0,4);tiles=e.map(([k,a])=>[k,a,'']);seg=e.map(([k,a],j)=>[sum(a),['var(--tx)','var(--mu)','var(--vio)','var(--line)'][j]])}
else{const G=act.filter(i=>i.kind=='gasto'),D=act.filter(i=>i.kind=='divida'),N=act.filter(i=>i.nd),M=all.filter(i=>i.moved||i.from);tiles=[['Gastos',G,''],['Dívidas',D,'neg'],['Sem vencimento',N,''],['Adiadas',M,'amb']];seg=[[sum(G),'var(--tx)'],[sum(D),'#fb7185']]}
const T=seg.reduce((s,x)=>s+x[0],0)||1;
return `<div class="card"><small>Situação das contas</small><div class="tabs">${[['sit','Situação'],['cat','Categoria'],['tipo','Tipo']].map(([k,l])=>`<button class="${stTab==k?'on':''}" onclick="stTab='${k}';render()">${l}</button>`).join('')}</div><div class="seg">${seg.map(([v,c])=>`<i style="flex:${(v/T*100)||0};background:${c}"></i>`).join('')}</div><div class="tiles">${tiles.map(([l,a,cl])=>`<div class="tile"><small>${l}</small><div class="tcn"><b class="${cl}">${a.length}</b><span>${a.length==1?'conta':'contas'}</span></div><small class="${cl}">${brl(sum(a))}</small></div>`).join('')}</div></div>`}
// ----- gastos dos últimos 6 meses -----
function barsCard(c){const ks=[-5,-4,-3,-2,-1,0].map(n=>ymAdd(ym,n)),vals=ks.map(mTot),mx=Math.max(...vals,S.salary,1)*1.1,W=Math.round(Math.max(300,Math.min(640,(($('#v')&&$('#v').clientWidth)||600)/(isPC()?2:1)-48))),H=190,B=24,bw=W/6,avg=vals.reduce((a,b)=>a+b,0)/6,prev=vals[4];
const bars=vals.map((v,j)=>{const h=Math.max(0,(H-B-10)*v/mx),x=j*bw+bw*.2,w=bw*.6,cur=j==5;return `<g><title>${MS(ks[j])}: ${brl(v)}</title><rect x="${x.toFixed(1)}" y="${(H-B-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" style="fill:var(--${cur?'tx':'line'})"/><text x="${(x+w/2).toFixed(1)}" y="${H-8}" text-anchor="middle" style="fill:var(--${cur?'tx':'mu'})" font-size="11">${MS(ks[j])}</text></g>`}).join('');
const sl=S.salary?`<line x1="0" x2="${W}" y1="${(H-B-(H-B-10)*S.salary/mx).toFixed(1)}" y2="${(H-B-(H-B-10)*S.salary/mx).toFixed(1)}" stroke="#22c55e" stroke-opacity=".6" stroke-dasharray="4 4"/>`:'';
const d=prev?(vals[5]-prev)/prev*100:0;
return `<div class="card"><div class="ch"><small>Gastos nos últimos 6 meses</small>${prev?`<span class="bdg ${d>0?'neg':'pos'}">${d>0?'+':'−'}${Math.abs(d).toFixed(0)}% vs mês anterior</span>`:''}</div><div class="cv">${brl(avg)} <small>média por mês</small></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gastos nos últimos 6 meses">${sl}${bars}</svg><div class="cap"><span><i style="background:var(--tx)"></i>Mês aberto</span><span><i style="background:var(--line)"></i>Meses anteriores</span>${S.salary?'<span><i class="ds"></i>Salário</span>':''}</div></div>`}
// ----- categorias com limite -----
function limForm(k){sheet('Limite de '+k,`<label>Quanto posso gastar por mês em ${k}? (R$)<input id="f1" inputmode="decimal" value="${(S.lim||{})[k]||''}" placeholder="Deixe vazio para sem limite"></label>`,()=>{const v=num($('#f1').value);S.lim=S.lim||{};if(v>0)S.lim[k]=v;else delete S.lim[k];return true})}
function catCard(){const g=ma(),t=sum(g),m={};g.forEach(i=>m[i.cat]=(m[i.cat]||0)+i.value);Object.keys(S.lim||{}).forEach(k=>{if(!(k in m))m[k]=0});const a=Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,7);if(!a.length)return'';
return `<div class="card"><div class="ch"><small>Gastos por categoria</small><small class="hint2">toque para definir limite</small></div><div class="cats">${a.map(([k,v])=>{const l=(S.lim||{})[k],p=l?v/l*100:(t?v/t*100:0),col=l?pHex(p):'var(--vio)';return `<div class="cat" onclick="limForm('${k}')"><div class="ctr"><span>${ICO[k]||'📦'} ${k}</span><span>${brl(v)}${l?` <em>de ${brl(l)}</em>`:`<em>${t?(v/t*100).toFixed(0):0}%</em>`}</span></div><div class="ctb"><i style="width:${Math.min(100,p)}%;background:${col}"></i></div></div>`}).join('')}</div></div>`}
function insights(c){const a=insights0(c);Object.entries(S.lim||{}).forEach(([k,l])=>{const v=sum(ma().filter(i=>i.cat==k));if(l>0&&v>l)a.unshift(['bad',`${k}: passou do limite (${brl(v)} de ${brl(l)}).`]);else if(l>0&&v>=l*.8)a.push(['warn',`${k}: ${(v/l*100).toFixed(0)}% do limite (${brl(v)} de ${brl(l)}).`])});return a}
// ----- lista / tabela (PC) com busca, filtros e ordenação -----
const skN=a=>{const s=a.filter(i=>i.skip);return s.length?`<div class="in"><span>🚫</span><span>${s.length} desconsiderado${s.length>1?'s':''} (${brl(sum(s))}): não ${s.length>1?'entram':'entra'} nas contas deste mês.</span></div>`:''};
const GF=[['todos','Todos'],['pend','Pendentes'],['pagos','Pagos'],['atras','Atrasados']];
function toolbar(kind){return `<div class="tbr"><div class="fl">${GF.map(([k,l])=>`<button class="${gf==k?'on':''}" onclick="gf='${k}';render()">${l}</button>`).join('')}</div><input class="gsr" placeholder="Filtrar por nome ou categoria…" value="${esc(gq)}" oninput="gq=this.value;document.getElementById('glist').innerHTML=lst('${kind}')"><div class="tact"><button class="gh" onclick="pdfForm()">📄 Relatório</button><button class="gh" onclick="csvGastos('${kind}')">⬇ Planilha</button></div></div>`}
function lst(kind){lastKind=kind;let it=mi().filter(i=>i.kind==kind);const q=nrm(gq);if(q)it=it.filter(i=>nrm(i.name+' '+i.cat).includes(q));
it=it.filter(i=>gf=='todos'||(gf=='pend'?!i.paid&&!i.skip:gf=='pagos'?i.paid&&!i.skip:isLate(i)));
const key={name:i=>nrm(i.name),cat:i=>i.cat,due:i=>i.due,st:i=>stOf(i)[0],value:i=>i.value}[gs.k]||(i=>i.due);
it.sort((a,b)=>(!!a.skip-!!b.skip)||(key(a)>key(b)?1:key(a)<key(b)?-1:0)*gs.d);
if(!it.length)return empty(mi().some(i=>i.kind==kind)?'Nada neste filtro.':kind=='gasto'?'Nenhum gasto neste mês.<br>Toque no ＋ para adicionar.':'Nenhuma dívida neste mês.<br>Cadastre parcelas, cartões e contas fixas no ＋.');
return isPC()?tbl(it):it.map(row).join('')}
function sortG(k){gs=gs.k==k?{k,d:-gs.d}:{k,d:1};document.getElementById('glist').innerHTML=lst(lastKind)}
function tbl(it){const th=[['name','Conta'],['cat','Categoria'],['due','Vencimento'],['st','Situação'],['value','Valor']].map(([k,l])=>`<th class="${k=='value'?'r':''}" onclick="sortG('${k}')">${l}${gs.k==k?(gs.d>0?' ↑':' ↓'):''}</th>`).join('');
const tr=it.map(i=>{const[l,cl]=stOf(i),sk=i.skip,[y,m,d]=i.due.split('-');return `<tr class="${sk?'skip':i.paid?'paid':''}"><td><button class="ck${sk?' sk':''}" onclick="${sk?'tskip':'tg'}('${i.id}')" aria-label="${sk?'Voltar a considerar':'Marcar como pago'}">${sk?'↺':i.paid?'✓':''}</button></td><td class="tn" onclick="itemForm('${i.kind}','${i.id}')"><b>${esc(i.name)}</b>${i.kind=='divida'?'<span class="chip">DÍVIDA</span>':''}</td><td>${ICO[i.cat]||'📦'} ${i.cat}</td><td>${i.nd?'<span class="mu2">sem vencimento</span>':d+'/'+m+'/'+y}</td><td><span class="${cl}">${l}</span></td><td class="r ${i.paid?'pos':sk?'mu2':'neg'}">${i.paid||sk?'':'− '}${brl(i.value)}</td><td><button class="x mo" onclick="menu('${i.id}')" aria-label="Mais ações">⋯</button></td></tr>`}).join('');
return `<div class="tbw"><table class="tb"><thead><tr><th></th>${th}<th></th></tr></thead><tbody>${tr}</tbody><tfoot><tr><td></td><td colspan="4">${it.length} lançamento${it.length==1?'':'s'}</td><td class="r"><b>${brl(sum(it.filter(i=>!i.skip)))}</b></td><td></td></tr></tfoot></table></div>`}
function csvGastos(kind){const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
const L=[['Nome','Categoria','Tipo','Vencimento','Situação','Valor'].join(';'),...mi().filter(i=>i.kind==kind).sort((a,b)=>a.due.localeCompare(b.due)).map(i=>[q(i.name),q(i.cat),i.kind=='divida'?'Dívida':'Gasto',i.nd?'':fd(i.due),stOf(i)[0],i.value.toFixed(2).replace('.',',')].join(';'))];
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='meu-financeiro-'+(kind=='divida'?'dividas':'gastos')+'-'+ym+'.csv';document.body.append(a);a.click();a.remove();toast('Planilha exportada (abre no Excel)')}
// ----- busca global -----
function busca(){$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn sp"><div class="sbar">${svg(IC.busca)}<input id="qs" placeholder="Buscar contas, dívidas e metas…" autocomplete="off" oninput="bres(this.value)" onkeydown="if(event.key==='Enter'){const b=document.querySelector('.sres button');if(b)b.click()}"><kbd>Esc</kbd></div><div class="sres" id="sres"></div></div>`;$('#sh').classList.add('open');cb=null;bres('');const q0=document.getElementById('qs');q0&&q0.focus();setTimeout(()=>{const i=document.getElementById('qs');i&&i.focus()},60)}
function bres(v){const q=nrm(v.trim()),R=document.getElementById('sres');
const its=S.items.filter(i=>!q||nrm(i.name+' '+i.cat).includes(q)).sort((a,b)=>b.due.localeCompare(a.due)).slice(0,q?12:6),gl=S.goals.filter(g=>q&&nrm(g.name).includes(q)).slice(0,4);
const body=its.map(i=>{const[l,cl]=stOf(i);return `<button onclick="gotoItem('${i.id}')"><span><b>${esc(i.name)}</b><small>${mnome(i.due)} de ${i.due.slice(0,4)} · ${i.cat} · <span class="${cl}">${l}</span></small></span><span class="${i.paid||i.skip?'mu2':'neg'}">${i.paid||i.skip?'':'− '}${brl(i.value)}</span></button>`}).join('')+gl.map(g=>`<button onclick="gotoGoal('${g.id}')"><span><b>${esc(g.name)}</b><small>Meta · prioridade ${g.prio.toLowerCase()}</small></span><span class="lil">${brl(g.target)}</span></button>`).join('');
R.innerHTML=body?((q?'':'<div class="sh">Recentes</div>')+body):'<div class="em">Nada encontrado.</div>'}
function gotoItem(id){const i=S.items.find(x=>x.id==id);if(!i)return;ym=i.due.slice(0,7);cl();tab=i.kind=='divida'?'dividas':'gastos';render();itemForm(i.kind,id)}
function gotoGoal(id){cl();tab='metas';render();goalForm(id)}
// ----- configurações -----
function config(){const op=(f,t,d)=>`<button onclick="${f}"><span>${t}</span><small>${d}</small></button>`;
$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn"><h3>Configurações</h3><div class="mu">${op('cl();editSalary()','Salário mensal',brl(S.salary))}${op('cl();editRT()','Meta da reserva',brl(S.rt||0))}${op('perfisForm()','Perfil',esc(pfNome())+' · trocar ou criar')}${op('temaForm()','Tema',TEMAS[temaAtual()][0])}${op('tsd();config()','Sons',S.sound?'Ligados':'Desligados')}${op('trocarTecla()','Som do toque',TECLAS[teclaAtual()]+' · toque para trocar')}${op('syncForm()','Sincronização na nuvem',typeof syDesc==='function'?syDesc():'')}${op('cl();pdfForm()','Relatório em PDF','Resumo do mês para compartilhar')}${op("cl();csvGastos('gasto')",'Planilha de gastos (CSV)','Abre no Excel ou Google Planilhas')}${op('cl();expo()','Backup dos dados','Baixa um arquivo .json')}${op("document.getElementById('imf2').click()",'Restaurar backup','Escolher um arquivo .json')}</div><input type="file" id="imf2" accept=".json" hidden onchange="cl();impo(this)"><div class="mu">${op('zerarForm()','<span class="neg">Zerar dados</span>','Apaga tudo deste perfil (baixa um backup antes)')}</div><small class="kbd-help"><kbd>/</kbd> buscar · <kbd>N</kbd> novo · <kbd>1</kbd>–<kbd>5</kbd> telas · <kbd>[</kbd> <kbd>]</kbd> mês</small><div class="bt" style="grid-template-columns:1fr"><button class="gh" onclick="cl()">Fechar</button></div></div>`;$('#sh').classList.add('open');cb=null}
// ----- menu lateral: próximos vencimentos e usuária -----
function sbx(){const el=document.getElementById('sbx');if(!el)return;const t=td(),L=S.items.filter(i=>!i.paid&&!i.skip&&!i.nd).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4);
el.innerHTML=`<div class="wnw"><small>Próximos vencimentos</small>${L.length?L.map(i=>`<button onclick="gotoItem('${i.id}')"><span class="${i.due<t?'neg':''}">${esc(i.name)}</span><small>${i.due.slice(8)}/${i.due.slice(5,7)}</small></button>`).join(''):'<div class="em2">Tudo em dia ✓</div>'}</div><div class="usr pfb" onclick="perfisForm()"><span class="av">${esc(pfNome()[0].toUpperCase())}</span><div><b>${esc(pfNome())}</b><small>${typeof syLabel==='function'?syLabel():'Dados salvos neste aparelho'}</small></div></div>`}
// ----- atalhos de teclado -----
document.addEventListener('keydown',e=>{const tg=((e.target&&e.target.tagName)||'').toLowerCase();
if(e.key==='Escape'){cl();return}
if((e.ctrlKey||e.metaKey)&&(e.key||'').toLowerCase()==='k'){e.preventDefault();busca();return}
if(tg==='input'||tg==='textarea'||tg==='select'||e.ctrlKey||e.metaKey||e.altKey||$('#sh').classList.contains('open'))return;
const k=e.key;if(k==='/'){e.preventDefault();busca()}else if(k==='n'||k==='N')novo();else if(k>='1'&&k<='5'){tab=TABS[+k-1][0];gq='';gf='todos';render();scrollTo(0,0)}else if(k==='[')mv(-1);else if(k===']')mv(1)});
const TABS=[['painel','Painel'],['gastos','Gastos'],['dividas','Dívidas'],['metas','Metas'],['reserva','Reserva']];
$('#nv').innerHTML='<div class="brand"><span class="bm">'+svg(IC.logo)+'</span>Meu Financeiro</div><button class="srch" onclick="busca()">'+svg(IC.busca)+'<span>Buscar…</span><kbd>/</kbd></button><div class="navlbl">Plataforma</div>'+TABS.map(([k,l])=>`<button data-t="${k}" onclick="tab='${k}';gq='';gf='todos';snd(560,.07);render();scrollTo(0,0)"><b>${svg(IC[k])}</b>${l}</button>`).join('')+'<div class="navlbl navlbl2">Sistema</div><button class="nb2" onclick="pdfForm()"><b>'+svg(IC.doc)+'</b>Relatório em PDF</button><button class="nb2" onclick="config()"><b>'+svg(IC.cog)+'</b>Configurações</button><div class="sbx" id="sbx"></div>';
$('#hb1').innerHTML=svg(IC.busca);$('#hb2').innerHTML=svg(IC.cog);
function tth(){temaForm()}
function render(){genFixos();const c=calc();$('#hn').textContent=({painel:'＋ Novo gasto',gastos:'＋ Novo gasto',dividas:'＋ Nova dívida',metas:'＋ Nova meta',reserva:'＋ Depositar'})[tab];$('#pt').textContent=({painel:'Painel',gastos:'Gastos',dividas:'Dívidas',metas:'Metas',reserva:'Reserva'})[tab];const tm=temaAtual();['amoled','rosa','lilas'].forEach(k=>document.body.classList.toggle(k,tm===k));$('#th').innerHTML=svg(IC.contraste);$('#th').title='Tema: '+TEMAS[tm][0];document.querySelector('meta[name=theme-color]').setAttribute('content',TEMAS[tm][1]);$('#ola').textContent='Olá, '+pfNome()+' ▾';document.title='Meu Financeiro • '+pfNome();$('#mo').textContent=mLabel();$('#sd').innerHTML=svg(S.sound?IC.som:IC.mudo);
$('#v').innerHTML={painel:pPainel,gastos:pGastos,dividas:pDividas,metas:pMetas,reserva:pReserva}[tab](c);
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));
 document.querySelector('nav [data-t=gastos]').classList.toggle('al',lateK('gasto'));document.querySelector('nav [data-t=dividas]').classList.toggle('al',lateK('divida'));bindChart();sbx()}
function expo(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download='meu-financeiro-backup-'+td()+'.json';document.body.append(a);a.click();a.remove();toast('Backup exportado')}
async function impo(i){const f=i.files[0];i.value='';if(!f)return;try{const x=JSON.parse(await f.text());if(!Array.isArray(x.items))throw 0;sheet('Restaurar backup?','<p style="margin:0 0 12px">Os dados atuais serão substituídos pelo backup.</p>',()=>{try{localStorage.setItem(KEY+'_bak',JSON.stringify(S))}catch(e){}S=x;normS();return true},'Restaurar')}catch(e){toast('Arquivo de backup inválido')}}
let rzt;window.addEventListener('resize',()=>{clearTimeout(rzt);rzt=setTimeout(()=>{const p=isPC();if(tab==='painel'||p!==wasPC)render();wasPC=p},250)});
if('serviceWorker' in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
render();