/* ===== Sincronização na nuvem (Supabase) =====
   Os dados continuam salvos no aparelho (funciona offline). A nuvem só espelha:
   cada aparelho envia suas mudanças e junta as dos outros (a edição mais recente de cada item vence;
   exclusões são lembradas para não "ressuscitarem"). Tema e sons ficam só em cada aparelho. */
const SYK='mf_sync_v1'+pfSuf(PF.ativo);
let SY={};try{SY=JSON.parse(localStorage.getItem(SYK))||{}}catch(e){}
const syS=()=>{try{localStorage.setItem(SYK,JSON.stringify(SY))}catch(e){}};
const syOn=()=>!!(SY.url&&SY.key&&SY.rt);
const syPersist=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let syBusy=false,syT=null,syR=null;
const SYC=['items','goals','aportes','fixos','cards'];
const SQL=`create table if not exists public.meu_financeiro (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
alter table public.meu_financeiro enable row level security;
revoke all on public.meu_financeiro from anon;
grant select, insert, update on public.meu_financeiro to authenticated;
drop policy if exists "dono_le" on public.meu_financeiro;
drop policy if exists "dono_insere" on public.meu_financeiro;
drop policy if exists "dono_atualiza" on public.meu_financeiro;
create policy "dono_le" on public.meu_financeiro for select to authenticated using ((select auth.uid()) = user_id);
create policy "dono_insere" on public.meu_financeiro for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "dono_atualiza" on public.meu_financeiro for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);`;
const hhmm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
function syDesc(){return !syOn()?'Não conectado: use os mesmos dados nos 3 aparelhos':syBusy?'Sincronizando…':SY.err?'Conectado, mas falhou: '+SY.err:'Conectado'+(SY.last?' · sincronizado às '+hhmm(SY.last):'')}
function syLabel(){return !syOn()?'Dados salvos neste aparelho':syBusy?'Sincronizando…':SY.err?'Sem sincronizar agora':'Sincronizado às '+hhmm(SY.last||Date.now())}
function syUI(){const el=document.getElementById('sysb');if(el)el.textContent=syDesc();if(typeof sbx==='function')sbx()}
/* ----- o que vai para a nuvem ----- */
const syPayload=(s=S)=>({salary:s.salary||0,rt:s.rt||0,lim:s.lim||{},cu:s.cu||0,items:s.items||[],goals:s.goals||[],aportes:s.aportes||[],fixos:s.fixos||[],cards:s.cards||[],del:s.del||{}});
const syFull=R=>({salary:R.salary||0,rt:R.rt||0,lim:R.lim||{},cu:R.cu||0,items:R.items||[],goals:R.goals||[],aportes:R.aportes||[],fixos:R.fixos||[],cards:R.cards||[],del:R.del||{}});
const sySig=o=>JSON.stringify([o.salary,o.rt||0,o.lim||{},o.cu||0,...['items','goals','aportes','fixos','cards'].map(c=>(o[c]||[]).map(e=>e.id+':'+(e.u||0)).sort()),Object.entries(o.del||{}).sort()]);
/* ----- carimbo de data nas mudanças (detecta edições e exclusões sozinho) ----- */
function syStamp(){const now=Date.now();let ch=false;S.del=S.del||{};SY.sig=SY.sig||{};const seen={};
for(const c of SYC)for(const e of S[c]||[]){seen[e.id]=1;const{u,...r}=e,s=JSON.stringify(r);if(SY.sig[e.id]!==s){e.u=e.auto?1:now;SY.sig[e.id]=s;ch=true}}
for(const id in SY.sig)if(!seen[id]){S.del[id]=now;delete SY.sig[id];ch=true}
const cs=JSON.stringify([S.salary,S.rt||0,S.lim||{}]);if(SY.csig!==cs){S.cu=now;SY.csig=cs;ch=true}
return ch}
function syRebuild(){SY.sig={};for(const c of SYC)for(const e of S[c]||[]){const{u,...r}=e;SY.sig[e.id]=JSON.stringify(r)}SY.csig=JSON.stringify([S.salary,S.rt||0,S.lim||{}]);syS()}
function syStampHook(){if(!syOn())return;syStamp();syS();syLater()}
const syLater=()=>{clearTimeout(syT);syT=setTimeout(()=>syncNow(true),2000)};
/* ----- mesclagem ----- */
function syMerge(L,R){const M={...L};M.del={...(R.del||{})};for(const k in (L.del||{}))M.del[k]=Math.max(M.del[k]||0,L.del[k]);
for(const c of SYC){const m={};for(const e of (R[c]||[]))m[e.id]=e;for(const e of (L[c]||[])){const o=m[e.id];if(!o||(e.u||0)>=(o.u||0))m[e.id]=e}
M[c]=Object.values(m).filter(e=>!(M.del[e.id]&&M.del[e.id]>=(e.u||0)))}
if((R.cu||0)>(L.cu||0)){M.salary=R.salary;M.rt=R.rt;M.lim=R.lim;M.cu=R.cu}
const old=Date.now()-90*864e5;for(const k in M.del)if(M.del[k]<old)delete M.del[k];
return M}
function syApply(M){S.salary=M.salary||0;S.rt=M.rt||0;S.lim=M.lim||{};S.cu=M.cu||0;S.items=M.items;S.goals=M.goals;S.aportes=M.aportes;S.fixos=M.fixos||[];S.cards=M.cards||[];S.del=M.del||{};delete S.seeded;syRebuild();syPersist()}
/* ----- conversa com o Supabase ----- */
async function syRefresh(){const r=await fetch(SY.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SY.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:SY.rt})});const j=await r.json().catch(()=>({}));
if(!r.ok||!j.access_token){if(r.status>=400&&r.status<500){SY.rt='';SY.err='Sessão expirada. Entre de novo.';syS()}throw new Error('Sessão expirada')}
SY.at=j.access_token;SY.rt=j.refresh_token||SY.rt;SY.exp=Date.now()+(j.expires_in||3600)*1000;syS()}
async function syFetch(path,opt={},retry=true){if(!SY.at||Date.now()>(SY.exp||0)-60000)await syRefresh();
const r=await fetch(SY.url+path,{...opt,headers:{apikey:SY.key,Authorization:'Bearer '+SY.at,'Content-Type':'application/json',...(opt.headers||{})}});
if(r.status===401&&retry){await syRefresh();return syFetch(path,opt,false)}
if(!r.ok){let m='';try{const j=await r.json();m=j.message||j.msg||j.error||''}catch(e){}throw new Error((m||'Erro do servidor')+' ('+r.status+')')}
return r}
const syGet=async()=>(await syFetch('/rest/v1/meu_financeiro?select=dados,atualizado&limit=1')).json();
const syPut=async p=>{const at=new Date().toISOString();await syFetch('/rest/v1/meu_financeiro',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:SY.uid,dados:p,atualizado:at})});SY.rts=new Date(at).getTime()};
const syMsg=e=>e&&e.name==='TypeError'?'Sem conexão':/permission denied|find the table|does not exist/i.test((e&&e.message)||'')?'O banco não está pronto: rode o supabase.sql':(e&&e.message)||'Falha';
async function syncNow(silent){if(!syOn()||syBusy||pfAtual().primeiraSync)return;
if(silent&&document.getElementById('sh').classList.contains('open')){setTimeout(()=>syncNow(true),8000);return}
syBusy=true;syUI();
try{if(syStamp())syPersist();syS();const L=syPayload(),ls=sySig(L);
// confere só a data da última gravação (poucos bytes); só baixa tudo se mudou, para poupar a cota de tráfego do plano gratuito
const head=await(await syFetch('/rest/v1/meu_financeiro?select=atualizado&limit=1')).json(),rts=head[0]?new Date(head[0].atualizado).getTime():0;
if(head.length&&SY.rts===rts&&SY.lsig===ls){SY.last=Date.now();SY.err='';syS();if(!silent)toast('Tudo em dia');return}
const rows=await syGet(),R=rows[0]&&rows[0].dados,M=R?syMerge(L,R):L,before=ls,after=sySig(M);if(R)SY.rts=new Date(rows[0].atualizado).getTime();
if(after!==before)syApply(M);
if(!R||sySig(R)!==after)await syPut(syPayload());
SY.lsig=sySig(syPayload());SY.last=Date.now();SY.err='';syS();if(after!==before)render();if(!silent)toast('Sincronizado')}
catch(e){SY.err=syMsg(e);syS();if(!silent)toast('Não sincronizou: '+SY.err)}
finally{syBusy=false;syUI()}}
/* ----- primeira conexão ----- */
async function syFirst(){SY.sig={};SY.csig='';if(syStamp())syPersist();syS();
const rows=await syGet(),R=rows[0]&&rows[0].dados;
if(!R||!((R.items||[]).length||(R.goals||[]).length||(R.fixos||[]).length||(R.cards||[]).length||R.salary)){await syPut(syPayload());SY.last=Date.now();SY.err='';syS();return 'enviado'}
if(S.seeded){syApply(syFull(R));SY.last=Date.now();SY.err='';syS();return 'nuvem'}
syR=R;
$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn"><h3>Já existem dados na nuvem</h3><p style="margin:0 0 12px;font-size:13px;color:var(--mu)">Este aparelho também tem dados. O que fazer?</p><div class="mu"><button onclick="syPick('merge')">⇄ Juntar os dois<small>Recomendado: mantém tudo e usa a edição mais recente de cada item</small></button><button onclick="syPick('cloud')">☁ Usar os dados da nuvem<small>Substitui os dados deste aparelho (uma cópia fica guardada)</small></button><button class="dg" onclick="syPick('local')">📱 Usar os dados deste aparelho<small>Substitui o que está na nuvem</small></button></div></div>`;
$('#sh').classList.add('open');return 'escolha'}
async function syPick(m){cl();try{const R=syR;
if(m==='cloud'){try{localStorage.setItem(KEY+'_bak_antes_nuvem',JSON.stringify(S))}catch(e){}syApply(syFull(R))}
else if(m==='merge')syApply(syMerge(syPayload(),R));
await syPut(syPayload());SY.last=Date.now();SY.err='';syS();render();toast('Conectado e sincronizado')}
catch(e){toast('Falha: '+syMsg(e))}finally{syUI()}}
const syErr=(m,mode,st,j)=>{m=String(m||'');return /Invalid login/i.test(m)?'E-mail ou senha incorretos.':/already registered|already been registered/i.test(m)?'Esse e-mail já tem conta: toque em Entrar.':/not confirmed/i.test(m)?'Confirme o e-mail da conta e tente de novo.':/Password should|weak/i.test(m)?'Senha curta: use pelo menos 6 caracteres.':/Signups not allowed|signup.*disabled/i.test(m)?'O cadastro está desativado no projeto.':/Invalid API key|apikey/i.test(m)?'Chave do projeto incorreta.':'Erro: '+(m||st)};
async function syLogin(mode){const g=id=>((document.getElementById(id)||{}).value||'').trim();let url=g('sy1').replace(/\/+$/,''),key=g('sy2');const email=g('sy3'),pass=(document.getElementById('sy4')||{}).value||'';
if(g('sy0')){try{const c=JSON.parse(atob(g('sy0')));url=c.u;key=c.k}catch(e){return toast('Código de conexão inválido')}}
if(!/^https?:\/\//.test(url)||!key||!email||pass.length<6)return toast('Preencha endereço, chave, e-mail e senha (mínimo 6 caracteres)');
toast('Conectando…');
try{const r=await fetch(url+(mode==='up'?'/auth/v1/signup':'/auth/v1/token?grant_type=password'),{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({email,password:pass})}),j=await r.json().catch(()=>({}));
if(!r.ok||!j.access_token){if(r.ok&&(j.id||j.user))return toast('Conta criada. Confirme o e-mail e depois toque em Entrar');return toast(syErr(j.msg||j.error_description||j.message||j.error,mode,r.status,j))}
SY={url,key,email,uid:(j.user||{}).id,at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,sig:{}};syS();
const how=await syFirst();if(how!=='escolha'){cl();render();toast(how==='nuvem'?'Conectado: dados da nuvem carregados':'Conectado e sincronizado')}}
catch(e){toast(syMsg(e)==='Sem conexão'?'Sem conexão ou endereço do projeto incorreto':'Falha: '+syMsg(e))}finally{syUI()}}
function syCopyTxt(t,msg){const ok=()=>toast(msg||'Copiado');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok).catch(()=>syCopyOld(t,ok));else syCopyOld(t,ok)}
function syCopyOld(t,ok){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Não consegui copiar; selecione e copie à mão')}a.remove()}
const syCode=()=>btoa(JSON.stringify({u:SY.url,k:SY.key}));
function syOut(){SY={};syS();cl();render();toast('Desconectado. Os dados continuam neste aparelho')}
function syncForm(){
if(syOn()){$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn"><h3>Sincronização na nuvem</h3><p style="margin:0 0 4px;font-size:14px">Conectado como <b>${esc(SY.email||'')}</b></p><small id="sysb">${esc(syDesc())}</small><div class="mu"><button onclick="syncNow(false)">⟳ Sincronizar agora<small>Envia e recebe as mudanças neste momento</small></button><button onclick="syCopyTxt(syCode(),'Código copiado: cole nos outros aparelhos')">⎘ Copiar código de conexão<small>Cole nos outros aparelhos para não digitar o endereço e a chave</small></button><button class="dg" onclick="syOut()">Sair da nuvem neste aparelho<small>Os dados continuam salvos aqui</small></button></div><div class="bt" style="grid-template-columns:1fr"><button class="gh" onclick="cl()">Fechar</button></div></div>`}
else{$('#sh').innerHTML=`<div class="bd" onclick="cl()"></div><div class="pn sy"><h3>Sincronização na nuvem</h3><p style="margin:0 0 10px;font-size:13px;color:var(--mu)">Entre com a mesma conta nos 3 aparelhos e os dados ficam iguais. Primeira vez? Veja o passo a passo abaixo.</p>
<div ${temNuvem()?'hidden':''}><label>Código de conexão (se já tiver copiado de outro aparelho)<input id="sy0" placeholder="Cole aqui e pule os dois campos seguintes" autocomplete="off"></label>
<label>Endereço do projeto<input id="sy1" value="${esc(NUVEM.url)}" placeholder="https://xxxx.supabase.co" autocomplete="off" inputmode="url"></label>
<label>Chave pública (anon / publishable)<input id="sy2" placeholder="eyJ... ou sb_publishable_..." autocomplete="off" value="${esc(NUVEM.key)}"></label></div>
<label>E-mail<input id="sy3" type="email" autocomplete="email"></label>
<label>Senha (mínimo 6 caracteres)<input id="sy4" type="password" autocomplete="current-password"></label>
<div class="bt"><button class="gh" onclick="syLogin('up')">Criar conta</button><button class="pr" onclick="syLogin('in')">Entrar</button></div>
<details ${temNuvem()?'hidden':''}><summary>Como configurar (só na primeira vez)</summary><ol><li>Crie uma conta grátis em <b>supabase.com</b> e um <b>novo projeto</b> (anote a senha do banco).</li><li>Menu <b>SQL Editor</b>: cole o código abaixo e clique em <b>Run</b>.<button class="gh sm" onclick="syCopyTxt(SQL,'SQL copiado')">Copiar SQL</button><pre>${SQL}</pre></li><li><b>Authentication</b>, depois <b>Sign In / Providers</b>, depois <b>Email</b>: desligue <b>Confirm email</b>.</li><li><b>Project Settings</b>: copie o <b>Project URL</b> e, em <b>API Keys</b>, a chave <b>publishable</b> e cole acima.</li><li>Toque em <b>Criar conta</b> neste aparelho. Nos outros, use <b>Entrar</b> com o mesmo e-mail e senha.</li></ol></details>
<button class="gh" style="width:100%;margin-top:10px" onclick="cl()">Fechar</button></div>`}
$('#sh').classList.add('open');cb=null}
/* ----- gatilhos: ao abrir, ao voltar para o app, ao recuperar a internet e a cada 45 s ----- */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncNow(true)});
window.addEventListener('online',()=>syncNow(true));
setInterval(()=>{if(!document.hidden)syncNow(true)},45000);
if(syOn())setTimeout(()=>syncNow(true),800);
