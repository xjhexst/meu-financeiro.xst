/* ===== Gastos fixos, cartões de crédito, temas, perfis e zerar dados ===== */
function normS(){for(const k of ['items','goals','aportes','fixos','cards'])if(!Array.isArray(S[k]))S[k]=[]}

/* ---------- gastos fixos ---------- */
const fxMes=i=>i.id.slice(-7); // mês de origem de um lançamento fixo
const diaNoMes=(m,d)=>{const[y,mm]=m.split('-').map(Number);return m+'-'+String(Math.min(d,new Date(y,mm,0).getDate())).padStart(2,'0')};
function genFixos(){const hoje=td().slice(0,7);let mudou=false;
for(const f of S.fixos){const meses=new Set();for(let m=f.from;m<=hoje;m=ymAdd(m,1))meses.add(m);if(ym>=f.from)meses.add(ym);
for(const m of meses){const id='fx_'+f.id+'_'+m;if((f.x||[]).includes(m)||S.items.some(i=>i.id===id))continue;
if(S.items.some(i=>i.kind===f.kind&&i.name===f.name&&i.value===f.value&&i.due.slice(0,7)===m))continue; // já lançado à mão
S.items.push({id,kind:f.kind,name:f.name,value:f.value,cat:f.cat,due:f.day?diaNoMes(m,f.day):m+'-01',nd:!f.day,paid:false,fx:f.id,card:f.card||'',auto:true});mudou=true}}
if(mudou&&!S.seeded){if(typeof syStampHook==='function')syStampHook();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}}
function tornarFixo(i){const f={id:uid(),kind:i.kind,name:i.name,value:i.value,cat:i.cat,day:i.nd?0:+i.due.slice(8),card:i.card||'',from:i.due.slice(0,7),x:[i.due.slice(0,7)]};S.fixos.push(f);i.fx=f.id}
function fixoForm(id){const f=S.fixos.find(x=>x.id==id);
sheet('Editar gasto fixo',`<label>Nome<input id="f1" value="${esc(f.name)}"></label><label>Valor por mês (R$)<input id="f2" inputmode="decimal" value="${f.value}"></label><label>Dia do vencimento (opcional)<input id="f3" type="number" min="1" max="31" value="${f.day||''}"></label><small style="display:block;margin-bottom:10px">A mudança vale para as contas ainda não pagas, deste mês em diante.</small><button class="gh" style="width:100%;margin-bottom:10px" onclick="pararFixo('${id}')">⏹ Parar de repetir</button>`,()=>{
const name=$('#f1').value.trim(),v=num($('#f2').value),day=Math.max(0,Math.min(31,parseInt($('#f3').value)||0));if(!name||!(v>0))return toast('Preencha nome e valor');
Object.assign(f,{name,value:v,day});const hoje=td().slice(0,7);
S.items.forEach(i=>{if(i.fx===id&&!i.paid&&i.due.slice(0,7)>=hoje){i.name=name;i.value=v;i.nd=!day;i.due=day?diaNoMes(i.due.slice(0,7),day):i.due.slice(0,7)+'-01';delete i.auto}});return true})}
function pararFixo(id){const f=S.fixos.find(x=>x.id==id);
sheet('Parar de repetir?',`<p style="margin:0 0 12px">“${esc(f.name)}” não aparecerá nos próximos meses. O mês atual e os anteriores continuam como estão.</p>`,()=>{const hoje=td().slice(0,7);S.items=S.items.filter(i=>!(i.fx===id&&!i.paid&&i.due.slice(0,7)>hoje));S.fixos=S.fixos.filter(x=>x.id!==id);return true},'Parar')}
function fixosCard(kind){const l=S.fixos.filter(f=>f.kind===kind);
return `<details class="card larga fxd" ${fxAberto?'open':''} ontoggle="fxAberto=this.open"><summary><span>Gastos fixos <small>${l.length} · ${brl(sum(l))}/mês</small></span></summary><button class="qk" onclick="itemForm('${kind}',null,true)">＋ Novo fixo</button>${l.length?l.map(f=>`<button class="fxr" onclick="fixoForm('${f.id}')"><span><b>${esc(f.name)}</b><small>${f.day?'todo dia '+f.day:'sem vencimento'}</small></span><span class="neg">− ${brl(f.value)}</span></button>`).join('')+`<div class="cl tt"><span>Total fixo por mês</span><b class="neg">− ${brl(sum(l))}</b></div>`:'<div class="em">Nenhum gasto fixo ainda. Aluguel, internet e assinaturas entram aqui e se repetem sozinhos.</div>'}</details>`}
let fxAberto=false;

