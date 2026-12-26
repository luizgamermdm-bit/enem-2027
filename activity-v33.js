(function(root) {
  'use strict';
  const V=typeof module!=='undefined' && module.exports ? require('./study-v28.js') : root.StudyV28;
  function split(minutes, types) {
    const names=[...new Set(types)];
    return Object.fromEntries(names.map((name,i)=>[name,V.split(minutes,names.length)[i]]));
  }
  function valid(minutes, types, allocation) {
    const names=[...new Set(types)];
    return names.length>0 && Number.isInteger(minutes) && minutes>=0 && !!allocation &&
      names.every(t=>(t in V.weights || t==='Não feito') && Number.isInteger(allocation[t]) && allocation[t]>=(minutes>0?1:0)) &&
      names.reduce((n,t)=>n+allocation[t],0)===minutes;
  }
  function xp(minutes, types, allocation) {
    if(!valid(minutes,types,allocation)) return null;
    return Math.round([...new Set(types)].reduce((n,t)=>n+allocation[t]*(V.weights[t]||0),0)/60);
  }
  function fromSession(s, types) {
    return valid(Number(s.minutes)||0,types,s.activityMinutes) ?
      Object.fromEntries(types.map(t=>[t,s.activityMinutes[t]])) : split(Number(s.minutes)||0,types);
  }
  function resize(allocation, types, minutes) {
    const names=[...new Set(types)], next=Object.fromEntries(names.map(t=>[t,Number(allocation[t])||0]));
    if(!names.length)return next;
    let difference=Math.max(0,Math.floor(Number(minutes)||0))-Object.values(next).reduce((a,b)=>a+b,0);
    if(difference>0) next[names[names.length-1]]+=difference;
    else for(const t of [...names].reverse()) {
      const take=Math.min(next[t],-difference);next[t]-=take;difference+=take;
      if(!difference)break;
    }
    return next;
  }
  const api={split,valid,xp,fromSession,resize};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.ActivityV33=api;
})(globalThis);
