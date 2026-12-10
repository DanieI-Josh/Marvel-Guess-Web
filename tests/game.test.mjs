import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {normalize,compare,search,newGame,guess,finish,score,restore} from '../dist/game.mjs';
const catalog=JSON.parse(readFileSync(new URL('../dist/assets/personagens.json',import.meta.url)));
test('catálogo completo e retratos locais',()=>{
 assert.equal(catalog.length,100);assert.equal(new Set(catalog.map(c=>c.nome)).size,100);
 for(const c of catalog) assert.ok(existsSync(new URL('../dist/assets/'+c.retrato,import.meta.url)));
});
test('comparação de conjuntos e busca por identidade sem acentos',()=>{
 assert.equal(compare(['A','B'],['B','A']),'equal');
 assert.equal(compare(['A'],['A','B']),'partial');
 assert.equal(compare(['A'],['C']),'different');
 assert.equal(normalize('Viúva Negra'),'viuvanegra');
 assert.equal(search(catalog,'Tony Stark',[])[0].nome,'Homem de Ferro');
 assert.equal(search(catalog,'Tony Stark',['Homem de Ferro']).length,0);
});
test('partida ilimitada, repetição, pontuação, restauração e duração',()=>{
 const g=newGame(catalog,'Josh',1000,()=>0);
 const secret=catalog.find(c=>c.nome===g.secret);
 const wrong=catalog.filter(c=>c!==secret);
 for(const c of wrong)guess(g,c.nome,2000);
 assert.equal(g.status,'playing');assert.equal(score(g),100);
 assert.equal(guess(g,wrong[0].nome,2000),false);assert.equal(g.guesses.length,99);
 const saved=restore(JSON.parse(JSON.stringify(g)),catalog);assert.equal(saved.secret,g.secret);
 guess(g,g.secret,7201000);assert.equal(g.status,'won');assert.equal(score(g),100);
 const r=finish(g,0);assert.equal(r.duracaoSegundos,7200);assert.equal(r.pontuacao,100);
 const surrender=newGame(catalog,'Cecília',1000,()=>0);surrender.status='lost';surrender.ended=2000;
 assert.equal(finish(surrender,0).pontuacao,0);
 assert.equal(restore({secret:'inexistente'},catalog),null);
});