/* ---------- cartões de crédito: só limite total e a fatura do mês ---------- */
const CORES={Roxo:'#6d4a8c',Vermelho:'#c62f3b',Laranja:'#d9601a',Preto:'#35353c',Azul:'#2457b8',Verde:'#0f7a5a',Rosa:'#c8457a'};
const BANDEIRAS=['Visa','Mastercard','Elo','Amex','Hipercard','Outra'];
const chipIco='<svg viewBox="0 0 34 26" class="chipc" aria-hidden="true"><rect x="1" y="1" width="32" height="24" rx="5" fill="#f5d77a"/><path d="M1 9h10M1 17h10M23 9h10M23 17h10M11 1v24M23 1v24" stroke="#8a6d1d" stroke-width="1.3" fill="none"/></svg>';
let cardSel='',cardFlt='';
const doMes=c=>S.items.filter(i=>i.card===c.id&&!i.skip&&i.due.slice(0,7)===ym);
function faturaDe(c){const l=doMes(c),total=sum(l),aberto=sum(l.filter(i=>!i.paid));return{l,total,aberto,paga:total>0&&!aberto}}
function tiraItem(i){const f=i.fx&&S.fixos.find(x=>x.id===i.fx);if(f)f.x=[...new Set([...(f.x||[]),fxMes(i)])];S.items=S.items.filter(x=>x!==i)}
// o valor informado passa a ser a fatura inteira do mês (um lançamento só em Dívidas)
function setFatura(c,v){const{l,total}=faturaDe(c);if(Math.abs(v-total)<.005)return;
let fica=v>0?(l.find(i=>i.id.startsWith('fat_'))||l.find(i=>!i.fx)):null;l.filter(i=>i!==fica).forEach(tiraItem);if(!(v>0))return;
if(!fica){let id='fat_'+c.id+'_'+ym;if(S.items.some(i=>i.id===id))id=uid();fica={id,kind:'divida',cat:'Cartão',card:c.id};S.items.push(fica)}
Object.assign(fica,{name:'Fatura '+c.name,value:v,due:c.day?diaNoMes(ym,c.day):ym+'-01',nd:!c.day,paid:false});delete fica.auto}
/* carteira: bolso com os cartões; passar o mouse ou tocar abre, tocar num cartão levanta, tocar de novo vira */
let cartAberta=false,cartAlto=false,verValores=false;try{verValores=localStorage.getItem('mf_carteira_ver')==='1'}catch(e){}
const mola=(()=>{const k=280,d=22,m=.8,z=d/(2*Math.sqrt(k*m)),w=Math.sqrt(k/m),wd=w*Math.sqrt(1-z*z),p=[];
for(let n=0;n<=40;n++){const t=n/40*.7;p.push(n===40?1:+(1-Math.exp(-z*w*t)*(z*w/wd*Math.sin(wd*t)+Math.cos(wd*t))).toFixed(4))}return'linear('+p.join(',')+')'})();
if(window.CSS&&CSS.supports('transition-timing-function',mola))document.documentElement.style.setProperty('--mola',mola);
const val=v=>verValores?brl(v):'R$ ••••';
const totalAberto=()=>S.cards.reduce((s,c)=>s+faturaDe(c).aberto,0);
function faces(c){const f=faturaDe(c);return `<div class="giro"><div class="face frente"><div class="pl1"><b>${esc(c.name)}</b><strong>${val(f.aberto)}</strong></div><div class="pl1 meio">${chipIco}<span>${f.paga?'✓ paga':'a pagar no mês'}</span></div><div class="pl1"><span class="num">•••• ${esc(c.last4||'••••')}</span><em>${esc(c.brand&&c.brand!=='Outra'?c.brand:'')}</em></div></div>
<div class="face verso"><i class="tarja"></i><div class="vl"><span>Limite total</span><b>${val(c.limit)}</b></div><div class="pl1 vr"><span>${c.day?'vence dia '+c.day:'sem vencimento'}</span><span>${esc(pfNome())}</span></div></div></div>`}
function painelCartao(c){const f=faturaDe(c),venc=c.day?' · vence dia '+c.day:'';
return `<div class="wst"><div><small>Limite total</small><b>${val(c.limit)}</b></div><div><small>A pagar este mês</small><b class="${f.aberto?'neg':'pos'}">${val(f.aberto)}</b></div></div>
<small>${esc(c.name)} · ${f.paga?`✓ fatura de ${mnome(ym+'-01')} paga`:f.total?`fatura de ${mnome(ym+'-01')}${venc}`:`nenhuma fatura em ${mnome(ym+'-01')}${venc}`}</small>
<div class="wbt"><button class="pr" onclick="faturaForm('${c.id}')">${f.total?'Alterar fatura':'Informar fatura'}</button>${f.total?`<button class="gh" onclick="alternaPaga('${c.id}')">${f.paga?'↩ Reabrir':'✓ Paguei'}</button>`:''}<button class="gh" onclick="cardForm('${c.id}')" aria-label="Editar cartão">✎</button></div>`}
function verCartao(id){cardSel=id;cartAlto=false;snd(500);render()}
function cardsHtml(){const n=S.cards.length;
if(!n)return `<section class="wallet larga"><div class="wtop"><h3>Seus cartões</h3></div><p class="wvazio">Cadastre um cartão com o limite e o valor da fatura.</p><button class="addc" onclick="cardForm()">＋ Adicionar cartão</button></section>`;
let k=S.cards.findIndex(c=>c.id===cardSel);if(k<0){k=0;cartAlto=false}const c=S.cards[k];cardSel=c.id;
// no máximo 3 no bolso; o escolhido fica na frente
const vis=[...S.cards.slice(k),...S.cards.slice(0,k)].slice(0,3).reverse(),base=3-vis.length;
return `<section class="wallet larga"><div class="wtop"><h3>Seus cartões</h3><button class="addm" onclick="cardForm()">＋ Novo</button></div>
${n>1?`<div class="mcs">${S.cards.map(o=>`<button data-id="${o.id}" class="${o===c?'on':''}" onclick="verCartao('${o.id}')">${esc(o.name)}</button>`).join('')}</div>`:''}
<div class="wl"><div class="bolso ${cartAberta?'aberta':''}" onclick="tocaBolso(event)" onmouseleave="baixa()"><div class="fundo"></div>
${vis.map((o,i)=>`<div class="cartao p${base+i} g${S.cards.indexOf(o)%3+1} ${cartAlto&&o===c?'alto':''}" data-id="${o.id}" role="button" tabindex="0" aria-label="Cartão ${esc(o.name)}" onkeydown="if(event.key==='Enter'){tecla();tocaCartao(this)}">${faces(o)}</div>`).join('')}
<div class="aba"><svg viewBox="0 0 380 210" preserveAspectRatio="none" aria-hidden="true"><path d="M28 0H115C135 0 150 28 190 28S245 0 265 0H352A28 28 0 01380 28V182A28 28 0 01352 210H28A28 28 0 010 182V28A28 28 0 0128 0Z"/></svg>
<div class="abac"><button class="rev" onclick="event.stopPropagation();revela()" aria-pressed="${verValores}">${verValores?'Ocultar valores':'Revelar valores'} ${svg(OLHO)}</button><div class="saldo">${verValores?brl(totalAberto()):'✱✱✱✱✱✱'}</div><span>Total a pagar este mês</span></div></div></div>
<div class="winfo" id="winfo">${painelCartao(c)}</div></div><p class="wdica">Toque na carteira para abrir · no cartão para levantar e virar</p></section>`}
function tocaCartao(el){const b=el.closest('.bolso');
if(el.classList.contains('alto'))el.classList.toggle('virado');
else{b.querySelectorAll('.cartao').forEach(x=>x.classList.remove('alto','virado'));el.classList.add('alto');cardSel=el.dataset.id;cartAlto=true;b.closest('.wallet').querySelectorAll('.mcs button').forEach(x=>x.classList.toggle('on',x.dataset.id===cardSel));$('#winfo').innerHTML=painelCartao(S.cards.find(x=>x.id===cardSel))}}
function baixa(){cartAlto=false;document.querySelectorAll('.cartao').forEach(x=>x.classList.remove('alto','virado'))}
function tocaBolso(e){const el=e.target.closest('.cartao');if(el)return tocaCartao(el);if(cartAlto)return baixa();cartAberta=!cartAberta;e.currentTarget.classList.toggle('aberta',cartAberta)}
function revela(){verValores=!verValores;try{localStorage.setItem('mf_carteira_ver',verValores?'1':'0')}catch(e){}render();const s=document.querySelector('.saldo');if(s)s.classList.add('troca')}
function faturaForm(id){const c=S.cards.find(x=>x.id==id),f=faturaDe(c);
sheet('Fatura do '+esc(c.name),`<label>Valor de ${mnome(ym+'-01')} (R$)<input id="f1" inputmode="decimal" value="${f.total?f.total.toFixed(2).replace('.',','):''}" placeholder="0,00"></label><small style="display:block;margin-bottom:10px">É o total da fatura. Deixe 0 para remover.${f.l.length>1?` Os ${f.l.length} lançamentos deste cartão no mês serão unidos em um só.`:''}</small>`,()=>{const v=num($('#f1').value);if(!(v>=0))return toast('Valor inválido');setFatura(c,v);return true})}
function alternaPaga(id){const c=S.cards.find(x=>x.id==id),f=faturaDe(c),p=!f.paga;f.l.forEach(i=>{i.paid=p;delete i.auto});snd(p?880:440);save();if(p&&typeof confete==='function')confete()}
function cardForm(id){const c=id?S.cards.find(x=>x.id==id):{name:'',limit:'',day:'',color:CORES.Roxo,brand:'Visa',last4:''},atual=id?faturaDe(c).total:0,txt=atual?atual.toFixed(2).replace('.',','):'';
const op=(l,v)=>l.map(([t,x])=>`<option value="${x}" ${x===v?'selected':''}>${t}</option>`).join('');
sheet(id?'Editar cartão':'Novo cartão',`<label>Nome do cartão<input id="f1" value="${esc(c.name)}" placeholder="Ex.: Nubank"></label><label>Limite total (R$)<input id="f2" inputmode="decimal" value="${c.limit}" placeholder="0,00"></label><label>A pagar este mês (R$)<input id="f6" inputmode="decimal" value="${txt}" placeholder="0,00"></label><label>Dia do vencimento (opcional)<input id="f3" type="number" min="1" max="31" value="${c.day||''}"></label><label>Bandeira<select id="f7">${op(BANDEIRAS.map(b=>[b,b]),c.brand||'Outra')}</select></label><label>4 últimos dígitos (opcional)<input id="f8" inputmode="numeric" maxlength="4" value="${esc(c.last4||'')}"></label>${id?`<button class="gh" style="width:100%;margin-bottom:10px" onclick="delCard('${id}')">🗑 Excluir cartão</button>`:'<label class="chk"><input type="checkbox" id="f5" checked> Ligar as dívidas não pagas que têm esse nome</label>'}`,()=>{
const name=$('#f1').value.trim(),limit=num($('#f2').value),fat=$('#f6').value.trim(),v=num(fat);if(!name||!(limit>0))return toast('Preencha nome e limite');if(!(v>=0))return toast('Valor inválido');
const d={name,limit,day:Math.max(0,Math.min(31,parseInt($('#f3').value)||0)),brand:$('#f7').value,last4:$('#f8').value.replace(/\D/g,'').slice(0,4)};let alvo=c;
if(id)Object.assign(c,d);else{alvo={id:uid(),...d};S.cards.push(alvo);
if($('#f5').checked){const n=nrm(name);S.items.filter(i=>i.kind==='divida'&&!i.paid&&!S.cards.some(x=>x.id===i.card)&&nrm(i.name).includes(n)).forEach(i=>{i.card=alvo.id;delete i.auto});S.fixos.filter(f=>f.kind==='divida'&&!f.card&&nrm(f.name).includes(n)).forEach(f=>f.card=alvo.id)}}
if(fat!==txt.trim())setFatura(alvo,v);cardSel=alvo.id;cardFlt='';return true})}
function delCard(id){sheet('Excluir cartão?','<p style="margin:0 0 12px">O cartão sai da lista. Os lançamentos continuam em Dívidas.</p>',()=>{S.cards=S.cards.filter(c=>c.id!==id);S.items.forEach(i=>{if(i.card===id){i.card='';delete i.auto}});S.fixos.forEach(f=>{if(f.card===id)f.card=''});return true},'Excluir')}

