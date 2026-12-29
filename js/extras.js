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
return `<div class="card larga"><div class="ch"><small>Gastos fixos (todo mês)</small><button class="qk" onclick="itemForm('${kind}',null,true)">＋ Novo fixo</button></div>${l.length?l.map(f=>`<button class="fxr" onclick="fixoForm('${f.id}')"><span><b>${esc(f.name)}</b><small>${f.day?'todo dia '+f.day:'sem vencimento'}</small></span><span class="neg">− ${brl(f.value)}</span></button>`).join('')+`<div class="cl tt"><span>Total fixo por mês</span><b class="neg">− ${brl(sum(l))}</b></div>`:'<div class="em">Nenhum gasto fixo ainda. Aluguel, internet e assinaturas entram aqui e se repetem sozinhos.</div>'}</div>`}

/* ---------- cartões de crédito ---------- */
const CORES={Roxo:'#7c3aed',Laranja:'#ea580c',Preto:'#27272a',Azul:'#2563eb',Vermelho:'#dc2626',Verde:'#059669',Rosa:'#db2777'};
const chipIco='<svg viewBox="0 0 34 26" class="chipc" aria-hidden="true"><rect x="1" y="1" width="32" height="24" rx="5" fill="#f5d77a"/><path d="M1 9h10M1 17h10M23 9h10M23 17h10M11 1v24M23 1v24" stroke="#8a6d1d" stroke-width="1.3" fill="none"/></svg>';
function cardInfo(c){const hoje=td().slice(0,7),all=S.items.filter(i=>i.card===c.id&&!i.skip&&!i.paid);
// parcelas futuras ocupam o limite; assinaturas fixas de meses futuros ainda não
const usado=sum(all.filter(i=>!(i.fx&&i.due.slice(0,7)>hoje))),mes=all.filter(i=>i.due.slice(0,7)===ym),ant=all.filter(i=>i.due.slice(0,7)<ym);
return{usado,livre:c.limit-usado,mes,fatura:sum(mes),atras:sum(ant)}}
function cardsHtml(){const L=S.cards,inf=L.map(cardInfo);
const head=`<div class="card larga"><div class="ch"><small>Cartões de crédito</small><button class="qk" onclick="cardForm()">＋ Cartão</button></div>${L.length?`<div class="two ctot"><div><small>Disponível para gastar</small><b class="${inf.reduce((s,x)=>s+x.livre,0)<0?'neg':'pos'}">${brl(inf.reduce((s,x)=>s+x.livre,0))}</b></div><div><small>A pagar em ${mnome(ym+'-01')}</small><b class="${inf.some(x=>x.fatura)?'neg':'pos'}">${brl(inf.reduce((s,x)=>s+x.fatura,0))}</b></div></div>`:'<div class="em">Cadastre seu cartão com o limite para ver quanto ainda pode gastar e quanto tem para pagar.</div>'}</div>`;
return head+(L.length?`<div class="cards larga">${L.map((c,k)=>{const x=inf[k],p=c.limit?x.usado/c.limit*100:0;
return `<div class="card cc"><div class="plast" style="background:linear-gradient(135deg,${c.color},${c.color}bb)">${chipIco}<b>${esc(c.name)}</b><small>Limite ${brl(c.limit)}${c.day?' · vence dia '+c.day:''}</small></div><div class="two"><div><small>Disponível</small><b class="${x.livre<0?'neg':x.livre<c.limit*.2?'amb':'pos'}">${brl(x.livre)}</b></div><div><small>A pagar no mês</small><b class="${x.fatura?'neg':'pos'}">${brl(x.fatura)}</b></div></div>${bar(p,pHex(p))}<small>${p.toFixed(0)}% do limite usado, contando parcelas futuras${x.atras?` · <span class="neg">${brl(x.atras)} de meses anteriores</span>`:''}</small><div class="wa3"><button class="pr" onclick="compraForm('${c.id}')">＋ Compra</button><button class="gh" onclick="pagarFatura('${c.id}')">✓ Pagar fatura</button><button class="gh" onclick="cardForm('${c.id}')" aria-label="Editar cartão">✎</button></div></div>`}).join('')}</div>`:'')}
const semCartao=()=>S.items.filter(i=>i.kind==='divida'&&!i.paid&&!S.cards.some(c=>c.id===i.card));
function cardForm(id){const c=id?S.cards.find(x=>x.id==id):{name:'',limit:'',day:'',color:CORES.Roxo};
sheet(id?'Editar cartão':'Novo cartão',`<label>Nome do cartão<input id="f1" value="${esc(c.name)}" placeholder="Ex.: Nubank"></label><label>Limite total (R$)<input id="f2" inputmode="decimal" value="${c.limit}" placeholder="0,00"></label><label>Dia do vencimento da fatura<input id="f3" type="number" min="1" max="31" value="${c.day||''}"></label><label>Cor<select id="f4">${Object.entries(CORES).map(([n,h])=>`<option value="${h}" ${h===c.color?'selected':''}>${n}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="f5" checked> Ligar ao cartão as dívidas não pagas que têm esse nome</label>${id?`<button class="gh" style="width:100%;margin-bottom:10px" onclick="delCard('${id}')">🗑 Excluir cartão</button>`:''}`,()=>{
const name=$('#f1').value.trim(),limit=num($('#f2').value);if(!name||!(limit>0))return toast('Preencha nome e limite');
const d={name,limit,day:Math.max(0,Math.min(31,parseInt($('#f3').value)||0)),color:$('#f4').value};let alvo=c;
if(id)Object.assign(c,d);else{alvo={id:uid(),...d};S.cards.push(alvo)}
if($('#f5').checked){const n=nrm(name);semCartao().filter(i=>nrm(i.name).includes(n)).forEach(i=>{i.card=alvo.id;delete i.auto});S.fixos.filter(f=>f.kind==='divida'&&!f.card&&nrm(f.name).includes(n)).forEach(f=>f.card=alvo.id)}
return true})}
function delCard(id){sheet('Excluir cartão?','<p style="margin:0 0 12px">O cartão sai da lista. Os lançamentos continuam em Dívidas.</p>',()=>{S.cards=S.cards.filter(c=>c.id!==id);S.items.forEach(i=>{if(i.card===id){i.card='';delete i.auto}});S.fixos.forEach(f=>{if(f.card===id)f.card=''});return true},'Excluir')}
function compraForm(id){const c=S.cards.find(x=>x.id==id);
sheet('Compra no '+esc(c.name),`<label>O que comprou?<input id="f1" placeholder="Ex.: Tênis"></label><label>Valor total (R$)<input id="f2" inputmode="decimal" placeholder="0,00"></label><label>Parcelas<input id="f3" type="number" min="1" max="48" value="1"></label><label>Primeira fatura<input id="f4" type="month" value="${ym}"></label>`,()=>{
const name=$('#f1').value.trim(),v=num($('#f2').value),n=Math.max(1,Math.min(48,parseInt($('#f3').value)||1)),m0=$('#f4').value||ym;if(!name||!(v>0))return toast('Preencha nome e valor');
if(v>cardInfo(c).livre)toast('Atenção: passa do limite disponível');
const cent=Math.round(v*100),p=Math.floor(cent/n);
for(let k=0;k<n;k++){const m=ymAdd(m0,k);S.items.push({id:uid(),kind:'divida',name:n>1?`${name} (${k+1}/${n})`:name,value:(k?p:cent-p*(n-1))/100,cat:'Cartão',due:c.day?diaNoMes(m,c.day):m+'-01',nd:!c.day,paid:false,card:c.id})}
return true})}
function pagarFatura(id){const c=S.cards.find(x=>x.id==id),x=cardInfo(c);if(!x.mes.length)return toast('Nada a pagar neste mês');
sheet('Pagar fatura do '+esc(c.name),`<p style="margin:0 0 12px">Marcar ${x.mes.length} lançamento(s) de ${mnome(ym+'-01')} como pagos, somando <b>${brl(x.fatura)}</b>?</p>`,()=>{x.mes.forEach(i=>{i.paid=true;delete i.auto});return true},'Marcar como pago')}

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

/* ---------- primeiro acesso: a pessoa cria o próprio perfil ---------- */
const temNuvem=()=>!!(NUVEM.url&&NUVEM.key);
function primeiroAcesso(){if(!pfAtual().novo)return;
const d=document.createElement('div');d.id='ob';
d.innerHTML=`<form class="card" onsubmit="criarPerfil(event)"><svg class="arte" viewBox="0 0 120 80" aria-hidden="true"><circle cx="22" cy="24" r="18" fill="#f28aab"/><circle cx="62" cy="20" r="14" fill="#ffc2d3"/><path d="M80 6h34a17 17 0 01-34 0z" fill="#a82f66"/><circle cx="30" cy="60" r="14" fill="#a82f66"/><path d="M48 76a22 22 0 0144 0z" fill="#e8779a"/><circle cx="98" cy="50" r="18" fill="#ffc2d3"/><path d="M4 46h40c20 0 14-14 34-14h38" fill="none" stroke="#d63f77" stroke-width="2"/></svg><h2>Crie seu perfil</h2><p>Seus dados ficam separados e salvos neste navegador.</p><label>Como quer ser chamado(a)?<input id="ob1" maxlength="24" required autocomplete="given-name"></label><label>Salário mensal (opcional)<input id="ob2" inputmode="decimal" placeholder="0,00"></label><div class="temas"><span>Tema</span>${Object.entries(TEMAS).map(([k,[n,bg,ac]])=>`<button type="button" class="${temaAtual()===k?'on':''}" style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)" aria-label="${n}" onclick="temaOb(this,'${k}')"></button>`).join('')}</div><button class="pr" type="submit">Começar</button></form>`;
document.body.append(d);for(const e of document.querySelectorAll('main,nav'))e.inert=true;$('#ob1').focus()}
function criarPerfil(e){e.preventDefault();const n=$('#ob1').value.trim();if(!n){$('#ob1').focus();return toast('Digite seu nome')}
pfAtual().nome=n;delete pfAtual().novo;pfSave();const tem=S.theme;const v=num($('#ob2').value);
$('#ob').remove();for(const el of document.querySelectorAll('main,nav'))el.inert=false;
if(v>0)S.salary=v;if(v>0||tem)save();else render()}
window.addEventListener('DOMContentLoaded',primeiroAcesso);
function temaOb(el,k){S.theme=k;render();el.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el))}
