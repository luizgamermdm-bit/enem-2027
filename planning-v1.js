(function(root) {
  'use strict';
  const STATUSES = ['not-started', 'in-progress', 'practicing', 'consolidated', 'review-pending'];
  const EVIDENCE = ['explanation', 'notes', 'exercises', 'correction', 'review', 'essay'];
  const STATUS_LABELS = {
    'not-started': 'Não iniciado',
    'in-progress': 'Em andamento',
    practicing: 'Praticando',
    consolidated: 'Consolidado',
    'review-pending': 'Revisão pendente'
  };
  const EVIDENCE_LABELS = {
    explanation: 'Explicação', notes: 'Anotações', exercises: 'Exercícios',
    correction: 'Correção', review: 'Revisão', essay: 'Redação'
  };
  const CATALOG_FIELDS = ['subject','title','description','prerequisiteIds','nextStep','priority','area','priorityLevel','priorityRationale','sourceClassification','catalogMetadata'];
  const REVISION_FIELDS = ['subject','title','description','prerequisiteIds','priority','status','nextStep','difficulty','archived'];
  const text = (value, max) => String(value || '').trim().slice(0, max);
  const id = () => globalThis.crypto?.randomUUID?.() || `plan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const snapshot = value => Object.fromEntries(REVISION_FIELDS.map(key => [key,Array.isArray(value[key])?[...value[key]]:value[key]]));
  const same = (a,b) => JSON.stringify(snapshot(a)) === JSON.stringify(snapshot(b));
  function cleanConflict(value) {
    if(!value || typeof value!=='object' || !text(value.id,200)) return null;
    const choices=(Array.isArray(value.choices)?value.choices:[]).filter(c=>c&&typeof c==='object').map(c=>({
      revisionId:text(c.revisionId,100),updatedAt:text(c.updatedAt,40),fields:{
        subject:text(c.fields?.subject,80),title:text(c.fields?.title,120),description:text(c.fields?.description,500),
        prerequisiteIds:Array.isArray(c.fields?.prerequisiteIds)?[...new Set(c.fields.prerequisiteIds.map(x=>text(x,100)).filter(Boolean))]:[],
        priority:c.fields?.priority===true,status:STATUSES.includes(c.fields?.status)?c.fields.status:'not-started',
        nextStep:text(c.fields?.nextStep,240),difficulty:['easy','normal','hard'].includes(c.fields?.difficulty)?c.fields.difficulty:'normal',archived:Boolean(c.fields?.archived)
      }
    }));
    const resolution=value.resolution&&typeof value.resolution==='object'?value.resolution:null;
    return {id:text(value.id,200),choices,resolution:resolution?{
      choiceRevisionId:text(resolution.choiceRevisionId,100),revisionId:text(resolution.revisionId,100),updatedAt:text(resolution.updatedAt,40),
      fields:resolution.fields&&typeof resolution.fields==='object'?cleanConflict({id:'tmp',choices:[{revisionId:'tmp',fields:resolution.fields}]}).choices[0]?.fields:null
    }:null};
  }
  function cleanEvidence(value) {
    if (!Array.isArray(value)) return [];
    return value.filter(e => e && typeof e === 'object' && EVIDENCE.includes(e.type)).map((e, index) => ({
      id: text(e.id, 100) || `evidence-${index}-${e.type}-${text(e.date,10)}`, type: e.type, note: text(e.note, 500),
      difficulty: ['easy', 'normal', 'hard'].includes(e.difficulty) ? e.difficulty : 'normal',
      status: STATUSES.includes(e.status) ? e.status : '',
      date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') ? e.date : '',
      createdAt: text(e.createdAt, 40) || new Date().toISOString()
    }));
  }
  const jsonCopy = value => { try { return JSON.parse(JSON.stringify(value)); } catch { return null; } };
  function cleanCatalogSource(value) {
    if(!value || typeof value!=='object' || !text(value.catalogId,100)) return null;
    const snapshot={};
    if(value.snapshot && typeof value.snapshot==='object') for(const key of CATALOG_FIELDS) {
      if(key==='prerequisiteIds') snapshot[key]=Array.isArray(value.snapshot[key])?[...new Set(value.snapshot[key].map(x=>text(x,100)).filter(Boolean))]:[];
      else if(key==='priority') snapshot[key]=value.snapshot[key]===true;
      else if(key==='catalogMetadata') snapshot[key]=jsonCopy(value.snapshot[key]);
      else snapshot[key]=text(value.snapshot[key],key==='description'?500:key==='nextStep'?240: key==='priorityRationale'?500:120);
    }
    const pendingChanges=(Array.isArray(value.pendingChanges)?value.pendingChanges:[]).filter(x=>x&&CATALOG_FIELDS.includes(x.field)).slice(-100).map(x=>({
      field:x.field,fromVersion:text(x.fromVersion,40),toVersion:text(x.toVersion,40),localValue:jsonCopy(x.localValue),catalogValue:jsonCopy(x.catalogValue)
    }));
    return {catalogId:text(value.catalogId,100),version:text(value.version,40),snapshot,pendingChanges};
  }
  function cleanCatalogLink(value) {
    return value&&typeof value==='object'&&text(value.catalogId,100)?{catalogId:text(value.catalogId,100),version:text(value.version,40)}:null;
  }
  function cleanContent(value) {
    if (!value || typeof value !== 'object') return null;
    const title = text(value.title, 120), subject = text(value.subject, 80);
    if (!title || !subject) return null;
    return {
      id: text(value.id, 100) || `legacy-${encodeURIComponent(`${subject}-${title}`).slice(0, 80)}`, subject, title,
      description: text(value.description, 500),
      area: text(value.area,80), priorityLevel: ['alta','media'].includes(value.priorityLevel)?value.priorityLevel:'',
      priorityRationale: text(value.priorityRationale,500), sourceClassification:text(value.sourceClassification,80),
      origin:value.origin==='catalog'?'catalog':'manual',catalogSource:cleanCatalogSource(value.catalogSource),catalogLink:cleanCatalogLink(value.catalogLink),
      catalogMetadata:value.catalogMetadata&&typeof value.catalogMetadata==='object'?jsonCopy(value.catalogMetadata):{
        references:Array.isArray(value.references)?value.references.slice(0,20):[],skillExamples:Array.isArray(value.skillExamples)?value.skillExamples.slice(0,12):[]
      },
      prerequisiteIds: [...new Set((Array.isArray(value.prerequisiteIds) ? value.prerequisiteIds : []).map(x => text(x, 100)).filter(Boolean))],
      status: STATUSES.includes(value.status) ? value.status : 'not-started',
      nextStep: text(value.nextStep, 240) || 'Escolha uma atividade para começar.',
      priority: value.priority === true,
      difficulty: ['easy', 'normal', 'hard'].includes(value.difficulty) ? value.difficulty : 'normal',
      archived: Boolean(value.archived),
      evidence: cleanEvidence(value.evidence),
      revisionId: text(value.revisionId,100), parentRevisionId: text(value.parentRevisionId,100),
      conflicts: (Array.isArray(value.conflicts)?value.conflicts:[]).map(cleanConflict).filter(Boolean),
      revisionTrail: [...new Set((Array.isArray(value.revisionTrail)?value.revisionTrail:[]).map(x=>text(x,100)).filter(Boolean))].slice(-1000),
      createdAt: text(value.createdAt, 40) || '1970-01-01T00:00:00.000Z',
      updatedAt: text(value.updatedAt, 40) || text(value.createdAt, 40) || '1970-01-01T00:00:00.000Z'
    };
  }
  function clean(value) {
    const source = Array.isArray(value) ? value : Array.isArray(value?.contents) ? value.contents : [];
    const contents = source.map((item,index) => cleanContent(item && !item.id ? {
      ...item,
      id: `legacy-${index}-${encodeURIComponent(`${text(item.subject,80)}-${text(item.title,120)}`).slice(0, 60)}`
    } : item)).filter(Boolean);
    const ids = new Set(contents.map(c => c.id));
    for (const content of contents) content.prerequisiteIds = content.prerequisiteIds.filter(pid => pid !== content.id && ids.has(pid));
    return { version: 1, contents };
  }
  function normalizedTitle(value) { return text(value,120).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g,' ').trim(); }
  function catalogFields(item,idMap) {
    return {subject:text(item.subject,80),title:text(item.title,120),description:text(item.description,500),
      prerequisiteIds:(item.prerequisiteIds||[]).map(id=>idMap.get(id)).filter(Boolean),nextStep:text(item.nextStep,240),priority:item.priority===true,
      area:text(item.area,80),priorityLevel:['alta','media'].includes(item.priorityLevel)?item.priorityLevel:'',
      priorityRationale:text(item.priorityRationale,500),sourceClassification:text(item.sourceClassification,80),
      catalogMetadata:item.catalogMetadata&&typeof item.catalogMetadata==='object'?jsonCopy(item.catalogMetadata):{references:Array.isArray(item.references)?item.references.slice(0,20):[],skillExamples:Array.isArray(item.skillExamples)?item.skillExamples.slice(0,12):[]}};
  }
  function sameValue(a,b) { return JSON.stringify(a)===JSON.stringify(b); }
  function planCatalogMerge(state,catalog) {
    const current=clean(state), source=clean(catalog), matches=new Map(), claimed=new Set(), duplicateCandidates=[];
    const items=source.contents;
    for(const incoming of items) {
      let found=current.contents.find(x=>!claimed.has(x.id)&&x.catalogSource?.catalogId===incoming.id);
      if(!found) found=current.contents.find(x=>!claimed.has(x.id)&&x.catalogLink?.catalogId===incoming.id);
      if(!found) found=current.contents.find(x=>!claimed.has(x.id)&&x.id===incoming.id&&x.origin==='catalog');
      if(!found) {
        const sameTitle=current.contents.filter(x=>x.subject===incoming.subject&&normalizedTitle(x.title)===normalizedTitle(incoming.title));
        const manual=sameTitle.filter(x=>x.origin!=='catalog'&&!x.catalogSource&&!x.catalogLink&&!claimed.has(x.id));
        if(manual.length===1) found=manual[0];
        else if(manual.length>1) {duplicateCandidates.push({catalogId:incoming.id,existingIds:manual.map(x=>x.id)});found=manual[0];}
      }
      if(found){matches.set(incoming.id,found.id);claimed.add(found.id);}
    }
    for(const incoming of items) if(!matches.has(incoming.id)) {
      let candidate=incoming.id, n=0;
      while(current.contents.some(x=>x.id===candidate)||[...matches.values()].includes(candidate)){n++;candidate=`catalog-${incoming.id}${n>1?`-${n}`:''}`;}
      matches.set(incoming.id,candidate);
    }
    const preview={added:0,existing:0,manualMatches:0,alreadyLinked:0,alreadyImported:0,updated:0,conflicts:0,duplicateCandidates,states:{'not-started':0},idMap:Object.fromEntries(matches)};
    for(const incoming of items) {
      const existing=current.contents.find(x=>x.id===matches.get(incoming.id));
      if(!existing){preview.added++;preview.states['not-started']++;continue;}
      preview.existing++;
      if(existing.origin==='catalog'&&existing.catalogSource?.catalogId===incoming.id) preview.alreadyImported++;
      else if(!existing.catalogSource&&existing.catalogLink?.catalogId===incoming.id) preview.alreadyLinked++;
      else if(!existing.catalogSource) preview.manualMatches++;
      else if(existing.catalogSource.version!==catalog.catalogVersion) preview.updated++;
      if(existing.catalogSource) preview.conflicts+=existing.catalogSource.pendingChanges.length;
      if(existing.status==='not-started')preview.states['not-started']++;
      else preview.states[existing.status]=(preview.states[existing.status]||0)+1;
    }
    return {current,source,matches,preview};
  }
  function previewCatalog(state,catalog) { return planCatalogMerge(state,catalog).preview; }
  function mergeCatalog(state,catalog) {
    if(!catalog||!Array.isArray(catalog.contents)) throw new Error('Catálogo inválido: lista de conteúdos ausente.');
    const plan=planCatalogMerge(state,catalog), next=plan.current, version=text(catalog.catalogVersion,40)||'sem-versão';
    for(const incoming of plan.source.contents) {
      const id=plan.matches.get(incoming.id), fields=catalogFields(incoming,plan.matches), existing=next.contents.find(x=>x.id===id);
      const snapshot=jsonCopy(fields);
      if(!existing) {
        const item=cleanContent({...fields,id,status:'not-started',evidence:[],difficulty:'normal',archived:false,origin:'catalog',
          catalogSource:{catalogId:incoming.id,version,snapshot,pendingChanges:[]},createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
        item.parentRevisionId='';item.revisionId=globalThis.crypto?.randomUUID?.()||`catalog-rev-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
        next.contents.push(item);continue;
      }
      if(!existing.catalogSource) {
        existing.catalogLink={catalogId:incoming.id,version};
        continue;
      }
      const sourceInfo=existing.catalogSource, oldSnapshot=sourceInfo.snapshot||{}, oldVersion=sourceInfo.version;
      if(oldVersion===version) continue;
      for(const key of CATALOG_FIELDS) {
        const oldValue=oldSnapshot[key], newValue=fields[key], localValue=existing[key];
        if(sameValue(localValue,oldValue)||oldValue===undefined) { existing[key]=jsonCopy(newValue);sourceInfo.snapshot[key]=jsonCopy(newValue); }
        else if(!sameValue(oldValue,newValue)&&!sameValue(localValue,newValue)) {
          const duplicate=sourceInfo.pendingChanges.some(x=>x.field===key&&x.toVersion===version);
          if(!duplicate) sourceInfo.pendingChanges.push({field:key,fromVersion:oldVersion,toVersion:version,localValue:jsonCopy(localValue),catalogValue:jsonCopy(newValue)});
        }
      }
      sourceInfo.version=version;
      if(sourceInfo.pendingChanges.length) plan.preview.conflicts+=sourceInfo.pendingChanges.length;
    }
    next.version=1;plan.preview.resultCount=next.contents.length;
    return {state:clean(next),summary:plan.preview};
  }
  function adoptCatalogChange(state,contentId,field) {
    if(!CATALOG_FIELDS.includes(field)) throw new Error('Campo de catálogo inválido.');
    const next=clean(state),item=next.contents.find(x=>x.id===contentId),pending=item?.catalogSource?.pendingChanges||[];
    const change=[...pending].reverse().find(x=>x.field===field);
    if(!item||!change) throw new Error('Atualização do catálogo não encontrada.');
    if(field==='prerequisiteIds') {
      const known=new Set(next.contents.map(x=>x.id)),proposed=Array.isArray(change.catalogValue)?change.catalogValue.filter(x=>known.has(x)&&x!==contentId):[];
      const dep=new Map(next.contents.map(x=>[x.id,x.prerequisiteIds]));
      const reaches=(from,target,seen=new Set())=>from===target?true:seen.has(from)?false:(seen.add(from),(dep.get(from)||[]).some(parent=>reaches(parent,target,seen)));
      if(proposed.some(pid=>reaches(pid,contentId))) throw new Error('A atualização criaria um ciclo de pré-requisitos.');
      item[field]=proposed;
    } else if(field==='priority') item[field]=change.catalogValue===true;
    else if(field==='catalogMetadata') item[field]=jsonCopy(change.catalogValue);
    else item[field]=text(change.catalogValue,field==='description'?500:field==='nextStep'?240:field==='priorityRationale'?500:field==='area'?80:120);
    item.catalogSource.snapshot[field]=jsonCopy(item[field]);
    item.catalogSource.pendingChanges=item.catalogSource.pendingChanges.filter(x=>x.field!==field);
    item.revisionTrail=[...new Set([...(item.revisionTrail||[]),item.revisionId].filter(Boolean))].slice(-1000);
    item.parentRevisionId=item.revisionId||'';item.revisionId=id();item.updatedAt=new Date().toISOString();
    return next;
  }
  function upsert(state, content) {
    const next = clean(state), item = cleanContent(content);
    if (!item) throw new Error('Matéria e nome do conteúdo são obrigatórios.');
    const at = next.contents.findIndex(x => x.id === item.id);
    if (at < 0) { if(!item.revisionId){item.parentRevisionId='';item.revisionId=id();} next.contents.unshift(item); }
    else next.contents[at] = item;
    return next;
  }
  function updateMetadata(state, contentId, patch) {
    const next=clean(state), item=next.contents.find(c=>c.id===contentId);
    if(!item) throw new Error('Conteúdo não encontrado.');
    const subject=text(patch.subject,80), title=text(patch.title,120);
    if(!subject||!title) throw new Error('Matéria e nome do conteúdo são obrigatórios.');
    const known=new Set(next.contents.map(c=>c.id));
    const prerequisites=[...new Set((Array.isArray(patch.prerequisiteIds)?patch.prerequisiteIds:[]).map(x=>text(x,100)).filter(x=>known.has(x)&&x!==contentId))];
    const dependencyMap=new Map(next.contents.map(c=>[c.id,c.prerequisiteIds]));
    const reaches=(from,target,seen=new Set())=>{
      if(from===target)return true;
      if(seen.has(from))return false;
      seen.add(from);
      return (dependencyMap.get(from)||[]).some(parent=>reaches(parent,target,seen));
    };
    if(prerequisites.some(pid=>reaches(pid,contentId))) throw new Error('Esse pré-requisito criaria um ciclo. Remova a dependência circular.');
    Object.assign(item,{subject,title,description:text(patch.description,500),priority:patch.priority===true,prerequisiteIds:prerequisites});
    if(typeof patch.archived==='boolean') item.archived=patch.archived;
    item.revisionTrail=[...new Set([...(item.revisionTrail||[]),item.revisionId].filter(Boolean))].slice(-1000);
    item.parentRevisionId=item.revisionId||'';item.revisionId=id();item.updatedAt=new Date().toISOString();
    return next;
  }
  function setArchived(state,contentId,archived) {
    const current=clean(state).contents.find(c=>c.id===contentId);
    if(!current) throw new Error('Conteúdo não encontrado.');
    return updateMetadata(state,contentId,{subject:current.subject,title:current.title,description:current.description,
      priority:current.priority,prerequisiteIds:current.prerequisiteIds,archived:Boolean(archived)});
  }
  function addEvidence(content, evidence) {
    const item = cleanContent(content);
    if (!item || !EVIDENCE.includes(evidence?.type) || !STATUSES.includes(evidence?.status)) throw new Error('Informe uma evidência e o estado observado.');
    item.evidence.push({ id: id(), type: evidence.type, note: text(evidence.note, 500),
      difficulty: ['easy', 'normal', 'hard'].includes(evidence.difficulty) ? evidence.difficulty : 'normal',
      status: evidence.status, date: /^\d{4}-\d{2}-\d{2}$/.test(evidence.date || '') ? evidence.date : '',
      createdAt: new Date().toISOString() });
    item.status = evidence.status;
    item.difficulty = ['easy', 'normal', 'hard'].includes(evidence.difficulty) ? evidence.difficulty : 'normal';
    item.nextStep = text(evidence.nextStep, 240) || defaultNextStep(item.status);
    item.revisionTrail=[...new Set([...(item.revisionTrail||[]),item.revisionId].filter(Boolean))].slice(-1000);
    item.parentRevisionId=item.revisionId||'';item.revisionId=id();
    item.updatedAt = new Date().toISOString();
    return item;
  }
  function defaultNextStep(status) {
    return ({
      'not-started': 'Escolha uma aula ou explicação curta para começar.',
      'in-progress': 'Explique a ideia principal com suas palavras.',
      practicing: 'Resolva alguns exercícios e corrija os erros.',
      consolidated: 'Agende uma revisão quando quiser retomar.',
      'review-pending': 'Faça uma revisão breve e teste o que lembra.'
    })[status] || 'Escolha uma atividade para continuar.';
  }
  function linkedSessions(content, sessions) {
    return (sessions || []).filter(s => s?.contentId === content.id).sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')));
  }
  function recommendations(state, sessions = [], today = new Date().toISOString().slice(0,10)) {
    const allContents = clean(state).contents;
    const contents = allContents.filter(c => !c.archived);
    const byId = new Map(allContents.map(c => [c.id, c]));
    const rows = contents.map(content => {
      const missing = content.prerequisiteIds.map(pid => byId.get(pid)).filter(p => !p || p.status !== 'consolidated');
      const linked = linkedSessions(content, sessions), last = [...linked.map(s=>s.date),...content.evidence.map(e=>e.date)].filter(Boolean).sort().at(-1) || '';
      const daysOld = last ? Math.floor((Date.parse(today+'T00:00:00Z') - Date.parse(last+'T00:00:00Z')) / 86400000) : Infinity;
      const ready = missing.length === 0;
      let category = 'free';
      if (!ready) category = 'blocked';
      else if (content.status === 'review-pending' || content.priority) category = 'priority';
      else if (content.status === 'in-progress' || content.status === 'practicing') category = 'continuity';
      const reason = content.status === 'review-pending' ? 'Você marcou este conteúdo para revisão.'
        : content.difficulty === 'hard' ? 'Você registrou dificuldade; retomar em partes pode ajudar.'
        : daysOld >= 7 && Number.isFinite(daysOld) ? `Sem atividade vinculada há ${daysOld} dias.`
        : content.status === 'in-progress' || content.status === 'practicing' ? 'Retomar pode dar continuidade ao que já começou.'
        : content.priority ? 'Prioridade escolhida por você.' : 'Disponível para quando combinar com sua disposição.';
      return { content, category, missing, linked, last, daysOld, reason };
    });
    const order = (a,b) => Number(b.content.status === 'review-pending') - Number(a.content.status === 'review-pending') ||
      Number(b.content.difficulty === 'hard') - Number(a.content.difficulty === 'hard') || b.daysOld - a.daysOld || a.content.title.localeCompare(b.content.title, 'pt-BR');
    return {
      priority: rows.filter(x => x.category === 'priority').sort(order),
      continuity: rows.filter(x => x.category === 'continuity').sort(order),
      free: rows.filter(x => x.category === 'free').sort(order),
      blocked: rows.filter(x => x.category === 'blocked').sort(order)
    };
  }
  function merge(local, cloud) {
    const left = new Map(clean(local).contents.map(c => [c.id,c]));
    const right = new Map(clean(cloud).contents.map(c => [c.id,c]));
    const ids = new Set([...left.keys(), ...right.keys()]);
    const contents = [];
    for (const key of ids) {
      const a = left.get(key), b = right.get(key);
      if (!a) { contents.push(b); continue; }
      if (!b) { contents.push(a); continue; }
      let chosen = String(b.updatedAt) > String(a.updatedAt) ? b : a;
      const related=Boolean(a.revisionId&&b.revisionId&&(a.revisionTrail.includes(b.revisionId)||b.revisionTrail.includes(a.revisionId)));
      const concurrent=Boolean(a.revisionId&&b.revisionId&&a.revisionId!==b.revisionId&&!related&&!same(a,b));
      const conflicts=new Map();
      const resolutionCandidates=new Map();
      for(const entry of [...a.conflicts,...b.conflicts]) {
        const old=conflicts.get(entry.id);
        if(entry.resolution) {
          const list=resolutionCandidates.get(entry.id)||[];
          if(!list.some(x=>x.choiceRevisionId===entry.resolution.choiceRevisionId)) list.push(entry.resolution);
          resolutionCandidates.set(entry.id,list);
        }
        if(!old || (!old.resolution&&entry.resolution) || (old.resolution&&entry.resolution&&String(entry.resolution.updatedAt)>String(old.resolution.updatedAt))) conflicts.set(entry.id,entry);
      }
      for(const [sourceId,candidates] of resolutionCandidates) if(candidates.length>1) {
        const choices=candidates.map(r=>({revisionId:r.revisionId,updatedAt:r.updatedAt,fields:r.fields})).sort((x,y)=>String(x.revisionId).localeCompare(String(y.revisionId)));
        const resolutionConflictId=`resolution-${sourceId}-${choices.map(c=>c.revisionId).join('-')}`;
        if(!conflicts.has(resolutionConflictId)) conflicts.set(resolutionConflictId,{id:resolutionConflictId,choices,resolution:null});
      }
      if(concurrent) {
        const revisions=[a,b].sort((x,y)=>String(x.revisionId).localeCompare(String(y.revisionId)));
        const conflictId=`conflict-${revisions.map(x=>x.revisionId).join('-')}`;
        if(!conflicts.has(conflictId)) conflicts.set(conflictId,{id:conflictId,choices:revisions.map(x=>({revisionId:x.revisionId,updatedAt:x.updatedAt,fields:snapshot(x)})),resolution:null});
      }
      const resolved=[...conflicts.values()].filter(c=>c.resolution).sort((x,y)=>String(y.resolution.updatedAt).localeCompare(String(x.resolution.updatedAt)))[0];
      if(resolved?.resolution?.fields) chosen={...chosen,...resolved.resolution.fields,revisionId:resolved.resolution.revisionId||chosen.revisionId,updatedAt:resolved.resolution.updatedAt||chosen.updatedAt};
      const evidence = new Map();
      for (const item of [...a.evidence, ...b.evidence]) {
        const old = evidence.get(item.id);
        if (!old || String(item.createdAt) > String(old.createdAt)) evidence.set(item.id,item);
      }
      contents.push({...chosen, revisionTrail:[...new Set([...(a.revisionTrail||[]),a.revisionId,...(b.revisionTrail||[]),b.revisionId].filter(Boolean))].slice(-1000), conflicts:[...conflicts.values()], evidence:[...evidence.values()].sort((x,y)=>String(x.createdAt).localeCompare(String(y.createdAt)))});
    }
    return clean({version:1,contents});
  }
  function resolveConflict(state, contentId, conflictId, revisionId) {
    const next=clean(state), content=next.contents.find(c=>c.id===contentId), conflict=content?.conflicts.find(c=>c.id===conflictId);
    const choice=conflict?.choices.find(c=>c.revisionId===revisionId);
    if(!content||!conflict||!choice) throw new Error('Conflito ou versão não encontrado.');
    Object.assign(content,choice.fields);
    const resolution={choiceRevisionId:revisionId,revisionId:id(),updatedAt:new Date().toISOString(),fields:snapshot(content)};
    content.revisionTrail=[...new Set([...(content.revisionTrail||[]),content.revisionId,choice.revisionId].filter(Boolean))].slice(-1000);
    content.parentRevisionId=content.revisionId||'';content.revisionId=resolution.revisionId;content.updatedAt=resolution.updatedAt;
    conflict.resolution=resolution;
    return next;
  }
  const api = { STATUSES, EVIDENCE, STATUS_LABELS, EVIDENCE_LABELS, clean, cleanContent, upsert, updateMetadata, setArchived, addEvidence, resolveConflict, defaultNextStep, linkedSessions, recommendations, previewCatalog, mergeCatalog, adoptCatalogChange, merge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlanningV1 = api;
})(globalThis);
