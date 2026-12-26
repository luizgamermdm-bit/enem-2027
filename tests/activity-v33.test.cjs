const assert=require('node:assert/strict');
const A=require('../activity-v33.js');
const aula='Aula / conteúdo novo', exerc='Exercícios', revisao='Revisão';
assert.equal(A.xp(60,[aula,exerc],{[aula]:30,[exerc]:30}),18);
assert.equal(A.xp(80,[aula,exerc,revisao],{[aula]:30,[exerc]:30,[revisao]:20}),23);
assert.equal(A.xp(120,[aula],{[aula]:120}),30);
assert.equal(A.xp(60,[aula,exerc],{[aula]:30,[exerc]:20}),null);
assert.equal(A.xp(60,[aula,exerc],{[aula]:60,[exerc]:0}),null);
assert.deepEqual(A.resize({[aula]:30,[exerc]:30},[aula,exerc,revisao],80),
  {[aula]:30,[exerc]:30,[revisao]:20});
assert.deepEqual(A.fromSession({minutes:60},[aula,exerc]),{[aula]:30,[exerc]:30});
assert.equal(A.xp(30,['Não feito'],{'Não feito':30}),0);
console.log('OK: XP por minutos de atividade e distribuição');
