'use strict';
const Sessions=(()=>{
  const clone=obj=>JSON.parse(JSON.stringify(obj));
  const uuid=()=>crypto.randomUUID?crypto.randomUUID():
    Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  const pad=n=>String(n).padStart(2,'0');
  // Civil dates, without UTC conversion or 24-hour increments across DST.
  const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const local=(key)=>new Date(key+'T12:00:00');
  const today=()=>dayKey(new Date());
  function dateLabel(key,opts={day:'numeric',month:'short',year:'numeric'}){
    return key?local(key).toLocaleDateString('de-DE',opts):'Ohne Datum';
  }
  function monthGrid(month){
    const first=local(month+'-01'), days=[];
    const current=new Date(first);
    current.setDate(1-((first.getDay()+6)%7));
    do{
      days.push(dayKey(current));
      current.setDate(current.getDate()+1);
    }while(current.getMonth()===first.getMonth()||days.length%7!==0);
    return days;
  }
  function moveMonth(month,n){
    const d=local(month+'-01');
    d.setMonth(d.getMonth()+n);
    return dayKey(d).slice(0,7);
  }
  function duration(fields){
    const rounds=Math.max(1,Math.floor(+fields.rounds||1)), m=k=>Math.max(0,+fields[k]||0);
    return rounds*m('duration')+(rounds-1)*m('pause')+m('intro');
  }
  function totals(items){
    let seconds=0,unknown=0;
    for(const entry of items){
      if(entry.minutes==null)unknown++;
      else seconds+=Math.round(entry.minutes*60);
    }
    return {minutes:seconds/60,unknown};
  }
  function clock(start,minutes){
    if(!start||minutes==null)return '';
    const [hour,min]=start.split(':').map(Number);
    const total=hour*3600+min*60+Math.round(minutes*60);
    return pad(Math.floor(total/3600)%24)+':'+pad(Math.floor(total/60)%60)+
      (total%60?':'+pad(total%60):'')+(total>=86400?' (+'+Math.floor(total/86400)+')':'');
  }
  function blank(day=''){
    return {id:uuid(),name:'',day,start:'',notes:'',scheduled:false,items:[]};
  }
  function design(title,state){
    return {id:uuid(),kind:'design',title,state:clone(state),minutes:duration(state.fields)};
  }
  function page(doc,p){
    return {id:uuid(),kind:'pdf',doc,page:p.page,title:p.title,minutes:p.minutes??null};
  }
  function daysOf(data,unit){
    return data.dates[unit.id]??(unit.date?[unit.date]:[]);
  }
  function datesFor(data,unit,dates){
    data.dates[unit.id]=[...new Set(dates.filter(Boolean))].sort();
  }
  function allEvents(data,archive){
    const events=[];
    for(const unit of archive){
      for(const day of daysOf(data,unit))events.push({day,kind:'pdf',unit,title:unit.name,start:''});
    }
    for(const unit of data.sessions){
      if(unit.scheduled&&unit.day)events.push({day:unit.day,kind:'plan',unit,title:unit.name.trim()||'Trainingseinheit',start:unit.start});
    }
    return events.sort((a,b)=>a.day.localeCompare(b.day)||a.start.localeCompare(b.start)||a.title.localeCompare(b.title,'de'));
  }
  return {clone,uuid,today,dateLabel,monthGrid,moveMonth,duration,totals,clock,blank,design,page,daysOf,datesFor,allEvents};
})();
