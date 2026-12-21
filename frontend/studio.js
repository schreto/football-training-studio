'use strict';

const node=(tag,cls='',text='')=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=='')n.textContent=text;
  return n;
};
function button(text,handler,cls='',label=''){
  const b=node('button',cls,text);
  b.type='button';
  b.onclick=handler;
  if(label){b.title=label;b.setAttribute('aria-label',label)}
  return b;
}
function pdfLink(url,text){
  const a=node('a','pdf-link',text);
  a.href=url;
  a.target='_blank';
  a.rel='noopener';
  return a;
}
function empty(text){return node('div','empty',text)}
function minutesText(n){return n==null?'Zeit offen':nice(n)+' min'}
function titleOf(session){return session.name.trim()||'Trainingseinheit'}
function dayText(session){
  return [Sessions.dateLabel(session.day),session.start?session.start+' Uhr':''].filter(Boolean).join(' · ');
}

let statusTimer;
function showStatus(message){
  clearTimeout(statusTimer);
  $('status').textContent=message;
  if(message)statusTimer=setTimeout(()=>$('status').textContent='',4700);
}
async function api(path,options){
  const response=await fetch(path,{cache:'no-store',...options});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'Daten konnten nicht geladen werden.');
  return data;
}
const post=(path,obj)=>api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
let data=null, working=null, pending=false, writer=null;
let activeView='designer',archiveMode='forms',designsReady=false;
let selectedDay=Sessions.today(),currentMonth=selectedDay.slice(0,7);
let catalogSource=null;
const navigation={designer:'navDesign',planner:'navPlan',planned:'navPlanned',calendar:'navCalendar',units:'navArchive',forms:'navCatalog'};

function nav(view){
  closeKeeperMenu();
  if(view!=='designer'&&!data){showStatus('Die lokalen Daten werden noch geladen.');return}
  abortEdit();
  activeView=view;
  const collection=view==='units'||view==='forms';
  for(const name of ['designer','planner','planned','calendar','archive']){
    $(name).hidden=name==='archive'?!collection:name!==view;
  }
  for(const [name,element] of Object.entries(navigation)){
    $(element).classList.toggle('active',name===view);
    $(element).setAttribute('aria-current',name===view?'page':'false');
  }
  if(collection){
    if(archiveMode!==view)resetFilters();
    archiveMode=view;renderArchive();
  }
  if(view==='planner')renderPlanner();
  if(view==='calendar')renderCalendar();
  if(view==='planned')renderPlanned();
  if(view==='designer')draw();
  window.scrollTo?.(0,0);
}
for(const [view,key] of Object.entries(navigation))$(key).onclick=()=>nav(view);

function warning(message,retry=true){
  $('storageWarning').hidden=!message;
  $('storageText').textContent=message;
  $('retrySave').hidden=!retry;
}
function badge(){
  const n=working?.items.length||0;
  $('planBadge').hidden=!n;
  $('planBadge').textContent=String(n);
}
async function saveLoop(){
  try{
    while(pending){
      pending=false;
      const result=await post('/api/planning',data);
      data.revision=result.revision;
    }
    $('saveState').textContent='Lokal gespeichert';
    warning('');
    return true;
  }catch(err){
    pending=true;
    $('saveState').textContent='Noch nicht gespeichert';
    warning('Die Planung ist noch nicht gespeichert. '+err.message);
    return false;
  }finally{writer=null}
}
function persist(){
  badge();
  pending=true;
  $('saveState').textContent='Speichert …';
  if(!writer)writer=saveLoop();
  return writer;
}
function commitPlan(){
  if(!data.sessions.includes(working))data.sessions.push(working);
  data.current=working.id;
  return persist();
}
$('retrySave').onclick=()=>persist();
window.addEventListener('beforeunload',event=>{
  if(pending||writer){event.preventDefault();event.returnValue=''}
});

function renderSaved(){
  const host=$('saved');
  host.replaceChildren();
  for(const s of saved){
    const row=node('div','saved-row');
    const load=button(s.title,()=>{
      if(!confirm('Entwurf öffnen? Ungespeicherte Änderungen im Designer gehen verloren.'))return;
      resetEntryEdit();id=s.id;history=[];restore(Sessions.clone(s.state));
    },'saved-open');
    const remove=button('Löschen',async()=>{
      if(!confirm('Entwurf „'+s.title+'“ löschen? Bereits in Einheiten übernommene Kopien bleiben erhalten.'))return;
      remove.disabled=true;
      try{
        saved=await post('/api/designs/remove',{id:s.id});
        if(id===s.id)id=null;
        renderSaved();showStatus('Entwurf gelöscht.');
      }catch(e){remove.disabled=false;showStatus(e.message)}
    },'danger','Entwurf „'+s.title+'“ löschen');
    row.append(load,remove);
    host.append(row);
  }
}
$('save').onclick=async()=>{
  if(!designsReady)return showStatus('Die Entwürfe werden noch geladen.');
  const key=id||Sessions.uuid(),record={id:key,title:title(),state:snapshot()};
  $('save').disabled=true;
  try{
    saved=await post('/api/designs/save',record);
    id=key;renderSaved();showStatus('Entwurf gespeichert.');
  }catch(err){showStatus(err.message)}
  finally{$('save').disabled=false}
};
function addForms(items,open){
  if(!data)return showStatus('Die Planung wird noch geladen.');
  working.items.push(...items);
  const savedTask=commitPlan();
  if(open)nav('planner');
  showStatus((items.length===1?'Eine Form':items.length+' Formen')+' zum Planer hinzugefügt.');
  return savedTask;
}
$('addToPlanner').onclick=()=>addForms([Sessions.design(title(),snapshot())],true);
$('updatePlannedItem').onclick=()=>{
  const entry=editingEntry, target=data.sessions.find(s=>s.id===entry?.session);
  const index=target?.items.findIndex(i=>i.id===entry?.item)??-1;
  if(index<0){resetEntryEdit();showStatus('Die ursprüngliche Form ist nicht mehr in der Einheit.');return}
  working=target;
  const previous=working.items[index];
  working.items[index]={...previous,...Sessions.design(title(),snapshot()),id:entry.item};
  resetEntryEdit();const task=commitPlan();nav('planner');return task;
};
function editPlannedItem(item){
  if(!confirm('Form im Designer öffnen? Ungespeicherte Änderungen im Designer gehen verloren.'))return;
  id=null;history=[];
  editingEntry={session:working.id,item:item.id};
  $('updatePlannedItem').hidden=false;
  nav('designer');
  restore(Sessions.clone(item.state));
}

