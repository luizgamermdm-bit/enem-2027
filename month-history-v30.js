(function(root) {
  'use strict';
  function shift(day, count) {
    const d = new Date(day + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + count);
    return d.toISOString().slice(0, 10);
  }
  function monday(day) {
    return shift(day, -((new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7));
  }
  function months(sessions, today, legacyKey, legacyMinutes) {
    const valid = (sessions || []).filter(s => s && s.type !== 'Não feito' &&
      /^\d{4}-\d{2}-\d{2}$/.test(s.date || '') && s.date <= today && Number(s.minutes) > 0);
    const keys = new Set([legacyKey, today.slice(0, 7), ...valid.map(s => s.date.slice(0, 7))]);
    return [...keys].filter(k => k && k <= today.slice(0, 7)).sort().reverse().map(key => {
      const first = key + '-01';
      const [year, month] = key.split('-').map(Number);
      const last = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
      const end = last < today ? last : today;
      const list = valid.filter(s => s.date.slice(0, 7) === key);
      const weeks = [];
      for (let start = monday(first), n = 1; start <= end; start = shift(start, 7), n++) {
        const from = start < first ? first : start;
        const sunday = shift(start, 6);
        const to = sunday < last ? sunday : last;
        const minutes = list.filter(s => s.date >= from && s.date <= to)
          .reduce((sum, s) => sum + Number(s.minutes), 0);
        weeks.push({number:n, from, to, minutes});
      }
      const legacy = key === legacyKey ? legacyMinutes : 0;
      return {key, weeks, legacy, total:legacy + list.reduce((sum, s) => sum + Number(s.minutes), 0),
        current:key === today.slice(0, 7)};
    });
  }
  const api = {shift, monday, months};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MonthHistoryV30 = api;
})(globalThis);
