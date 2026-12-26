const V=require('../study-v28.js');
const eras=[['Dragon Egg',0],['Baby Dragon',100],['Ascension of the Dragon',250],
  ['The Era of Dragons',450],['The Age of Ashes',750],['The Blue Age',1200],
  ['The Age of Flames',1700],['The Age of Shadows',2150],['The Age of Storms',2750],
  ['Blue, Lord of Dragons',3200],['Jornada completa',3500]];
const patterns={3:[1,0,1,0,1,0,0],6:[1,1,1,1,1,1,0],
  10:[2,1,2,1,2,1,1],20:[3,3,3,3,3,3,2]};
function simulate(pattern) {
  let xp=0,points=-30,step=0,base=0,minutes=0,weekMinutes=0,weekAwards=new Set(),totalAwards=new Set();
  let sessionXP=0,weeklyXP=0,totalXP=0,briniEarned=0,penalties=0,goal=null,year=null;
  const reached={0:0};
  for(let d=0;d<364;d++) {
    const dow=d%7, hrs=pattern[dow], open=points;
    if(dow===0){weekMinutes=0;weekAwards=new Set();}
    const raw=hrs*(hrs+1)/2;
    const gain=raw*(open<=-30||dow===4?2:1);
    points+=gain;briniEarned+=gain;
    if(hrs>=2){step=0;base=0;}
    else if(hrs===0){
      if(step===0)base=open>=30?4:2;
      const penalty=base+step*2;points-=penalty;penalties+=penalty;step++;
    }
    const sx=V.xp(hrs*60,['Exercícios']);xp+=sx;sessionXP+=sx;
    minutes+=hrs*60;weekMinutes+=hrs*60;
    for(const t of V.weekly)if(weekMinutes>=t.min && !weekAwards.has(t.min)){
      weekAwards.add(t.min);xp+=t.xp;weeklyXP+=t.xp;
    }
    for(const t of V.total)if(minutes>=t.min && !totalAwards.has(t.min)){
      totalAwards.add(t.min);xp+=t.xp;totalXP+=t.xp;
    }
    for(const [,threshold] of eras)if(xp>=threshold && reached[threshold]===undefined)reached[threshold]=d+1;
    if(!goal&&xp>=3500)goal={day:d+1,points,sessionXP,weeklyXP,totalXP,briniEarned,penalties};
    if(d===363)year={points,briniEarned,penalties};
  }
  return {reached,goal,year};
}
const result=Object.fromEntries(Object.entries(patterns).map(([h,p])=>[h,simulate(p)]));
console.log(JSON.stringify(result,null,2));