function switchPlan(session){
  if(editingEntry&&editingEntry.session!==session.id)resetEntryEdit();
  working=session;
  if(!data.sessions.includes(session))data.sessions.push(session);
  data.sessions=data.sessions.filter(p=>p===session||p.scheduled||p.items.length||p.notes||p.name||p.start||p.day||p.squadSize);
  data.current=session.id;
  const task=persist();nav('planner');return task;
}
function newPlan(day=''){
  return switchPlan(Sessions.blank(day));
}
function changeItems(fn){
  fn(working.items);
  if(!working.items.length)working.scheduled=false;
  renderPlanner();return commitPlan();
}
// The editor works on private copies. Cancel never changes the current plan.
function peopleFor(item){
  const n=Sessions.playerCount(item);
  if(n!==null||item.kind!=='pdf')return n;
  const unit=archive.find(a=>a.id===item.doc)||looseForms.find(a=>a.id===item.doc);
  return unit?.pages.find(p=>p.page===item.page)?.players||null;
}
function participationOf(item){
  if(item.kind!=='design')return '';
  const roster=Sessions.roster(item.state.objects);
  // An explicit planning override does not edit the underlying drawing.
  return item.groupPlayers!=null&&item.groupPlayers!==roster.total?'':Sessions.participationText(roster);
}
function countText(item){
  const n=peopleFor(item);
  return n==null?'Anzahl offen':n+' Spieler/-innen'+participationOf(item);
}
function groupRoster(items,capacity){
  let total=0,missing=0;
  for(const item of items){
    const n=peopleFor(item);
    if(n==null)missing++;else total+=n;
  }
  if(missing===items.length){
    const text='Spieleranzahl offen'+(capacity==null?'':' · '+capacity+' anwesend');
    return {text,warning:true,total,missing};
  }
  const remaining=capacity==null?null:capacity-total;
  let text=(missing?'Mind. ':'')+total+(capacity!=null?' von '+capacity:'')+' Spieler/-innen';
  if(items.length===1)text+=participationOf(items[0]);
  if(missing)text+=' · '+missing+'× Anzahl offen';
  if(remaining<0)text+=' · '+(-remaining)+' zu viel';
  else if(!missing&&remaining>0)text+=' · '+remaining+' frei';
  return {text,warning:!!missing||remaining<0,total,missing};
}
function slotDuration(slot){
  if(slot.unknown===slot.items.length)return 'Dauer offen';
  return (slot.unknown?'≥ ':'')+minutesText(slot.minutes)+(slot.unknown?' · Dauer offen':'');
}
function describeSteps(items){
  return Sessions.steps(items).map(s=>s.parallel?
    s.items.length+' Gruppen parallel ('+s.items.map(i=>i.title).join(' / ')+')':s.items[0].title).join(' → ');
}
function optionalNumber(input){
  return String(input.value).trim()===''?null:Number(input.value);
}
function capacityOf(input){
  const n=optionalNumber(input);
  return Number.isSafeInteger(n)&&n>0?n:null;
}
function editGroups(slot){
  const dialog=$('parallelDialog'),rows=$('parallelRows'),squad=$('parallelSquad');
  const current=working, first=slot.items[0];
  const options=[];
  function source(section,caption,make,move=null){
    options.push({section,caption,make,move});
    return String(options.length-1);
  }
  function copyForm(item){
    const result=Sessions.clone(item);
    result.id=Sessions.uuid();delete result.parallelId;
    return result;
  }
  const parts=slot.items.map(item=>({item:Sessions.clone(item),source:null,original:Sessions.clone(item)}));
  const identical=source('Wiederholen','Gleiche Form wie Gruppe 1',()=>copyForm(parts[0].item));
  const originals=new Set(slot.items.map(t=>t.id));
  for(const step of Sessions.steps(current.items)){
    if(step.parallel||originals.has(step.items[0].id))continue;
    const item=step.items[0];
    source('Aus dem Ablauf verschieben',item.title,()=>Sessions.clone(item),item.id);
  }
  for(const design of saved)source('Entwürfe',design.title,()=>Sessions.design(design.title,design.state));
  for(const form of catalogData.forms)source('Katalog · Eigene Formen',form.title,()=>Sessions.design(form.title,form.state));
  const excluded=new Set(catalogData.removed);
  for(const unit of [...archive,...looseForms]){
    for(const page of unit.pages){
      if(excluded.has(catalogKey(unit,page)))continue;
      source('Katalog · PDF',page.title+' · '+unit.name+' · S. '+page.page,()=>Sessions.page(unit.id,page));
    }
  }
  function addCopy(){
    parts.push({item:copyForm(parts[0].item),source:identical,original:null});
  }
  squad.value=current.squadSize==null?'':String(current.squadSize);
  let suggestGroups=!slot.parallel;
  function suggest(){
    if(!suggestGroups)return;
    const n=peopleFor(first),capacity=capacityOf(squad);
    const expected=n&&capacity?capacity/n:0;
    // Only change untouched copies, never the coach's own selection.
    const suggested=Number.isInteger(expected)&&expected>=2&&expected<=12?expected:2;
    if(parts.length>suggested)parts.splice(suggested);
    while(parts.length<suggested)addCopy();
  }
  suggest();
  $('parallelTitle').textContent=slot.parallel?'Gruppen bearbeiten':'Parallel planen';
  $('parallelError').textContent='';
  function updatePreview(){
    const items=parts.map(p=>p.item);
    const status=groupRoster(items,capacityOf(squad));
    $('parallelRoster').textContent=status.text;
    $('parallelRoster').classList.toggle('over-limit',status.warning);
    const minutes=items.filter(i=>i.minutes!=null).map(i=>i.minutes);
    $('parallelDuration').textContent=items.length+' Gruppen · '+slotDuration({
      items,unknown:items.length-minutes.length,minutes:minutes.length?Math.max(...minutes):0
    });
    $('parallelSave').disabled=parts.length<2;
  }
  function picker(part,index){
    const select=node('select');
    select.setAttribute('aria-label','Trainingsform für Gruppe '+(index+1));
    select.id='groupForm-'+index;
    if(part.original){
      const o=node('option','',part.original.title);
      o.value='initial';select.append(o);
    }
    let previous='',section;
    options.forEach((entry,k)=>{
      if(entry.section!==previous){
        previous=entry.section;
        section=node('optgroup');section.label=previous;select.append(section);
      }
      const option=node('option','',entry.caption);option.value=String(k);
      option.disabled=!!entry.move&&parts.some(p=>p!==part&&p.item.id===entry.move);
      section.append(option);
    });
    select.value=part.source??'initial';
    select.onchange=()=>{
      suggestGroups=false;
      const key=select.value;
      part.source=key;
      part.item=key==='initial'?Sessions.clone(part.original):options[Number(key)].make();
      render();
    };
    return select;
  }
  function groupField(host,part,index,people){
    const item=part.item, value=people?peopleFor(item):item.minutes;
    const label=node('label','',people?'Spieler/-innen':'Minuten');
    const input=node('input');input.type='number';input.inputMode=people?'numeric':'decimal';
    input.id=(people?'groupPlayers-':'groupMinutes-')+index;
    input.min=people?'1':'0';input.step=people?'1':'any';input.placeholder='offen';
    input.value=value==null?'':String(value);
    input.setAttribute('aria-label',label.textContent+' Gruppe '+(index+1));
    input.oninput=()=>{
      suggestGroups=false;
      const n=optionalNumber(input);
      if(n!==null&&(!Number.isFinite(n)||n<0||(people&&(!Number.isSafeInteger(n)||n===0))))return;
      if(!people)item.minutes=n;
      else if(n===null)delete item.groupPlayers;
      else item.groupPlayers=n;
      updatePreview();
    };
    input.onchange=()=>{
      if(people&&input.value==='')input.value=peopleFor(item)??'';
    };
    label.append(input);host.append(label);
  }
  function render(){
    rows.replaceChildren();
    parts.forEach((part,index)=>{
      const row=node('div','group-editor-row');
      const main=node('div','group-form-picker');
      main.append(node('span','group-label','Gruppe '+(index+1)));
      if(index===0)main.append(node('strong','',first.title));
      else main.append(picker(part,index));
      row.append(main);
      groupField(row,part,index,true);groupField(row,part,index,false);
      if(index>0){
        row.append(button('×',()=>{suggestGroups=false;parts.splice(index,1);render()},'compact danger','Gruppe '+(index+1)+' entfernen'));
      }
      rows.append(row);
    });
    updatePreview();
  }
  squad.oninput=()=>{
    const before=parts.length;suggest();
    if(parts.length!==before)render();else updatePreview();
  };
  $('parallelAdd').onclick=()=>{suggestGroups=false;addCopy();render();$('groupForm-'+(parts.length-1)).focus()};
  $('parallelCancel').onclick=()=>dialog.close();
  $('parallelForm').onsubmit=e=>{
    e.preventDefault();
    if(current!==working||working.items[slot.index]!==first||parts.length<2)return;
    const ids=new Set(parts.map(p=>p.item.id));
    if(ids.size!==parts.length){
      $('parallelError').textContent='Eine bestehende Form kann nur einmal verschoben werden. Wähle eine Kopie aus dem Katalog.';return;
    }
    const groupId=slot.id||Sessions.uuid();
    const members=parts.map(p=>({...p.item,parallelId:groupId}));
    const updated=[];
    for(const item of current.items){
      if(item===first)updated.push(...members);
      else if(!originals.has(item.id)&&!ids.has(item.id))updated.push(item);
    }
    const capacity=capacityOf(squad);
    if(capacity===null)delete current.squadSize;else current.squadSize=capacity;
    current.items=updated;
    if(editingEntry?.session===working.id&&!updated.some(i=>i.id===editingEntry.item))resetEntryEdit();
    dialog.close();renderPlanner();
    showStatus(members.length+' Gruppen parallel eingeplant.');
    return commitPlan();
  };
  render();dialog.showModal();
}
function renderTotals(){
  const {minutes,unknown}=Sessions.totals(working.items);
  const start=working.start;
  $('planTotal').textContent=unknown&&unknown===working.items.length?'Zeit offen':(unknown?'≥ ':'')+minutesText(minutes);
  $('planRange').textContent=start?
    start+' Uhr'+(unknown||!working.items.length?'':' – '+Sessions.clock(start,minutes)+' Uhr'):'';
  $('planMissing').hidden=!unknown;
  $('planMissing').textContent=unknown===1?'Eine Dauer ist noch offen.':unknown+' Dauern sind noch offen.';
  const steps=Sessions.steps(working.items);
  for(const slot of steps){
    const from=slot.from==null?'–':start?Sessions.clock(start,slot.from):'+'+nice(slot.from)+' min';
    slot.items.forEach((v,n)=>{
      const stamp=$('itemTime-'+(slot.index+n));if(stamp)stamp.textContent=from;
    });
    const usage=groupRoster(slot.items,working.squadSize);
    const capacity=$('slotRoster-'+slot.index);
    if(capacity){
      capacity.textContent=usage.text;capacity.classList.toggle('over-limit',usage.warning);
    }
    const duration=$('slotDuration-'+slot.index);
    if(slot.parallel&&duration)duration.textContent=slotDuration(slot);
  }
  $('planCount').textContent=working.items.length===1?'1 Form':working.items.length+' Formen'+
    (steps.length!==working.items.length?' · '+steps.length+(steps.length===1?' Abschnitt':' Abschnitte'):'');
  $('planHint').textContent=working.scheduled?'Im Kalender · Änderungen werden automatisch gespeichert.':'In Arbeit · Die aktuelle Einheit wird lokal gespeichert.';
  $('schedulePlan').hidden=working.scheduled;
  $('viewPlanDay').hidden=!working.scheduled;
  $('cancelSchedule').hidden=!working.scheduled;
}
function slotMoves(host,steps,n){
  const move=delta=>{
    if(!steps[n+delta])return;
    return changeItems(items=>{
      const ordered=steps.slice();
      const [slot]=ordered.splice(n,1);ordered.splice(n+delta,0,slot);
      items.splice(0,items.length,...ordered.flatMap(s=>s.items));
    });
  };
  const noun=steps[n].parallel?'Abschnitt':'Form';
  const up=button('↑',()=>move(-1),'compact',noun+' nach oben');
  const down=button('↓',()=>move(1),'compact',noun+' nach unten');
  up.disabled=n===0;down.disabled=n===steps.length-1;
  host.append(up,down);
}
function planItem(steps,n,offset){
  const slot=steps[n],item=slot.items[offset],index=slot.index+offset;
  const row=node('div','plan-row'+(slot.parallel?' group-member':''));
  const stamp=node('div','order');
  const start=node('small');start.id='itemTime-'+index;
  stamp.append(node('strong','',slot.parallel?'Gruppe '+(offset+1):String(n+1).padStart(2,'0')),start);
  const meta=node('div','item-info');
  meta.append(node('strong','',item.title));
  const size=node('small','slot-roster',countText(item));
  if(!slot.parallel)size.id='slotRoster-'+index;
  meta.append(size);
  const links=node('div','commands');
  if(item.kind==='pdf'){
    links.append(pdfLink('/form/'+item.doc+'/'+item.page,'PDF öffnen · Seite '+item.page));
  }else links.append(button('Im Designer öffnen',()=>editPlannedItem(item),'plain-link'));
  if(!slot.parallel)links.append(button('Parallel planen',()=>editGroups(slot),'parallel-link'));
  meta.append(links);
  const length=node('label','minutes');
  const input=node('input');input.type='number';input.min='0';input.step='any';
  input.placeholder='offen';input.value=item.minutes==null?'':String(item.minutes);
  input.setAttribute('aria-label','Dauer von '+item.title+(slot.parallel?' · Gruppe '+(offset+1):'')+' in Minuten');
  if(item.kind==='pdf')input.title='Zeitvorschlag aus der PDF prüfen. Die Änderung gilt nur in dieser Einheit.';
  input.oninput=()=>{
    if(input.value!==''&&(!Number.isFinite(+input.value)||+input.value<0))return;
    item.minutes=input.value===''?null:+input.value;
    renderTotals();commitPlan();
  };
  input.onchange=()=>{input.value=item.minutes==null?'':String(item.minutes)};
  length.append(input,'min');
  const commands=node('div','row-ops');
  if(!slot.parallel)slotMoves(commands,steps,n);
  const remove=button('×',()=>{
    const last=working.items.length===1&&working.scheduled;
    const label=slot.parallel?'Gruppe '+(offset+1)+' · ':'';
    if(confirm(label+'„'+item.title+'“ aus der Einheit nehmen?'+(last?' Damit wird auch der Kalendereintrag aufgehoben.':''))){
      return changeItems(items=>{
        items.splice(index,1);
        if(slot.parallel&&slot.items.length===2)delete slot.items[1-offset].parallelId;
        if(editingEntry?.item===item.id)resetEntryEdit();
      });
    }
  },'danger compact',slot.parallel?'Gruppe '+(offset+1)+' entfernen':'Form aus der Einheit entfernen');
  commands.append(remove);
  row.append(stamp,meta,length,commands);
  return row;
}
function planBlock(steps,n){
  const slot=steps[n];
  if(!slot.parallel)return planItem(steps,n,0);
  const host=node('section','parallel-block');
  const heading=node('div','block-header');
  const title=node('div','block-heading');
  const duration=node('strong','block-duration');duration.id='slotDuration-'+slot.index;
  const roster=node('span','slot-roster');roster.id='slotRoster-'+slot.index;
  title.append(node('strong','',String(n+1).padStart(2,'0')+' · '+slot.items.length+' Gruppen parallel'),duration,roster);
  const commands=node('div','commands');
  commands.append(button('Gruppen bearbeiten',()=>editGroups(slot),'parallel-link'),
    button('Nacheinander',()=>changeItems(()=>{for(const entry of slot.items)delete entry.parallelId}),'sequence-btn',
      'Alle Gruppen wieder als aufeinanderfolgende Formen einplanen'));
  slotMoves(commands,steps,n);heading.append(title,commands);host.append(heading);
  slot.items.forEach((v,i)=>host.append(planItem(steps,n,i)));
  return host;
}
function renderPlanner(){
  $('planName').value=working.name;$('planDay').value=working.day;
  $('planTime').value=working.start;$('planNotes').value=working.notes;
  $('planSquad').value=working.squadSize==null?'':String(working.squadSize);
  const host=$('planItems');
  host.replaceChildren();
  if(!working.items.length)host.append(empty('Füge im Designer oder im Katalog die erste Trainingsform hinzu. Wähle dann „Parallel planen“ für mehrere Gruppen.'));
  const steps=Sessions.steps(working.items);
  steps.forEach((slot,n)=>host.append(planBlock(steps,n)));
  if(working.items.some(i=>i.kind==='pdf'))host.append(node('small','pdf-notice','Zeitvorschläge aus PDFs bitte prüfen. Anpassungen gelten nur für diese Einheit.'));
  renderTotals();
}
$('planSquad').oninput=()=>{
  const n=capacityOf($('planSquad'));
  if(n===null&&$('planSquad').value!=='')return;
  if(n===null)delete working.squadSize;else working.squadSize=n;
  renderTotals();return commitPlan();
};
$('planSquad').onchange=()=>{
  $('planSquad').value=working.squadSize==null?'':String(working.squadSize);
};
for(const [field,key] of Object.entries({planName:'name',planDay:'day',planTime:'start',planNotes:'notes'})){
  $(field).oninput=()=>{
    const value=$(field).value;
    if(key==='day'&&value&&!/^\d{4}-\d{2}-\d{2}$/.test(value))return;
    working[key]=value;
    if(key==='day'&&!value)working.scheduled=false;
    renderTotals();commitPlan();
  };
}
$('newPlan').onclick=$('newPlanned').onclick=()=>newPlan();
$('fromDesigner').onclick=()=>nav('designer');
$('fromCatalog').onclick=()=>nav('forms');
$('fromArchive').onclick=()=>nav('units');
$('schedulePlan').onclick=async()=>{
  if(!working.items.length){showStatus('Füge zunächst eine Trainingsform hinzu.');return}
  if(!working.day){$('planDay').focus();showStatus('Wähle ein Trainingsdatum.');return}
  working.scheduled=true;renderTotals();
  if(await commitPlan())showStatus('Einheit im Kalender gespeichert.');
};
$('viewPlanDay').onclick=()=>openDay(working.day);
$('cancelSchedule').onclick=()=>{
  working.scheduled=false;renderTotals();return commitPlan();
};

