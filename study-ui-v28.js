(function(root) {
  'use strict';
  const V=root.StudyV28;
  const A=root.ActivityV33;
  function picker(container,minutesInput,onChange,allowNotDone=false) {
    let names=[V.subjects[0]], types=[Object.keys(V.weights)[0]], custom={}, activityMinutes={};
    const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
    function checks(title,options,selected,change,subject=false) {
      const box=el('fieldset');box.className='study-choices';
      box.append(el('legend',title));
      for(const name of options) {
        const label=el('label'), input=el('input');input.type='checkbox';input.checked=selected.includes(name);
        input.dataset.choice=name;
        input.dataset.choiceGroup=title;
        input.addEventListener('change',()=>{
          change(name,input.checked);
          [...container.querySelectorAll('input[data-choice]')].find(x=>x.dataset.choice===name && x.dataset.choiceGroup===title)?.focus();
        });
        if(subject && root.DesignV31) {
          const area=root.DesignV31.areas[root.DesignV31.subjectArea(name)];
          label.style.setProperty('--area-color',area.color);
          const icon=el('span',area.icon);icon.setAttribute('aria-hidden','true');icon.className='area-icon';
          label.append(input,icon,document.createTextNode(' '+name));
        } else label.append(input,document.createTextNode(' '+name));
        box.append(label);
      }
      return box;
    }
    function toggle(list,name,on) {return on?[...new Set([...list,name])]:list.filter(x=>x!==name)}
    function equal() {
      const values=V.split(Number(minutesInput.value)||0,names.length);
      custom=Object.fromEntries(names.map((n,i)=>[n,values[i]]));
    }
    function equalActivities() {
      activityMinutes=A.split(Number(minutesInput.value)||0,types);
    }
    function activityHint() {
      const hint=container.querySelector('.activity-hint');
      if(!hint)return;
      const total=types.reduce((n,t)=>n+(Number(activityMinutes[t])||0),0);
      const duration=Number(minutesInput.value)||0;
      hint.textContent=duration>0 && types.some(t=>!(activityMinutes[t]>0)) ? 'Informe os minutos de cada atividade ou use Dividir igualmente.' :
        total===duration ? 'Minutos distribuídos · '+total+' de '+duration+' min. Ajuste cada atividade acima.' :
        'Distribuídos '+total+' de '+duration+' min. Ajuste a soma para a duração da sessão.';
    }
    function draw() {
      const subjectOpen=container.querySelector('.subject-picker')?.open || false;
      container.replaceChildren();
      const subjectOptions=[...new Set([...V.subjects,...names])];
      const typeOptions=[...Object.keys(V.weights),...(allowNotDone?['Não feito']:[])];
      const subjectPicker=el('details');subjectPicker.className='subject-picker';subjectPicker.open=subjectOpen;
      subjectPicker.append(el('summary','Matérias · '+(names.join(', ')||'Selecionar')));
      subjectPicker.append(checks('Selecionar matérias',subjectOptions,names,(name,on)=>{
        names=toggle(names,name,on);equal();draw();onChange();
      },true));
      container.append(subjectPicker);
      if(names.length) {
        const box=el('fieldset');box.className='study-choices';box.append(el('legend','Minutos por matéria'));
        if(names.length===1) box.classList.add('single-allocation');
        for(const name of names) {
          const label=el('label',name+' '), input=el('input');input.type='number';input.min='0';input.max='720';input.step='1';
          input.value=custom[name]??0;input.className='field';input.style.width='80px';
          input.addEventListener('input',()=>{custom[name]=Number(input.value);onChange()});
          label.append(input);box.append(label);
        }
        const reset=el('button','Dividir igualmente');reset.type='button';reset.className='small-btn';
        reset.onclick=()=>{equal();draw();onChange()};box.append(reset);container.append(box);
      }
      container.append(checks('Atividades',typeOptions,types,(name,on)=>{
        if(on && name==='Não feito') types=['Não feito'];
        else {if(on)types=types.filter(t=>t!=='Não feito');types=toggle(types,name,on)}
        equalActivities();draw();onChange();
      }));
      if(types.length>1) {
        const box=el('fieldset');box.className='study-choices activity-allocation';
        box.append(el('legend','Minutos por atividade'));
        for(const type of types) {
          const label=el('label',type+' '), input=el('input');
          input.type='number';input.min='0';input.max='720';input.step='1';
          input.dataset.activity=type;
          input.className='field';input.style.width='80px';input.value=activityMinutes[type]??0;
          input.addEventListener('input',()=>{activityMinutes[type]=Number(input.value);activityHint();onChange()});
          label.append(input);box.append(label);
        }
        const reset=el('button','Dividir igualmente');reset.type='button';reset.className='small-btn';
        reset.onclick=()=>{equalActivities();draw();onChange()};box.append(reset);
        const hint=el('p');hint.className='sub activity-hint';hint.setAttribute('aria-live','polite');box.append(hint);
        container.append(box);activityHint();
      }
    }
    function read() {
      const minutes=Number(minutesInput.value);
      if(!names.length||!types.length||!Number.isInteger(minutes)||minutes<0) return null;
      if(!A.valid(minutes,types,activityMinutes))return null;
      const vals=names.map(n=>custom[n]);
      if(vals.some(v=>!Number.isInteger(v)||v<0)||vals.reduce((a,b)=>a+b,0)!==minutes)return null;
      return {subjects:[...names],subject:names[0],subjectMinutes:{...custom},types:[...types],type:types[0],activityMinutes:{...activityMinutes}};
    }
    function set(s={}) {
      names=Array.isArray(s.subjects)&&s.subjects.length?[...s.subjects]:[s.subject||V.subjects[0]];
      const savedTypes=Array.isArray(s.types)&&s.types.length?s.types:[s.type||Object.keys(V.weights)[0]];
      types=savedTypes.filter(t=>t in V.weights || (allowNotDone && t==='Não feito'));
      if(!types.length)types=[Object.keys(V.weights)[0]];
      custom=V.allocations({...s,subjects:names});activityMinutes=A.fromSession(s,types);draw();
    }
    minutesInput.addEventListener('input',()=>{equal();activityMinutes=A.resize(activityMinutes,types,Number(minutesInput.value)||0);draw();onChange()});
    equal();equalActivities();draw();
    return {read,set,types:()=>[...types],activityXP:()=>A.xp(Number(minutesInput.value)||0,types,activityMinutes),
      reset:()=>{names=[V.subjects[0]];types=[Object.keys(V.weights)[0]];equal();equalActivities();draw()}};
  }
  function renderMilestones(state,today,legacy,weeklyBox,totalBox) {
    const ledger=state.milestones;
    if(!ledger)return;
    const m=V.metrics(state.sessions,today,legacy,ledger.startWeek);
    const week=V.week(today), mins=m.weeks[week]||0;
    function fill(box,items,minutes,key) {
      box.replaceChildren();
      for(const t of items) {
        const row=document.createElement('div');row.className='milestone-row';
        const label=document.createElement('div');label.textContent=(t.min/60)+'h · +'+t.xp+' XP';
        const bar=document.createElement('progress');bar.max=t.min;bar.value=Math.min(minutes,t.min);
        const detail=document.createElement('small');
        const grandfather=key==='t' && ledger.grandfather.includes(String(t.min));
        const credited=Boolean(ledger.awards[key==='t'?'t:'+t.min:'w:'+week+':'+t.min]);
        detail.textContent=minutes>=t.min ? (grandfather?'Concluído · sem XP retroativo':credited?'Concluído · XP creditado':'Concluído') :
          'Faltam '+Math.floor((t.min-minutes)/60)+'h'+String((t.min-minutes)%60).padStart(2,'0');
        row.append(label,bar,detail);box.append(row);
      }
    }
    fill(weeklyBox,V.weekly,mins,'w');fill(totalBox,V.total,m.total,'t');
  }
  root.StudyUIV28={picker,renderMilestones};
})(globalThis);
