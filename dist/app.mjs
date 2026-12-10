import {normalize,compare,search,newGame,guess,score,finish,restore} from './game.mjs';
const $=id=>document.getElementById(id),catalog=await fetch('./assets/personagens.json').then(r=>{if(!r.ok)throw Error('Catálogo indisponível');return r.json();}).catch(()=>{ $('message').textContent='Não foi possível carregar os personagens. Recarregue a página.';$('game').hidden=false;$('start-form').hidden=true;return [];});
const memory=new Map();let storageAvailable=true;
function read(key,fallback){try{return JSON.parse(localStorage.getItem('mg:'+key))??fallback;}catch{return memory.get(key)??fallback;}}
function write(key,value){memory.set(key,value);try{localStorage.setItem('mg:'+key,JSON.stringify(value));}catch{storageAvailable=false;$('storage-warning').hidden=false;}}
let records=read('history',[]);if(!Array.isArray(records))records=[];
let record=Number(read('record',0))||0,game=restore(read('game',null),catalog),matches=[],active=-1,ranking=false;
$('player').value=String(read('player','')).slice(0,35);
const el=(tag,text,className)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;};
function image(c){const i=document.createElement('img');i.src='./assets/'+c.retrato;i.alt='';i.loading='lazy';return i;}
function persist(){write('game',game);}
function closeSuggestions(){ $('suggestions').hidden=true;$('query').setAttribute('aria-expanded','false');$('query').removeAttribute('aria-activedescendant');active=-1;}
function suggestions(){
 if(!game||game.status!=='playing')return;
 matches=search(catalog,$('query').value,game.guesses);active=-1;
 const list=$('suggestions');list.replaceChildren();
 for(const [i,c]of matches.entries()){
 const b=el('button',undefined,'suggestion');b.type='button';b.id='suggestion-'+i;b.setAttribute('role','option');b.setAttribute('aria-selected','false');b.tabIndex=-1;b.append(image(c),el('span',c.nome));b.addEventListener('click',()=>submit(c));list.append(b);
 }
 if(!matches.length)list.append(el('p','Nenhum personagem disponível com esse nome.','no-results'));
 list.hidden=false;$('query').setAttribute('aria-expanded','true');
}
function saveResult(){
 if(game.status==='playing'||records.some(r=>r.id===game.id))return;
 const result=finish(game,record);records.unshift(result);record=Math.max(record,result.pontuacao);write('history',records);write('record',record);
}
function render(){
 if(!game)return;$('start-form').hidden=true;$('game').hidden=false;$('player-name').textContent=game.player;$('attempts').textContent=game.guesses.length;$('points').textContent=score(game);$('record').textContent=record;
 const ended=game.status!=='playing';$('guess-form').hidden=ended;$('surrender').hidden=ended;$('again').hidden=!ended;$('end-banner').hidden=!ended;$('empty').hidden=game.guesses.length>0||ended;$('table-wrap').hidden=!game.guesses.length;
 const secret=catalog.find(c=>c.nome===game.secret);$('guesses').replaceChildren();
 for(const name of [...game.guesses].reverse()){
 const c=catalog.find(c=>c.nome===name),row=el('tr'),nameCell=el('td',undefined,'character');nameCell.append(image(c),el('span',name));row.append(nameCell);
 for(const key of ['genero','tipo','origem','afiliacoes','poderes']){
 const status=compare(c[key],secret[key]),cell=el('td',undefined,status),symbol=el('span',status==='equal'?'✓':status==='partial'?'≈':'×','symbol');
 symbol.setAttribute('aria-label',status==='equal'?'Igual':status==='partial'?'Em comum':'Diferente');cell.append(symbol);
 if(Array.isArray(c[key])){const list=el('ul');for(const value of c[key])list.append(el('li',value));cell.append(list);}else cell.append(el('span',c[key]));row.append(cell);
 }$('guesses').append(row);
 }
 if(ended){const banner=$('end-banner');banner.className=game.status==='lost'?'lost':'';const copy=el('div');copy.append(el('h2',game.status==='won'?'Caso resolvido!':'Mistério revelado'),el('p',secret.nome),el('p',`${score(game)} pontos · ${game.guesses.length} ${game.guesses.length===1?'palpite':'palpites'}`));banner.replaceChildren(image(secret),copy);}
}
function submit(c){
 if(!game||!c||!guess(game,c.nome)){$('message').textContent='Escolha um personagem que você ainda não usou.';return;}
 $('query').value='';closeSuggestions();$('message').textContent='';persist();saveResult();render();if(game.status==='playing')$('query').focus();else $('again').focus();
}
$('start-form').addEventListener('submit',e=>{e.preventDefault();if(!catalog.length)return;const name=$('player').value.trim();if(!name){$('player').focus();return;}write('player',name);game=newGame(catalog,name);persist();render();$('query').focus();});
$('guess-form').addEventListener('submit',e=>{e.preventDefault();const q=normalize($('query').value),exact=catalog.find(c=>[c.nome,...c.apelidos].some(n=>normalize(n)===q));if(!exact){$('message').textContent='Escolha um personagem na lista ou digite o nome completo.';return;}submit(exact);});
$('query').addEventListener('input',suggestions);$('query').addEventListener('focus',suggestions);
$('query').addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeSuggestions();return;}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
 e.preventDefault();if($('suggestions').hidden)suggestions();if(!matches.length)return;
 active=(active+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
 [...$('suggestions').querySelectorAll('[role=option]')].forEach((n,i)=>n.setAttribute('aria-selected',String(i===active)));
 $('query').setAttribute('aria-activedescendant','suggestion-'+active);$('suggestion-'+active).scrollIntoView({block:'nearest'});
 }else if(e.key==='Enter'&&active>=0&&!$('suggestions').hidden){e.preventDefault();submit(matches[active]);}
});
document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))closeSuggestions();});
$('surrender').onclick=()=>$('surrender-dialog').showModal();
$('confirm-surrender').onclick=()=>{if(!game||game.status!=='playing')return;game.status='lost';game.ended=Date.now();persist();saveResult();closeSuggestions();$('surrender-dialog').close();render();$('again').focus();};
$('again').onclick=()=>{game=newGame(catalog,game.player);persist();$('message').textContent='';$('query').value='';render();$('query').focus();};
function duration(seconds){const s=Math.max(0,Math.floor(seconds));return `${Math.floor(s/3600)?Math.floor(s/3600)+'h ':''}${Math.floor(s/60)%60}min ${s%60}s`;}
function history(){
 $('recent-tab').setAttribute('aria-pressed',String(!ranking));$('ranking-tab').setAttribute('aria-pressed',String(ranking));const list=$('history-list');list.replaceChildren();
 const sorted=[...records].sort(ranking?(a,b)=>b.pontuacao-a.pontuacao||b.data.localeCompare(a.data):(a,b)=>b.data.localeCompare(a.data));
 if(!sorted.length){list.append(el('p','Seu histórico começa quando você terminar a primeira partida.'));return;}
 for(const r of sorted.slice(0,ranking?10:100)){
 const row=el('div',undefined,'history-item'),c=catalog.find(c=>c.nome===r.personagem),copy=el('div');if(c)row.append(image(c));
 copy.append(el('strong',r.jogador+' · '+(r.resultado==='won'?'Acertou':'Desistiu')),el('span',r.personagem),el('br'),el('small',`${new Date(r.data).toLocaleString('pt-BR')} · ${duration(r.duracaoSegundos)} · ${r.palpites} palpites`));row.append(copy,el('span',r.pontuacao+' pts','history-score'));list.append(row);
 }
}
$('history-open').onclick=()=>{history();$('history-dialog').showModal();};$('rules-open').onclick=()=>$('rules-dialog').showModal();
$('recent-tab').onclick=()=>{ranking=false;history();};$('ranking-tab').onclick=()=>{ranking=true;history();};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
if(game){saveResult();render();}
// Reconcile other tabs to avoid overwriting a newer saved game or result.
window.addEventListener('storage',e=>{if(e.key?.startsWith('mg:')){records=read('history',[]);record=Number(read('record',0))||0;const saved=restore(read('game',null),catalog);if(saved){game=saved;closeSuggestions();render();}if($('history-dialog').open)history();}});