function timeSummary(items){
  const t=Sessions.totals(items);
  if(t.unknown===items.length&&t.unknown)return 'Zeit offen';
  return (t.unknown?'≥ ':'')+minutesText(t.minutes)+(t.unknown?' · '+t.unknown+' offen':'');
}
function printSession(){
  const paper=$('planPrint');
  paper.replaceChildren();
  paper.append(node('h1','',titleOf(working)),node('p','',dayText(working)+' · '+timeSummary(working.items)));
  if(working.squadSize)paper.append(node('p','',working.squadSize+' Spieler/-innen anwesend'));
  Sessions.steps(working.items).forEach((slot,n)=>{
    const section=node('section','paper-slot');
    const start=(n+1)+'. '+$('itemTime-'+slot.index).textContent;
    if(slot.parallel){
      const heading=node('p','paper-row paper-parallel');
      heading.append(node('span','',start),node('strong','',slot.items.length+' Gruppen parallel · '+
        groupRoster(slot.items,working.squadSize).text),node('span','',slotDuration(slot)));
      section.append(heading);
    }
    slot.items.forEach((v,i)=>{
      const line=node('p','paper-row');
      line.append(node('span','',slot.parallel?'Gruppe '+(i+1):start),
        node('strong','',v.title+' · '+countText(v)),node('span','',minutesText(v.minutes)));
      section.append(line);
    });
    paper.append(section);
  });
  paper.append(node('p','paper-notes',working.notes));
}
$('printPlan').onclick=()=>{printSession();window.print()};
window.addEventListener('beforeprint',()=>{if(activeView==='planner')printSession()});

