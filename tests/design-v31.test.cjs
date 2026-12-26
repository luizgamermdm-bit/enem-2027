const assert=require('node:assert/strict');
const D=require('../design-v31.js');
assert.equal(D.subjectArea('Física'),'Natureza');
assert.equal(D.subjectArea('História'),'Humanas');
assert.equal(D.subjectArea('Inglês/Espanhol'),'Linguagens');
assert.equal(D.subjectArea('Outra'),'Outra');
const sessions=[
  {date:'2026-12-26',minutes:60},{date:'2027-02-02',minutes:90},
  {date:'2027-02-03',minutes:20,type:'Não feito'},{date:'2027-02-10',minutes:500}
];
assert.deepEqual(D.monthlySeries(sessions,'2027-02-05','2026-12',680),[
  {key:'2026-12',minutes:740},{key:'2027-01',minutes:0},{key:'2027-02',minutes:90}
]);
assert.equal(D.monthlySeries(sessions,'2027-02-05','2026-12',680,2).length,2);
console.log('OK: áreas e evolução mensal');
