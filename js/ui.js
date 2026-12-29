/* ===== Interface inspirada nas referências: saldo com mini-gráfico, ações rápidas,
   atividade recente, rosca de categorias e opção de ocultar valores ===== */
const OLHO='<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
let oculto=false;try{oculto=localStorage.getItem('mf_oculto')==='1'}catch(e){}
function alternaOlho(){oculto=!oculto;try{localStorage.setItem('mf_oculto',oculto?'1':'0')}catch(e){}render()}
const saud=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
function faisca(){const v=[-5,-4,-3,-2,-1,0].map(n=>{const k=ymAdd(ym,n);return{t:mTot(k),d:S.salary-mTot(k)-mRes(k)}});
if(!S.salary||v.filter(x=>x.t).length<2)return'';
const d=v.slice(v.findIndex(x=>x.t)).map(x=>x.d),mn=Math.min(...d),mx=Math.max(...d),p=d.map((n,i)=>[4+i*110/(d.length-1||1),42-(mx===mn?18:(n-mn)/(mx-mn)*36)]);
const l=p.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1].toFixed(1)).join(' ');
return `<svg class="faisca" viewBox="0 0 120 48" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Disponível nos últimos 6 meses"><path d="${l} L114 48 L4 48Z" fill="currentColor" opacity=".14"/><path d="${l}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p.at(-1)[0]}" cy="${p.at(-1)[1].toFixed(1)}" r="3.5" fill="currentColor"/></svg>`}
const acoes=()=>`<div class="acoes larga">${[['gastos','Gasto',"itemForm('gasto')"],['dividas','Cartões',"tab='dividas';render();scrollTo(0,0)"],['reserva','Guardar',"aporteForm('reserva')"],['cog','Mais','config()']].map(([ic,t,f])=>`<button onclick="${f}"><i>${svg(IC[ic])}</i>${t}</button>`).join('')}</div>`;
function recentes(){const l=ma().slice().sort((a,b)=>b.due.localeCompare(a.due)).slice(0,4);if(!l.length)return'';
return `<div class="card recentes larga"><div class="ch"><b>Atividade recente</b><button onclick="tab='gastos';render();scrollTo(0,0)">Ver tudo →</button></div>${l.map(i=>`<button class="rec" onclick="itemForm('${i.kind}','${i.id}')"><i>${ICO[i.cat]||'📦'}</i><span><b>${esc(i.name)}</b><small>${i.cat}</small></span><span class="fim"><b class="${i.paid?'pos':''}">${i.paid?'':'− '}${brl(i.value)}</b><small>${i.nd?'sem data':i.due.slice(8)+'/'+i.due.slice(5,7)}</small></span></button>`).join('')}</div>`}
function rosca(){const m={};ma().forEach(i=>m[i.cat]=(m[i.cat]||0)+i.value);let e=Object.entries(m).sort((a,b)=>b[1]-a[1]);const t=e.reduce((s,x)=>s+x[1],0);if(!t)return'';
if(e.length>4)e=[...e.slice(0,3),['Demais',e.slice(3).reduce((s,x)=>s+x[1],0)]];
let ac=0;const arcos=e.map(([,v],k)=>{const p=v/t*100,a=`<circle r="40" cx="50" cy="50" fill="none" style="stroke:var(--d${k+1})" stroke-width="15" pathLength="100" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${-ac}"/>`;ac+=p;return a}).join('');
return `<div class="rosca"><svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-90 50 50)">${arcos}</g></svg><ul>${e.map(([k,v],n)=>`<li><i style="background:var(--d${n+1})"></i>${k}<b>${(v/t*100).toFixed(0)}%</b></li>`).join('')}</ul></div>`}
const render1=render;render=function(){render1();
document.body.classList.toggle('oculto',oculto);
$('#ola').textContent=saud()+', '+pfNome()+' ▾';document.querySelector('header h1').dataset.av=pfNome()[0].toUpperCase();
if(tab!=='painel')return;
const h=document.querySelector('#v .kpis>.hero');if(!h)return;
h.querySelector('.hh small').insertAdjacentHTML('beforeend',`<button class="olho" onclick="alternaOlho()" aria-label="${oculto?'Mostrar':'Ocultar'} valores" aria-pressed="${oculto}">${svg(OLHO)}</button>`);
h.querySelector('.big').insertAdjacentHTML('afterend',faisca());
const k=document.querySelector('#v .kpis');
if(innerWidth<768)h.insertAdjacentHTML('afterend',acoes());else k.insertAdjacentHTML('afterend',acoes());
document.querySelector('#v .r3').insertAdjacentHTML('beforebegin',recentes());
const c=document.querySelector('#v .cats');if(c)c.insertAdjacentHTML('beforebegin',rosca())};
render();