function planCard(p){
  const card=node('article','unit-card');
  const main=node('div','card-info');
  main.append(node('h2','',titleOf(p)),node('p','',dayText(p)+' · '+p.items.length+(p.items.length===1?' Form':' Formen')+' · '+timeSummary(p.items)));
  if(p.items.length)main.append(node('small','',describeSteps(p.items)));
  if(p===working)main.append(node('span','current-tag','Im Planer geöffnet'));
  const commands=node('div','commands');
  commands.append(button('Öffnen',()=>switchPlan(p),'primary'));
  if(p.scheduled)commands.append(button('Kalender',()=>openDay(p.day)));
  commands.append(button('Duplizieren',()=>{
    const copy=Sessions.clone(p);
    copy.id=Sessions.uuid();copy.name=titleOf(p)+' · Kopie';copy.scheduled=false;copy.day='';
    return switchPlan(copy);
  }));
  commands.append(button('Löschen',()=>{
    if(!confirm('Die gesamte Einheit „'+titleOf(p)+'“ mit allen enthaltenen Formen löschen? Die PDF-Originale und Entwürfe bleiben erhalten.'))return;
    if(p===working){working=Sessions.blank();data.current=null}
    if(editingEntry?.session===p.id)resetEntryEdit();
    data.sessions=data.sessions.filter(s=>s.id!==p.id);
    renderPlanned();return persist();
  },'danger'));
  card.append(main,commands);
  return card;
}
function renderPlanned(){
  const host=$('plannedList');
  host.replaceChildren();
  const today=Sessions.today();
  const planned=data.sessions.filter(s=>s.scheduled).sort((a,b)=>(a.day+a.start).localeCompare(b.day+b.start));
  const groups=[
    ['Anstehend',planned.filter(s=>s.day>=today)],
    ['In Arbeit',data.sessions.filter(s=>!s.scheduled&&(s.items.length||s.name||s.day||s.notes||s.start||s.squadSize||s===working))],
    ['Vergangene Termine',planned.filter(s=>s.day<today).reverse()]
  ];
  for(const [name,items] of groups){
    if(!items.length)continue;
    host.append(node('h2','group-title',name+' · '+items.length));
    for(const entry of items)host.append(planCard(entry));
  }
  if(!host.children.length)host.append(empty('Du hast noch keine Einheit geplant.'));
}

