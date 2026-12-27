(function(root) {
  'use strict';
  const weights = {
    'Aula / conteúdo novo':15, 'Exercícios':20, 'Revisão':15, 'Redação':40,
    'Simulado':60, 'Correção de erros':10, 'Leitura / resumo':10, 'Anotações':10
  };
  const subjects = ['Matemática','Redação','Linguagens','Física','Química','Biologia',
    'História','Geografia','Filosofia','Sociologia','Inglês/Espanhol','Interdisciplinar','Outra'];
  const weekly = [{min:180,xp:20},{min:360,xp:40},{min:600,xp:100}];
  const total = [{min:600,xp:100},{min:1500,xp:150},{min:3000,xp:250},{min:6000,xp:400}];
  function shift(day,n) {
    const d = new Date(day+'T00:00:00Z');
    d.setUTCDate(d.getUTCDate()+n);
    return d.toISOString().slice(0,10);
  }
  function week(day) {
    const offset=(new Date(day+'T00:00:00Z').getUTCDay()+6)%7;
    return shift(day,-offset);
  }
  function valid(s) {
    return s && s.type !== 'Não feito' && /^\d{4}-\d{2}-\d{2}$/.test(s.date||'') && Number(s.minutes)>0;
  }
  function sum(list) { return list.filter(valid).reduce((n,s)=>n+Number(s.minutes),0); }
  function activities(s) {
    return [...new Set((Array.isArray(s.types)&&s.types.length?s.types:[s.type||'Aula / conteúdo novo']).filter(t=>t in weights))];
  }
  function xp(minutes,types) {
    const values=[...new Set(types)].filter(t=>t in weights).map(t=>weights[t]);
    return values.length ? Math.round(Math.max(0,Number(minutes)||0)/60*values.reduce((a,b)=>a+b,0)/values.length) : 0;
  }
  function split(minutes,n) {
    if(n<1) return [];
    const m=Math.max(0,Math.floor(Number(minutes)||0)), base=Math.floor(m/n), rest=m%n;
    return Array.from({length:n},(_,i)=>base+(i<rest?1:0));
  }
  function allocations(s) {
    const names=Array.isArray(s.subjects)&&s.subjects.length?s.subjects:[s.subject||'Interdisciplinar'];
    const mins=split(s.minutes,names.length);
    const custom=s.subjectMinutes||{};
    const values=names.map((name,i)=>Number.isInteger(custom[name])&&custom[name]>=0?custom[name]:mins[i]);
    if(values.reduce((a,b)=>a+b,0)!==Number(s.minutes)) return Object.fromEntries(names.map((n,i)=>[n,mins[i]]));
    return Object.fromEntries(names.map((n,i)=>[n,values[i]]));
  }
  function metrics(sessions,today,legacyMinutes,startWeek) {
    const list=(sessions||[]).filter(s=>valid(s)&&s.date<=today);
    const weeks={};
    for(const s of list) {
      const w=week(s.date);
      if(w>=startWeek) weeks[w]=(weeks[w]||0)+Number(s.minutes);
    }
    return {weeks,total:Math.max(0,Number(legacyMinutes)||0)+sum(list)};
  }
  function initLedger(state,today,legacyMinutes) {
    if(state.milestones && state.milestones.startWeek) return false;
    const m=metrics(state.sessions,today,legacyMinutes,week(today));
    state.milestones={startWeek:week(today),createdAt:new Date().toISOString(),
      grandfather:total.filter(t=>m.total>=t.min).map(t=>String(t.min)),awards:{}};
    return true;
  }
  function desired(state,today,legacyMinutes) {
    const l=state.milestones, m=metrics(state.sessions,today,legacyMinutes,l.startWeek), awards={};
    for(const [w,minutes] of Object.entries(m.weeks))
      for(const t of weekly) if(minutes>=t.min) awards['w:'+w+':'+t.min]=t.xp;
    for(const t of total) if(m.total>=t.min && !l.grandfather.includes(String(t.min))) awards['t:'+t.min]=t.xp;
    return awards;
  }
  function awardSum(awards) {return Object.values(awards||{}).reduce((n,v)=>n+(Number(v)||0),0);}
  function reconcile(state,today,legacyMinutes) {
    const initialized=initLedger(state,today,legacyMinutes), old=state.milestones.awards||{};
    const next={...old,...desired(state,today,legacyMinutes)}, delta=awardSum(next)-awardSum(old);
    const changed=initialized || JSON.stringify(Object.entries(old).sort())!==JSON.stringify(Object.entries(next).sort());
    if(changed) {
      state.xp=Math.max(0,(Number(state.xp)||0)+Math.max(0,delta));
      state.milestones.awards=next;
    }
    return changed;
  }
  function mergeLedger(local,cloud) {
    if(!local) return cloud ? {...cloud,awards:{...(cloud.awards||{})}} : null;
    if(!cloud) return local;
    const first=String(local.createdAt||'')<=String(cloud.createdAt||'')?local:cloud;
    // Keep local credited awards as the accounting reference; reconcile after merging sessions.
    return {...first,awards:{...(cloud.awards||{}),...(local.awards||{})}};
  }
  const api={weights,subjects,weekly,total,shift,week,valid,sum,activities,xp,split,allocations,metrics,
    initLedger,desired,awardSum,reconcile,mergeLedger};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.StudyV28=api;
})(globalThis);
