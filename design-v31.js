(function(root) {
  'use strict';
  const areas = {
    Matemática:{icon:'∑',color:'#70aaff'}, Natureza:{icon:'⚗',color:'#60d5a4'},
    Linguagens:{icon:'✎',color:'#e8a1df'}, Humanas:{icon:'◉',color:'#f2bd70'},
    Redação:{icon:'▤',color:'#f28e99'}, Outra:{icon:'◇',color:'#a8b7d0'}
  };
  function subjectArea(subject) {
    if(['Física','Química','Biologia'].includes(subject)) return 'Natureza';
    if(['História','Geografia','Filosofia','Sociologia'].includes(subject)) return 'Humanas';
    if(subject==='Inglês/Espanhol') return 'Linguagens';
    return Object.hasOwn(areas,subject) ? subject : 'Outra';
  }
  function monthlySeries(sessions, today, legacyKey, legacyMinutes, limit=12) {
    const [year, month] = today.slice(0,7).split('-').map(Number);
    const totals = new Map();
    for (const s of sessions || []) {
      if (!s || s.type === 'Não feito' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date || '') ||
          s.date > today || !(Number(s.minutes)>0)) continue;
      const key=s.date.slice(0,7);
      totals.set(key,(totals.get(key)||0)+Number(s.minutes));
    }
    if (legacyKey <= today.slice(0,7)) totals.set(legacyKey,(totals.get(legacyKey)||0)+legacyMinutes);
    const first = [...totals.keys()].sort()[0] || today.slice(0,7);
    const result=[];
    for(let offset=0;offset<limit;offset++) {
      const key=new Date(Date.UTC(year,month-1-offset,1)).toISOString().slice(0,7);
      if(key<first) break;
      result.push({key,minutes:totals.get(key)||0});
    }
    return result.reverse();
  }
  const api={areas,subjectArea,monthlySeries};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.DesignV31=api;
})(globalThis);