function filterValues(){
  return [...$('filters').children].map(r=>({op:r.children[0].value,key:r.children[1].value,
    val:r.children[2].value.trim().toLowerCase()})).filter(f=>f.val);
}
function matchPage(unit,p,q,filters){
  const text=[unit.name,unitInfo(unit),p.title,p.text,...p.rules,...(p.categories||[])].join(' ').toLowerCase();
  if(!text.includes(q))return false;
  const groups=[];
  for(const f of filters){
    const hits=f.key==='players'?p.players!=null&&Number(f.val)===p.players:
      f.key==='category'?(p.categories||[]).some(c=>c.toLowerCase().includes(f.val)):
      f.key==='rule'?p.rules.some(c=>c.toLowerCase().includes(f.val)):
      (p.title+' '+unit.name).toLowerCase().includes(f.val);
    if(!groups.length||f.op==='or')groups.push(f.op==='not'?!hits:hits);
    else groups[groups.length-1]&&=f.op==='not'?!hits:hits;
  }
  return !groups.length||groups.some(Boolean);
}
let catalogData={forms:[],removed:[]};
function catalogKey(unit,p){return unit.id+':'+p.page}
function sendDesignToCatalog(){
  if(!data)return showStatus('Der Katalog wird noch geladen.');
  const state=snapshot();
  const players=Sessions.roster(state.objects).total;
  const category=state.fields.category.trim();
  const form={
    title:title(),players,minutes:Sessions.duration(state.fields),
    text:[state.fields.base,category,state.fields.notes,$('summaryData').textContent].join(' '),
    categories:category?[category]:[],rules:state.rules,state
  };
  $('addToCatalog').disabled=true;
  return post('/api/catalog/add',form).then(result=>{
    catalogData=result;
    resetFilters();nav('forms');
    showStatus(result.added?'Die Form ist im Katalog.':'Diese Form ist bereits im Katalog.');
  }).catch(err=>showStatus(err.message)).finally(()=>$('addToCatalog').disabled=false);
}
$('addToCatalog').onclick=sendDesignToCatalog;

function deleteCatalogButton(kind,key,name){
  const b=button('Löschen',async()=>{
    if(!confirm('„'+name+'“ aus dem Katalog löschen?'))return;
    if(!confirm('Wirklich endgültig aus dem Katalog löschen? Entwürfe, Original-PDFs und Kopien in geplanten Einheiten bleiben erhalten.'))return;
    b.disabled=true;
    try{
      catalogData=await post('/api/catalog/remove',{kind,id:key});
      renderArchive();
      showStatus('Trainingsform aus dem Katalog gelöscht.');
    }catch(err){b.disabled=false;showStatus(err.message)}
  },'danger','„'+name+'“ aus dem Katalog löschen');
  return b;
}
function appendOwnForm(host,form){
  const card=node('article','unit-card form-card');
  const info=node('div','card-info');
  info.append(node('h2','',form.title),node('p','',
    [form.players+' Spieler/-innen'+Sessions.participationText(Sessions.roster(form.state.objects)),
      minutesText(form.minutes),...form.categories,...form.rules].join(' · ')),
    node('small','dot-plan','Eigene Form'));
  const commands=node('div','commands');
  commands.append(button('Im Designer öffnen',()=>{
    if(!confirm('Kopie im Designer öffnen? Ungespeicherte Änderungen im Designer gehen verloren.'))return;
    resetEntryEdit();id=null;history=[];nav('designer');restore(Sessions.clone(form.state));
  }),button('Zu Planer hinzufügen',()=>addForms([Sessions.design(form.title,form.state)],false),'primary'),
    deleteCatalogButton('design',form.id,form.title));
  card.append(info,commands);host.append(card);
}
$('formSource').value='all';
$('formSource').onchange=()=>{catalogSource=null;renderArchive()};

