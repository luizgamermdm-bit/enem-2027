const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const P=require('../planning-v1.js');
const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'..','catalogo-conteudos-enem-2027-revisado.json'),'utf8'));
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'..','service-worker.js'),'utf8');

assert.equal(catalog.contents.length,139);
assert.equal(new Set(catalog.contents.map(x=>x.id)).size,139,'catalog ids are unique');
const ids=new Set(catalog.contents.map(x=>x.id));
for(const x of catalog.contents){
  assert.equal(x.status,'not-started');
  assert.deepEqual(x.evidence,[]);
  for(const p of x.prerequisiteIds) assert.ok(ids.has(p),`${x.id} has a known prerequisite ${p}`);
}

const empty=P.mergeCatalog(P.clean(),catalog);
assert.equal(empty.summary.added,139);
assert.equal(empty.state.contents.length,139);
const imported=empty.state.contents.find(x=>x.id==='mat-razao-proporcao');
assert.equal(imported.origin,'catalog');
assert.equal(imported.catalogSource.catalogId,'mat-razao-proporcao');
assert.equal(imported.area,'Matemática e suas Tecnologias');
assert.equal(imported.priorityLevel,'alta');
assert.deepEqual(imported.prerequisiteIds,['mat-fracoes']);
assert.ok(imported.catalogMetadata.skillExamples.length>0);
assert.equal(imported.status,'not-started');

const repeat=P.mergeCatalog(empty.state,catalog);
assert.equal(repeat.summary.added,0,'repeating the same import is idempotent');
assert.equal(repeat.state.contents.length,139);

const source=catalog.contents.find(x=>x.id==='mat-conjuntos-numericos');
const manual=P.clean({contents:[{
  id:'personal-number-basics',subject:source.subject,title:source.title,description:'Minha anotação pessoal',
  status:'practicing',difficulty:'hard',evidence:[{id:'personal-evidence',type:'exercises',status:'practicing',note:'Lista parcialmente corrigida',date:'2026-12-27'}]
}]});
const withManual=P.mergeCatalog(manual,catalog);
assert.equal(withManual.summary.manualMatches,1);
assert.equal(withManual.summary.added,138);
const manualRecord=withManual.state.contents.find(x=>x.id==='personal-number-basics');
assert.equal(manualRecord.origin,'manual');
assert.equal(manualRecord.catalogLink.catalogId,source.id);
assert.equal(manualRecord.status,'practicing');
assert.equal(manualRecord.description,'Minha anotação pessoal');
assert.equal(manualRecord.evidence.length,1);
assert.equal(withManual.state.contents.filter(x=>x.subject===source.subject&&x.title===source.title).length,1);

const edited=P.updateMetadata(empty.state,source.id,{subject:source.subject,title:source.title,description:'Minha descrição preservada',priority:false,prerequisiteIds:[]});
const updatedCatalog=JSON.parse(JSON.stringify(catalog));
updatedCatalog.catalogVersion='2027.3';
updatedCatalog.contents.find(x=>x.id===source.id).title='Conjuntos numéricos — revisão da matriz';
updatedCatalog.contents.find(x=>x.id===source.id).description='Descrição revisada no catálogo.';
const future=P.mergeCatalog(edited,updatedCatalog);
const futureRecord=future.state.contents.find(x=>x.id===source.id);
assert.equal(futureRecord.title,'Conjuntos numéricos — revisão da matriz','unchanged catalog fields update on a future import');
assert.equal(futureRecord.description,'Minha descrição preservada','locally edited fields are not overwritten');
assert.ok(futureRecord.catalogSource.pendingChanges.some(x=>x.field==='description'));
assert.equal(P.adoptCatalogChange(future.state,source.id,'description').contents.find(x=>x.id===source.id).description,'Descrição revisada no catálogo.');

const appBackup={xp:120,briniPoints:-12,sessions:[{id:'legacy-session',contentId:source.id,minutes:25}],planning:empty.state};
const reopened=P.clean(JSON.parse(JSON.stringify(appBackup)).planning);
assert.equal(reopened.contents.length,139,'backup round trip preserves imported planning');
assert.equal(reopened.contents.find(x=>x.id===source.id).origin,'catalog');
assert.equal(appBackup.xp,120);
assert.equal(appBackup.briniPoints,-12);
assert.equal(appBackup.sessions[0].minutes,25);

assert.match(html,/planningFilterArea/);
assert.match(html,/planningFilterSubject/);
assert.match(html,/planningFilterSearch/);
assert.match(html,/planningFilterStatus/);
assert.match(html,/planningFilterBlocked/);
assert.match(html,/catalog_pre_import/);
assert.match(html,/enemHoldCatalogImportLocal/);
assert.match(sw,/enem-eras-pwa-v38/);
assert.match(sw,/catalogo-conteudos-enem-2027-revisado\.json/);
console.log('OK: simulação, origem, atualização idempotente, proteção de dados, backup e filtros do catálogo');
