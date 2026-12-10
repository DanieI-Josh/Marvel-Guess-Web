export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function compare(a,b){
 if(!Array.isArray(a))return a===b?'equal':'different';
 const x=new Set(a),y=new Set(b);
 return x.size===y.size&&[...x].every(v=>y.has(v))?'equal':[...x].some(v=>y.has(v))?'partial':'different';
}
export function search(catalog,query,used){
 const q=normalize(query);
 return catalog.filter(c=>!used.includes(c.nome)).map(c=>{
 const n=normalize(c.nome),aliases=c.apelidos.map(normalize);
 const rank=n.startsWith(q)?0:n.includes(q)?1:aliases.some(a=>a.startsWith(q))?2:aliases.some(a=>a.includes(q))?3:9;
 return {c,rank};}).filter(x=>x.rank<9).sort((a,b)=>a.rank-b.rank||a.c.nome.localeCompare(b.c.nome,'pt-BR')).map(x=>x.c);
}
export function newGame(catalog,player,now=Date.now(),random=Math.random){return {secret:catalog[Math.floor(random()*catalog.length)].nome,player,started:now,ended:null,guesses:[],status:'playing',id:globalThis.crypto.randomUUID()};}
export function guess(g,name,now=Date.now()){
 if(g.status!=='playing'||g.guesses.includes(name))return false;
 g.guesses.push(name);if(name===g.secret){g.status='won';g.ended=now;}return true;
}
export function score(g){return g.status==='lost'?0:Math.max(100,1000-50*(g.guesses.length-(g.status==='won'?1:0)));}
export function finish(g,record){return {id:g.id,jogador:g.player,data:new Date(g.ended).toISOString(),pontuacao:score(g),duracaoSegundos:Math.max(0,Math.floor((g.ended-g.started)/1000)),novoRecorde:score(g)>record,personagem:g.secret,palpites:g.guesses.length,resultado:g.status};}
export function restore(g,catalog){
 const names=new Set(catalog.map(c=>c.nome));
 if(!g||!names.has(g.secret)||!Array.isArray(g.guesses)||g.guesses.some(n=>!names.has(n))||new Set(g.guesses).size!==g.guesses.length||!Number.isFinite(g.started)||!['playing','won','lost'].includes(g.status)||typeof g.player!=='string'||typeof g.id!=='string')return null;
 if(g.status!=='playing'&&!Number.isFinite(g.ended))return null;
 return g;
}