function unitInfo(unit){
  return [unit.special,unit.team].filter(Boolean).join(' · ');
}
function rightAction(card,label,fn){
  card.title=label;
  card.oncontextmenu=e=>{
    if(e.target.closest?.('a,input,select,button'))return;
    e.preventDefault();fn();
  };
  card.onkeydown=e=>{
    if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();fn()}
  };
  card.tabIndex=0;
}
function metadata(title,caption,submit,build,save){
  const dialog=$('metaDialog'), host=$('metaFields'), error=$('metaError'), submitButton=$('metaSave');
  $('metaTitle').textContent=title;
  $('metaCaption').textContent=caption;
  error.textContent='';host.replaceChildren();
  submitButton.textContent=submit;
  submitButton.className=submit==='Löschen'?'danger':'primary';
  const first=build(host);
  $('metaCancel').onclick=()=>dialog.close();
  const busy=value=>{
    submitButton.disabled=value;$('metaCancel').disabled=value;
    dialog.oncancel=e=>{if(value)e.preventDefault()};
  };
  busy(false);
  $('metaForm').onsubmit=async e=>{
    e.preventDefault();if(submitButton.disabled)return;
    busy(true);error.textContent='';
    try{
      if(await save()!==false)dialog.close();
    }catch(err){error.textContent=err.message}
    finally{busy(false)}
  };
  if(!dialog.open)dialog.showModal();
  first?.focus();
}
function editPlayers(unit,page){
  const count=node('input');count.type='number';count.min=1;count.max=999;count.step=1;
  count.value=page.players==null?'':String(page.players);
  count.required=!page.manual;
  metadata('Spieleranzahl',page.title+' · Seite '+page.page,'Speichern',host=>{
    const label=node('label','','Spieler/-innen insgesamt');
    label.append(count);host.append(label);
    if(page.manual)host.append(node('small','','Für die automatische Erkennung das Feld leeren und speichern.'));
    host.append(pdfLink('/form/'+unit.id+'/'+page.page,'Einzelform ansehen'));
    return count;
  },async()=>{
    const n=count.value===''?null:Number(count.value);
    if((n===null&&!page.manual)||(n!==null&&(!Number.isInteger(n)||n<1||n>999)))
      throw Error('Bitte eine ganze Zahl von 1 bis 999 eingeben.');
    await post('/api/archive/players',{id:unit.id,page:page.page,players:n});
    await loadArchive();showStatus(n==null?'Automatische Erkennung wieder aktiv.':'Spieleranzahl gespeichert.');
  });
}
function editDateDialog(unit){
  const days=Sessions.daysOf(data,unit);
  const old=node('select'),date=node('input');
  date.type='date';date.required=true;date.min='1900-01-01';date.max='9999-12-31';
  for(const day of [...days,'']){
    const opt=node('option','',day?Sessions.dateLabel(day):'Weiteres Datum ergänzen');
    opt.value=day;old.append(opt);
  }
  old.value=days[0]||'';date.value=old.value;
  old.onchange=()=>{date.value=old.value;date.focus()};
  metadata('Trainingsdatum',unit.name,'Speichern',host=>{
    if(days.length){
      const label=node('label','','Kalendereintrag');
      label.append(old);host.append(label);
    }
    const label=node('label','','Datum');
    label.append(date);host.append(label);
    return date;
  },async()=>{
    if(!date.value)throw Error('Bitte ein Datum wählen.');
    if(!await editUnitDates(unit,old.value,date.value))throw Error('Das Datum konnte nicht gespeichert werden.');
    showStatus('Kalendereintrag gespeichert.');
  });
}
function removeUnit(unit){
  const keep=node('input');keep.type='checkbox';keep.checked=true;
  metadata('Training aus dem Archiv löschen?',unit.name,'Löschen',host=>{
    const label=node('label','check-line');
    label.append(keep,'Einzelformen im Katalog behalten');
    host.append(label,node('small','','Die Archivtermine entfallen. Die Originaldatei kommt in den lokalen Papierkorb des Studios. Geplante Einheiten bleiben erhalten.'));
    return $('metaCancel');
  },async()=>{
    const note=keep.checked?'Die Einzelformen bleiben im Katalog.':'Auch die PDF-Formen verschwinden aus dem Katalog.';
    if(!confirm('„'+unit.name+'“ wirklich aus dem Archiv löschen? '+note))return false;
    await post('/api/archive/remove',{id:unit.id,keepForms:keep.checked});
    if(unit.id in data.dates){delete data.dates[unit.id];await persist()}
    await loadArchive();showStatus('Training aus dem Archiv entfernt.');
  });
}

