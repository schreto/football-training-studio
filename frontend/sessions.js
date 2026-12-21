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
  // Legacy items have no parallelId and each occupy their own time slot.
  // A parallel block consists of consecutive forms with the same id.
  function steps(items){
    const slots=[];
    items.forEach((item,index)=>{
      let slot=slots[slots.length-1];
      if(!item.parallelId||!slot||slot.id!==item.parallelId){
        slot={id:item.parallelId,index,items:[],seconds:0,unknown:0};
        slots.push(slot);
      }
      slot.items.push(item);
      if(item.minutes==null)slot.unknown++;
      else slot.seconds=Math.max(slot.seconds,Math.round(item.minutes*60));
    });
    let elapsed=0;
    for(const slot of slots){
      slot.parallel=slot.items.length>1;
      slot.from=elapsed===null?null:elapsed/60;
      slot.minutes=slot.seconds/60;
      if(slot.unknown)elapsed=null;
      else if(elapsed!==null)elapsed+=slot.seconds;
    }
    return slots;
  }
  function totals(items){
    let seconds=0,unknown=0;
    for(const slot of steps(items)){
      seconds+=slot.seconds;unknown+=slot.unknown;
    }
    return {minutes:seconds/60,unknown};
  }
  // Absence of the passive flag means active, including in older snapshots.
  function isParticipant(o){
    return o?.type==='player'||o?.type==='keeper';
  }
  function roster(objects){
    let active=0,passive=0;
    for(const o of objects){
      if(!isParticipant(o))continue;
      if(o.passive===true)passive++;else active++;
    }
    return {active,passive,total:active+passive};
  }
  function participationText({active,passive}){
    return passive?' · '+active+' aktiv · '+passive+' passiv':'';
  }
  function playerCount(item){
    if(item.groupPlayers!=null)return item.groupPlayers;
    if(item.kind==='design'){
      return roster(item.state.objects).total||null;
    }
    return item.players||null;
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
    return {id:uuid(),kind:'pdf',doc,page:p.page,title:p.title,minutes:p.minutes??null,players:p.players??null};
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
  return {clone,uuid,today,dateLabel,monthGrid,moveMonth,duration,steps,totals,isParticipant,roster,participationText,playerCount,clock,blank,design,page,daysOf,datesFor,allEvents};
})();