/* ---------- temas ---------- */
const TEMAS={amoled:['AMOLED (preto puro)','#000000','#f4f4f5'],escuro:['Escuro (cinza)','#0c0c0c','#8f8f98'],rosa:['Rosa claro','#fff1f5','#db5c8e'],lilas:['Roxo / lilás','#140f24','#c4b5fd']};
const temaAtual=()=>TEMAS[S.theme]?S.theme:'amoled';
function temaForm(){$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn"><h3>Tema</h3>${Object.entries(TEMAS).map(([k,[n,bg,ac]])=>`<button class="ac" onclick="setTema('${k}')"><i class="sw" style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)"></i><div><b>${n}${temaAtual()===k?' ✓':''}</b></div></button>`).join('')}<button class="gh" style="width:100%" onclick="cl()">Fechar</button></div>`;$('#sh').classList.add('open');cb=null}
function setTema(k){S.theme=k;cl();snd(600);save()}

/* ---------- perfis ---------- */
function perfisForm(){$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn sy"><h3>Perfis neste navegador</h3><p style="margin:0 0 12px;font-size:13px;color:var(--mu)">Cada perfil tem os próprios dados. Não há senha: quem usa este navegador consegue abrir qualquer um.</p>${PF.lista.map(p=>`<button class="ac" onclick="trocarPerfil('${p.id}')"><span class="av2">${esc(p.nome[0].toUpperCase())}</span><div><b>${esc(p.nome)}${p.id===PF.ativo?' ✓':''}</b><small>${p.id===PF.ativo?'Perfil aberto':'Toque para entrar'}</small></div></button>`).join('')}<div class="bt"><button class="gh" onclick="nomePerfil(true)">＋ Novo perfil</button><button class="gh" onclick="nomePerfil(false)">✎ Renomear atual</button></div>${PF.lista.length>1?'<button class="gh" style="width:100%;margin-top:8px" onclick="excluirPerfil()">🗑 Excluir o perfil aberto</button>':''}<button class="gh" style="width:100%;margin-top:8px" onclick="cl()">Fechar</button></div>`;$('#sh').classList.add('open');cb=null}
function trocarPerfil(id){if(id===PF.ativo)return cl();PF.ativo=id;pfSave();location.reload()}
function nomePerfil(novoP){sheet(novoP?'Novo perfil':'Renomear perfil',`<label>Nome<input id="f1" maxlength="24" value="${novoP?'':esc(pfNome())}"></label>`,()=>{const n=$('#f1').value.trim();if(!n)return toast('Digite um nome');
if(novoP){const id='p'+uid();PF.lista.push({id,nome:n});PF.ativo=id;pfSave();location.reload();return false}
pfAtual().nome=n;pfSave();return true})}
function excluirPerfil(){sheet('Excluir o perfil “'+esc(pfNome())+'”?','<p style="margin:0 0 12px">Os dados dele neste navegador serão apagados. Faça um backup antes se quiser guardar.</p>',()=>{const s=pfSuf(PF.ativo);
for(const k of [KEY,KEY+'_bak',KEY+'_bak_antes_nuvem','mf_sync_v1'+s])localStorage.removeItem(k);
if(!s){localStorage.removeItem(OLD)}
PF.lista=PF.lista.filter(p=>p.id!==PF.ativo);PF.ativo=PF.lista[0].id;pfSave();location.reload();return false},'Excluir')}

/* ---------- zerar ---------- */
function zerarForm(){const nuvem=typeof syOn==='function'&&syOn();
sheet('Zerar os dados?',`<p style="margin:0 0 12px">Apaga salário, gastos, dívidas, cartões, gastos fixos, metas e reserva do perfil <b>${esc(pfNome())}</b>.${nuvem?' <b class="neg">A nuvem está conectada: os outros aparelhos também serão zerados.</b>':''}</p><p style="margin:0 0 12px;font-size:13px;color:var(--mu)">Um arquivo de backup é baixado antes.</p><label>Para confirmar, escreva ZERAR<input id="f1" autocomplete="off"></label>`,()=>{
if($('#f1').value.trim().toUpperCase()!=='ZERAR')return toast('Escreva ZERAR para confirmar');
expo();try{localStorage.setItem(KEY+'_bak',JSON.stringify(S))}catch(e){}
Object.assign(S,{salary:0,rt:0,lim:{},items:[],goals:[],aportes:[],fixos:[],cards:[]});return true},'Zerar')}

/* ---------- entrada: login simples (Supabase) ou perfil local ---------- */
const temNuvem=()=>!!(NUVEM.url&&NUVEM.key);
let modoOb='criar';
function precisaEntrar(){const p=pfAtual();if(p.bloqueado||p.novo)return true;return temNuvem()&&!syOn()&&!p.semConta}
function primeiroAcesso(){if(!precisaEntrar())return;const p=pfAtual();modoOb=p.bloqueado||!p.novo?'entrar':'criar';
const d=document.createElement('div');d.id='ob';document.body.append(d);for(const e of document.querySelectorAll('main,nav'))e.inert=true;telaEntrada()}
function telaEntrada(){const p=pfAtual(),n=temNuvem(),lock=!!p.bloqueado&&n,criar=modoOb==='criar',temDados=!p.novo&&!lock;
const arte=$('#ob').dataset.arte||'<svg class="arte" viewBox="0 0 120 80" aria-hidden="true"><circle cx="22" cy="24" r="18" fill="#f28aab"/><circle cx="62" cy="20" r="14" fill="#ffc2d3"/><path d="M80 6h34a17 17 0 01-34 0z" fill="#a82f66"/><circle cx="30" cy="60" r="14" fill="#a82f66"/><path d="M48 76a22 22 0 0144 0z" fill="#e8779a"/><circle cx="98" cy="50" r="18" fill="#ffc2d3"/></svg>';
$('#ob').innerHTML=`<form class="card" onsubmit="enviarEntrada(event)">${arte}<h2>${lock?'Olá de novo, '+esc(p.nome):n?(criar?'Criar conta':'Entrar'):'Crie seu perfil'}</h2><p>${lock?'Entre para abrir seus dados.':temDados?'Os dados de “'+esc(p.nome)+'” neste aparelho serão ligados à sua conta.':n?'Seu controle financeiro, só seu.':'Seus dados ficam salvos neste navegador.'}</p>
${n&&!lock?`<div class="fl"><button type="button" class="${criar?'on':''}" onclick="modoOb='criar';telaEntrada()">Criar conta</button><button type="button" class="${criar?'':'on'}" onclick="modoOb='entrar';telaEntrada()">Já tenho conta</button></div>`:''}
${!n||(criar&&!lock)?`<label>Como quer ser chamado(a)?<input id="ob1" maxlength="24" autocomplete="given-name" value="${p.novo?'':esc(p.nome)}"></label>`:''}
${n?`<label>E-mail<input id="ob3" type="email" autocomplete="email" value="${esc(p.email||'')}"></label><label>Senha (mínimo 6 caracteres)<input id="ob4" type="password" autocomplete="${criar?'new-password':'current-password'}"></label>`:''}
${!n?`<label>Salário mensal (opcional)<input id="ob2" inputmode="decimal" placeholder="0,00"></label><div class="temas"><span>Tema</span>${Object.entries(TEMAS).map(([k,[nm,bg,ac]])=>`<button type="button" class="${temaAtual()===k?'on':''}" style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)" aria-label="${nm}" onclick="temaOb(this,'${k}')"></button>`).join('')}</div>`:''}
<div id="obe" class="neg" role="alert"></div><button class="pr" type="submit">${n?(criar&&!lock?'Criar conta':'Entrar'):'Começar'}</button>
${n?(lock||temDados?`<button type="button" class="lnk" onclick="outroPerfil()">${lock?'Usar outro perfil':'Não são meus dados: começar do zero'}</button>`:'')+(lock?'':'<button type="button" class="lnk" onclick="semConta()">Continuar sem conta</button>'):''}</form>`}
function fecharEntrada(){$('#ob').remove();for(const el of document.querySelectorAll('main,nav'))el.inert=false}
function semConta(){const p=pfAtual(),n=($('#ob1')&&$('#ob1').value.trim());if(n)p.nome=n;else if(p.novo&&modoOb==='criar')return $('#obe').textContent='Digite como quer ser chamado(a).';delete p.novo;p.semConta=true;pfSave();fecharEntrada();render()}
function outroPerfil(){const id='p'+uid();PF.lista.push({id,nome:'Meu perfil',novo:true});PF.ativo=id;pfSave();location.reload()}
async function enviarEntrada(e){e.preventDefault();const p=pfAtual(),err=m=>{$('#obe').textContent=m},val=i=>(($('#'+i)||{}).value||'').trim();
if(!temNuvem()){const n=val('ob1');if(!n)return err('Digite como quer ser chamado(a).');p.nome=n;delete p.novo;delete p.bloqueado;pfSave();const tem=S.theme,v=num(val('ob2'));fecharEntrada();if(v>0)S.salary=v;if(v>0||tem)save();else render();return}
const criar=modoOb==='criar'&&!p.bloqueado,nome=val('ob1'),email=val('ob3').toLowerCase(),senha=($('#ob4')||{}).value||'';
if(criar&&!nome)return err('Digite como quer ser chamado(a).');if(!/^\S+@\S+$/.test(email)||senha.length<6)return err('Informe o e-mail e uma senha de 6 caracteres ou mais.');
const bt=$('#ob .pr');bt.disabled=true;err('');
try{const url=NUVEM.url.replace(/\/+$/,''),r=await fetch(url+(criar?'/auth/v1/signup':'/auth/v1/token?grant_type=password'),{method:'POST',headers:{apikey:NUVEM.key,'Content-Type':'application/json'},body:JSON.stringify(criar?{email,password:senha,data:{nome}}:{email,password:senha})}),j=await r.json().catch(()=>({}));
if(!r.ok||!j.access_token){bt.disabled=false;return err(r.ok&&(j.id||j.user)?'Conta criada. Confirme o e-mail recebido e depois entre.':syErr(j.msg||j.error_description||j.message||j.error,criar?'up':'in',r.status,j))}
let alvo=PF.lista.find(x=>x.email===email)||(!p.email&&!p.bloqueado?p:null);
if(!alvo){alvo={id:'p'+uid(),nome:'',novo:true};PF.lista.push(alvo)}
if(alvo.novo||!alvo.nome)alvo.nome=nome||(j.user&&j.user.user_metadata&&j.user.user_metadata.nome)||email.split('@')[0];
let antes={};try{antes=JSON.parse(localStorage.getItem('mf_sync_v1'+pfSuf(alvo.id)))||{}}catch(x){}
const volta=alvo.email===email&&!!antes.sig;Object.assign(alvo,{email,primeiraSync:!volta});delete alvo.novo;delete alvo.bloqueado;delete alvo.semConta;PF.ativo=alvo.id;pfSave();
localStorage.setItem('mf_sync_v1'+pfSuf(alvo.id),JSON.stringify({url,key:NUVEM.key,email,uid:(j.user||{}).id,at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,sig:volta?antes.sig:{},csig:volta?antes.csig:''}));location.reload()}
catch(x){bt.disabled=false;err('Sem conexão ou endereço do projeto incorreto.')}}
async function primeiraSync(){const p=pfAtual();if(!p.primeiraSync||!syOn())return;
try{const como=await syFirst();delete p.primeiraSync;pfSave();if(como!=='escolha'){render();toast('Conectado e sincronizado')}}catch(e){SY.err=syMsg(e);syS();toast(SY.err)}}
async function sair(){toast('Saindo…');await syncNow(true);const p=pfAtual();p.email=SY.email||p.email;p.bloqueado=true;delete p.primeiraSync;pfSave();SY={sig:SY.sig,csig:SY.csig};syS();location.reload()}
window.addEventListener('DOMContentLoaded',()=>{primeiroAcesso();primeiraSync()});
window.addEventListener('online',()=>primeiraSync());

/* ---------- configurações ---------- */
function config(){const p=pfAtual(),on=syOn();
const op=(f,ic,t,d,cls='')=>`<button class="cfi ${cls}" onclick="${f}"><i>${ic}</i><span><b>${t}</b><small>${d}</small></span><em>›</em></button>`;
const sec=(t,h)=>`<section><h5>${t}</h5><div class="cfg">${h}</div></section>`;
$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn pcfg"><div class="cfh"><span class="av2">${esc(p.nome[0].toUpperCase())}</span><div><b>${esc(p.nome)}</b><small>${on?esc(SY.email):'Sem conta: dados só neste aparelho'}</small></div><button class="ic" onclick="cl()" aria-label="Fechar">✕</button></div>
<div class="cfgrid">${sec('Meu dinheiro',op('cl();editSalary()','💰','Salário mensal',brl(S.salary))+op('cl();editRT()','🛟','Meta da reserva',brl(S.rt||0)))}
${sec('Aparência e som',`<div class="cfb"><div class="temas">${Object.entries(TEMAS).map(([k,[nm,bg,ac]])=>`<button class="${temaAtual()===k?'on':''}" style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)" aria-label="${nm}" onclick="S.theme='${k}';save();config()"></button>`).join('')}</div><small>${TEMAS[temaAtual()][0]}</small></div><button class="cfi" role="switch" aria-checked="${!!S.sound}" onclick="tsd();config()"><i>🔊</i><span><b>Sons</b></span><u class="sw2 ${S.sound?'on':''}"></u></button>`+op('trocarTecla()','⌨️','Som do toque',TECLAS[teclaAtual()]))}
${sec('Conta',op('perfisForm()','👤','Perfis','Trocar, criar ou renomear')+op('syncForm()','☁️','Sincronização',syDesc())+(on?op('sair()','🚪','Sair da conta','Pede e-mail e senha para voltar'):temNuvem()?op("delete pfAtual().semConta;pfSave();location.reload()",'🔐','Entrar ou criar conta','Guarde seus dados na nuvem'):''))}
${sec('Meus arquivos',op('cl();pdfForm()','📄','Relatório em PDF','Resumo do mês')+op("cl();csvGastos('gasto')",'📊','Planilha de gastos','Arquivo CSV')+op('cl();expo()','⬇️','Fazer backup','Baixa um arquivo .json')+op("document.getElementById('imf2').click()",'⬆️','Restaurar backup','Escolher arquivo'))}
${sec('Cuidado',op('zerarForm()','🗑','Zerar dados','Apaga tudo deste perfil','perigo'))}</div><input type="file" id="imf2" accept=".json" hidden onchange="cl();impo(this)"><small class="ver">Meu Financeiro · versão ${VERSAO}</small></div>`;$('#sh').classList.add('open');cb=null}
function temaOb(el,k){S.theme=k;render();el.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el))}