function appendArchiveForm(host,unit,page){
  const card=node('article','unit-card form-card');
  const info=node('div','card-info');
  const heading=node('h2');
  rightAction(card,'Rechtsklick für die Spieleranzahl',()=>editPlayers(unit,page));
  if(page.players==null){
    const warning=node('span','missing-player-count','!');
    warning.title='Spieleranzahl ergänzen';
    warning.setAttribute('role','button');warning.tabIndex=0;
    warning.onclick=()=>editPlayers(unit,page);
    warning.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();editPlayers(unit,page)}};
    warning.setAttribute('aria-label',warning.title);
    heading.append(warning);
  }
  heading.append(page.title);
  const players=page.players==null?'Spieleranzahl unbekannt':page.players+' Spieler/-innen';
  info.append(heading,node('p','',[players+(page.manual?' (manuell)':''),minutesText(page.minutes),...(page.categories||[]),...page.rules].join(' · ')),
    node('small','',[unitInfo(unit),unit.name,'Seite '+page.page].filter(Boolean).join(' · ')));
  const buttons=node('div','commands');
  buttons.append(pdfLink('/form/'+unit.id+'/'+page.page,'Einzelform öffnen'),
    button('Zu Planer hinzufügen',()=>addForms([Sessions.page(unit.id,page)],false),'primary'),
    deleteCatalogButton('pdf',catalogKey(unit,page),page.title));
  card.append(info,buttons);
  host.append(card);
}
function editUnitDates(unit,oldDay,newDay){
  const other=Sessions.daysOf(data,unit).filter(day=>day!==oldDay);
  if(newDay)other.push(newDay);
  Sessions.datesFor(data,unit,other);
  const task=persist();renderArchive();return task;
}
function archiveUnit(host,unit,matched){
  const card=node('article','unit-card');
  const info=node('div','card-info');
  rightAction(card,'Rechtsklick für das Trainingsdatum',()=>editDateDialog(unit));
  if(unitInfo(unit))info.append(node('div','unit-info',unitInfo(unit)));
  info.append(node('h2','',unit.name),
    node('p','',unit.pages.length+(unit.pages.length===1?' Form':' Formen')+
      (unit.pages.length!==matched.length?' · '+matched.length+' Treffer':'')+' · '+timeSummary(unit.pages)));
  const dates=node('div','date-edit');
  const days=Sessions.daysOf(data,unit);
  for(const day of days.length?days:['']){
    const label=node('label','',day?'Datum':'Datum ergänzen');
    const edit=node('input');edit.type='date';edit.value=day;
    edit.onchange=()=>editUnitDates(unit,day,edit.value);
    label.append(edit);dates.append(label);
    if(day)dates.append(button('Im Kalender',()=>openDay(day),'plain-link'));
  }
  info.append(dates);
  const commands=node('div','commands');
  commands.append(pdfLink('/original/'+unit.id,'Original öffnen'),
    button('Formen ansehen',()=>{nav('forms');catalogSource=unit.id;$('search').value=unit.name;renderArchive()}),
    button('Alle Formen zum Planer',()=>addForms(unit.pages.map(p=>Sessions.page(unit.id,p)),true),'primary'),
    button('Löschen',()=>removeUnit(unit),'danger'));
  card.append(info,commands);host.append(card);
}
function renderArchive(){
  if(!data)return;
  const catalog=archiveMode==='forms', list=$('archiveList');
  list.replaceChildren();
  $('formSource').hidden=!catalog;
  $('archiveTitle').textContent=catalog?'Katalog':'Archiv';
  $('archiveSub').textContent=catalog?'Spieleranzahl per Rechtsklick auf eine PDF-Form oder Klick auf das rote ! ergänzen.':
    'Rechtsklick auf eine Einheit zum Ändern des Datums. Die Änderung erscheint im Kalender.';
  const q=($('search').value||'').trim().toLowerCase(), filters=filterValues();
  $('filterHelp').hidden=!$('filters').children.length;
  const byDate=[...archive,...(catalog?looseForms:[])].sort((a,b)=>(Sessions.daysOf(data,b).at(-1)||'').localeCompare(Sessions.daysOf(data,a).at(-1)||'')||a.name.localeCompare(b.name,'de'));
  let n=0;
  const excluded=new Set(catalogData.removed);
  if(catalog&&!catalogSource&&!['pdf','missing'].includes($('formSource').value)){
    for(const form of catalogData.forms){
      if(!matchPage({name:''},form,q,filters))continue;
      appendOwnForm(list,form);n++;
    }
  }
  for(const unit of byDate){
    if(catalog&&$('formSource').value==='own')continue;
    if(catalogSource&&unit.id!==catalogSource)continue;
    const pages=unit.pages.filter(page=>(!catalog||$('formSource').value!=='missing'||page.players==null)&&(!catalog||!excluded.has(catalogKey(unit,page)))&&matchPage(unit,page,q,filters));
    if(!pages.length)continue;
    if(catalog){
      for(const page of pages){appendArchiveForm(list,unit,page);n++}
    }else{archiveUnit(list,unit,pages);n++}
  }
  $('hits').textContent=n+(catalog?n===1?' Trainingsform':' Trainingsformen':n===1?' Einheit':' Einheiten');
  if(!n)list.append(empty('Keine Treffer. Ändere die Suche oder importiere eine PDF.'));
}
function resetFilters(){
  catalogSource=null;$('formSource').value='all';
  $('search').value='';$('filters').replaceChildren();
}
$('resetFilters').onclick=()=>{resetFilters();renderArchive()};
$('addFilter').onclick=()=>{
  const row=node('div','filter-row');
  function select(name,options){
    const element=node('select');
    element.setAttribute('aria-label',name);
    for(const [key,text] of options){
      const o=node('option','',text);o.value=key;element.append(o);
    }
    element.value=options[0][0];return element;
  }
  const op=select('Verknüpfung',[['and','+ UND'],['or','O ODER'],['not','− NICHT']]);
  const key=select('Suchkriterium',[['name','Name'],['players','Spieleranzahl'],['category','Kategorie'],['rule','Regel']]);
  const value=node('input');value.placeholder='Suchwert';value.setAttribute('aria-label','Suchwert');
  row.append(op,key,value,button('Entfernen',()=>{row.remove();renderArchive()}));
  row.oninput=renderArchive;
  $('filters').append(row);
  renderArchive();
};
$('search').oninput=()=>{catalogSource=null;renderArchive()};
async function loadArchive(){
  [archive,looseForms]=await Promise.all([api('/api/archive'),api('/api/loose')]);
  renderArchive();renderRules();
}
async function importPdfs(input,day=''){
  if(!data)return;
  const files=[...input.files];
  if(!files.length)return;
  input.disabled=true;
  const ids=new Set(), newUnits=new Set(), errors=[];
  let added=0;
  try{
    for(const file of files){
      try{
        const r=await api('/api/import',{method:'POST',headers:{'X-Filename':encodeURIComponent(file.name)},body:file});
        ids.add(r.id);if(r.added){newUnits.add(r.id);added++}
      }catch(err){errors.push(file.name+' – '+err.message)}
    }
    await loadArchive();
    if(day){
      for(const unit of archive.filter(u=>ids.has(u.id))){
        // The calendar date overrides inference on initial calendar import.
        // Re-importing a known original adds a separate appointment.
        const days=newUnits.has(unit.id)?[]:Sessions.daysOf(data,unit);
        Sessions.datesFor(data,unit,[...days,day]);
      }
      await persist();
      renderCalendar();
    }else{resetFilters();renderArchive()}
    showStatus(added+' neue PDFs · '+(day?ids.size+' Einheiten am '+Sessions.dateLabel(day):files.length-errors.length-added+' bereits vorhanden'));
    if(errors.length)alert('Diese PDFs konnten nicht importiert werden.\n'+errors.join('\n'));
  }catch(err){showStatus(err.message)}
  finally{input.value='';input.disabled=false}
}
$('upload').onchange=()=>importPdfs($('upload'));
$('dayUpload').onchange=()=>importPdfs($('dayUpload'),selectedDay);

