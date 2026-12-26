const assert = require('node:assert/strict');
const H = require('../month-history-v30.js');
const sessions = [
  {date:'2026-12-27', minutes:60}, {date:'2026-12-31', minutes:120},
  {date:'2027-01-01', minutes:30}, {date:'2027-01-04', minutes:90},
  {date:'2027-01-09', minutes:500}, {date:'2027-01-05', minutes:100, type:'Não feito'}
];
const [jan, dec] = H.months(sessions,'2027-01-06','2026-12',680);
assert.equal(jan.key,'2027-01');
assert.equal(jan.total,120);
assert.deepEqual(jan.weeks.map(w=>w.minutes),[30,90]);
assert.equal(jan.weeks[0].from,'2027-01-01');
assert.equal(dec.total,860);
assert.equal(dec.legacy,680);
assert.equal(dec.weeks.reduce((n,w)=>n+w.minutes,0)+dec.legacy,dec.total);
assert.equal(dec.current,false);
assert.equal(jan.current,true);
assert.equal(H.monday('2027-01-01'),'2026-12-28');
assert.equal(H.months([], '2027-02-01','2026-12',680)[0].total,0);
console.log('OK: histórico mensal, virada de ano e semanas sem duplicação');
