/* ===== Perfis: cada navegador guarda os seus; cada perfil tem dados separados =====
   O perfil "p1" usa as mesmas chaves de sempre, então os dados já cadastrados não mudam de lugar. */
const VERSAO=24; // subir a cada entrega, junto com ?v= (index.html) e CACHE (sw.js)
const PFK='mf_perfis_v1';
let PF=null;try{PF=JSON.parse(localStorage.getItem(PFK))}catch(e){}
if(!PF||!Array.isArray(PF.lista)||!PF.lista.length){
  let tinha=false;try{tinha=!!(localStorage.getItem('meu_financeiro_primeira_v1')||localStorage.getItem('jhennifer_financeiro_v1'))}catch(e){}
  PF={ativo:'p1',lista:[{id:'p1',nome:tinha?'Jhennifer':'Meu perfil',novo:!tinha}]};
}
if(!PF.lista.some(p=>p.id===PF.ativo))PF.ativo=PF.lista[0].id;
const pfSave=()=>{try{localStorage.setItem(PFK,JSON.stringify(PF))}catch(e){}};pfSave();
const pfAtual=()=>PF.lista.find(p=>p.id===PF.ativo);
const pfSuf=id=>id==='p1'?'':'_'+id;
const pfNome=()=>pfAtual().nome;