function openDay(day){
  if(!day||!/^\d{4}-\d{2}-\d{2}$/.test(day))return;
  selectedDay=day;currentMonth=day.slice(0,7);
  if(activeView==='calendar')renderCalendar();
  else nav('calendar');
}
function jumpMonth(step){
  const next=Sessions.moveMonth(currentMonth,step);
  if(next>='1900-01'&&next<='9999-12')openDay(next+'-01');
}
function calendarEntry(event){
  const {kind,unit}=event;
  const entry=node('article','event');
  const flag=node('small',kind==='pdf'?'dot-pdf':'dot-plan',kind==='pdf'?'Archiv':'Planer');
  entry.append(flag,node('h3','',event.title));
  if(kind==='pdf'){
    if(unitInfo(unit))entry.append(node('div','unit-info',unitInfo(unit)));
    entry.append(node('p','',unit.pages.length+(unit.pages.length===1?' Form':' Formen')+' · '+timeSummary(unit.pages)));
    entry.append(pdfLink('/original/'+unit.id,'PDF öffnen'));
    entry.append(button('In den Planer übernehmen',()=>addForms(unit.pages.map(p=>Sessions.page(unit.id,p)),true),'plain-link'));
    entry.append(button('Termin entfernen',()=>{
      if(!confirm('Nur diesen Kalendereintrag entfernen? Die PDF bleibt im Archiv.'))return;
      Sessions.datesFor(data,unit,Sessions.daysOf(data,unit).filter(day=>day!==event.day));
      const task=persist();renderCalendar();return task;
    },'plain-link danger'));
  }else{
    entry.append(node('p','',[unit.start?unit.start+' Uhr':'',timeSummary(unit.items)].filter(Boolean).join(' · ')));
    entry.append(node('small','',describeSteps(unit.items)));
    entry.append(button('Einheit öffnen',()=>switchPlan(unit),'plain-link'));
  }
  return entry;
}
function renderCalendar(){
  const events=Sessions.allEvents(data,archive), byDay=new Map();
  for(const entry of events){
    if(!byDay.has(entry.day))byDay.set(entry.day,[]);
    byDay.get(entry.day).push(entry);
  }
  const dated=[...byDay.keys()];
  const previous=dated.filter(d=>d<selectedDay).at(-1), next=dated.find(d=>d>selectedDay);
  $('lastSession').disabled=!previous;
  $('nextSession').disabled=!next;
  $('lastSession').onclick=()=>openDay(previous);
  $('nextSession').onclick=()=>openDay(next);
  $('monthLabel').textContent=Sessions.dateLabel(currentMonth+'-01',{month:'long',year:'numeric'});
  $('selectedDay').value=selectedDay;
  $('dayLabel').textContent=Sessions.dateLabel(selectedDay,{weekday:'long',day:'numeric',month:'long'});
  const grid=$('monthGrid');grid.replaceChildren();
  const today=Sessions.today();
  for(const day of Sessions.monthGrid(currentMonth)){
    const appointments=byDay.get(day)||[];
    const cell=button('',()=>openDay(day),'day-cell',Sessions.dateLabel(day)+' · '+appointments.length+' Termine');
    cell.setAttribute('aria-pressed',String(day===selectedDay));
    if(day===today)cell.setAttribute('aria-current','date');
    if(!day.startsWith(currentMonth))cell.classList.toggle('outside',true);
    cell.append(node('span','day-number',String(Number(day.slice(8)))));
    for(const entry of appointments.slice(0,2)){
      const chip=node('span','calendar-chip '+(entry.kind==='pdf'?'pdf-chip':'plan-chip'),
        (entry.start?entry.start+' ':'')+entry.title);
      chip.title=entry.title;
      cell.append(chip);
    }
    if(appointments.length>2)cell.append(node('small','','+'+(appointments.length-2)+' weitere'));
    grid.append(cell);
  }
  const list=$('dayList');list.replaceChildren();
  const dayEvents=byDay.get(selectedDay)||[];
  for(const e of dayEvents)list.append(calendarEntry(e));
  if(!dayEvents.length)list.append(empty('Keine Einheit an diesem Tag.'));
}
$('prevMonth').onclick=()=>jumpMonth(-1);
$('nextMonth').onclick=()=>jumpMonth(1);
$('selectedDay').onchange=()=>{
  const day=$('selectedDay').value;
  if(day&&day>='1900-01-01')openDay(day);
  else $('selectedDay').value=selectedDay;
};
$('calendarToday').onclick=()=>openDay(Sessions.today());
$('planToday').onclick=()=>newPlan(selectedDay);

// Display an inline marker without changing the existing label or grid layout.
// A blank value remains optional unless the action itself requires it.
const fieldSelector='input,textarea,select';
function flagEmpty(field){
  if(!field||!field.tagName||!['INPUT','TEXTAREA','SELECT'].includes(field.tagName.toUpperCase()))return;
  const excluded=['checkbox','color','range','radio','file','button','hidden','submit','reset'];
  const missing=field.dataset?.optional!=='true'&&!field.disabled&&!field.readOnly&&!excluded.includes(field.type)&&
    (String(field.value??'').trim()===''||field.validity?.badInput===true);
  field.classList.toggle('needs-entry',missing);
  if(missing)field.setAttribute('aria-description','Noch nicht ausgefüllt');
  else if(field.getAttribute?.('aria-description')==='Noch nicht ausgefüllt')field.removeAttribute('aria-description');
}
function markFields(){
  document.querySelectorAll(fieldSelector).forEach(flagEmpty);
}
document.addEventListener('input',e=>flagEmpty(e.target));
document.addEventListener('change',e=>flagEmpty(e.target));
if(typeof MutationObserver!=='undefined'){
  let queued=false;
  const observer=new MutationObserver(records=>{
    if(queued||records.every(r=>r.target.namespaceURI===NS))return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;markFields()});
  });
  observer.observe(document.body,{childList:true,subtree:true});
}

async function startStudio(){
  setupPanel();fresh();
  try{
    const [plan,designs,documents,collection,loose]=await Promise.all([api('/api/planning'),api('/api/designs'),api('/api/archive'),api('/api/catalog'),api('/api/loose')]);
    catalogData=collection;
    data=plan;archive=documents;looseForms=loose;saved=designs;
    working=data.sessions.find(v=>v.id===data.current)||Sessions.blank();
    designsReady=true;
    renderSaved();renderArchive();renderRules();badge();markFields();
    if(data.current)$('saveState').textContent='Lokal gespeichert';
  }catch(err){
    warning('Die lokalen Daten konnten nicht geladen werden. '+err.message,false);
  }
}
startStudio();
