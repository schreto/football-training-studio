'use strict';
// The inventory is always derived from the objects on the pitch.
const Equipment = (() => {
  const labels = {
    ball:'Ball', cone:'Hütchen', poleUp:'Stange stehend', poleFlat:'Stange liegend',
    ring:'Ring', mini:'1,2m-Tor', goal3:'3m-Tor', goal5:'5m-Tor', goal7:'7,32m-Tor'
  };
  const colors = {cone:'#ffb33e', poleUp:'#ffe052', poleFlat:'#ffe052', ring:'#60e6ff'};
  const miniDefault = 1.2;
  const miniSizes = Array.from({length:11}, (_,i)=>(100+5*i)/100);
  const isPole = type => type==='poleUp' || type==='poleFlat';
  const isGoal = type => ['goal','goal7','goal5','goal3','mini'].includes(type);
  const isMaterial = type => type==='goal' || type==='depot' || Object.prototype.hasOwnProperty.call(labels,type);
  const metres = n => n.toLocaleString('de-DE',{maximumFractionDigits:2})+' m';
  const rotation = o => ((Math.round((o.angle||0)/45)*45)%360+360)%360;
  function width(o) {
    if(o.type==='goal7')return 7.32;
    if(o.type==='goal3')return 3;
    if(o.type==='goal5')return 5;
    if(o.type==='mini' && Number.isFinite(o.widthM) && o.widthM>0)return o.widthM;
    return null;
  }

  function create(type,point,miniWidth=miniDefault) {
    const o={type,...point};
    if(colors[type])o.color=colors[type];
    if(type==='mini')o.widthM=miniWidth;
    return o;
  }

  function label(o) {
    if(o.type==='depot')return 'Balldepot';
    if(o.type==='mini'&&width(o)===miniDefault)return labels.mini;
    if(o.type==='goal')return 'Tor (Größe offen)';
    if(o.type==='mini')return 'Mini-Tor ('+(width(o)?metres(width(o)):'Breite offen')+')';
    return labels[o.type];
  }

  function inventory(items) {
    const counts=new Map();
    const mini=new Map();
    for(const o of items){
      if(!isMaterial(o.type))continue;
      counts.set(o.type,(counts.get(o.type)||0)+1);
      if(o.type==='mini'){
        const m=width(o);
        mini.set(m,(mini.get(m)||0)+1);
      }
    }
    const lines=[];
    function add(n,name){if(n)lines.push({count:n,name})}
    for(const type of ['goal7','goal5','goal3','mini','goal','ball','depot','cone','poleUp','poleFlat','ring']){
      if(type==='mini'){
        for(const m of [...mini.keys()].sort((a,b)=>(a??Infinity)-(b??Infinity))){
          add(mini.get(m),label({type,widthM:m}));
        }
      }else add(counts.get(type),label({type}));
    }
    return {counts,lines};
  }

  function goalMetrics(o,scale) {
    const m=width(o);
    // Goals drawn in 1.3 and earlier used screen units and had no physical width.
    // Preserve their outline until the coach explicitly chooses a size.
    if(!m){
      const span=(o.type==='goal'?44:24)*(o.size||1);
      return {span,depth:span*.45,stroke:5};
    }
    const span=m*scale;
    return {span,depth:span*(o.type==='mini' ? .49 : .31),stroke:Math.max(1.35,Math.min(5.2,.30*scale,span*.24))};
  }
  function scaleFor(b){
    // Retain a visible minimum even on a full-size pitch.
    return Math.max(.54,Math.min(1.75,Math.pow(b.scale/22,.53)));
  }
  function lineWidth(b){
    return Math.max(.85,Math.min(3.75,.165*b.scale));
  }
  function extent(o,b){
    if(isGoal(o.type)){
      const {span,depth,stroke}=goalMetrics(o,b.scale);
      const angle=rotation(o)*Math.PI/180, c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
      const pad=stroke+10;
      const front=o.mouth?depth:depth/2;
      return [front*c+span*s/2+pad,span*c/2+front*s+pad];
    }
    const r=(o.type==='depot'?20:o.type==='poleFlat'?16:14)*(o.size||1)*scaleFor(b)+6;
    return [r,r];
  }

  // Icons and placed objects use the same symbols. A transparent centre lets
  // a coach grab even a hollow ring, a narrow pole or the opening of a goal.
  function draw(o,parent,b,el,icon=false) {
    const type=o.type, s=icon?1:(o.size||1)*scaleFor(b), color=o.color||colors[type];
    const make=(tag,attrs)=>el(tag,attrs,parent);
    if(!icon)make('title',{}).textContent=label(o);
    if(isGoal(type)){
      const {span,depth,stroke}=icon
        ? {span:type==='goal7'?18:type==='goal5'?15:type==='goal3'?12:9,depth:type==='goal7'?8:6,stroke:2.5}
        : goalMetrics(o,b.scale);
      const w=depth/2,h=span/2;
      // The posts of a side goal sit exactly on the line. Its net is outside.
      const transform='rotate('+rotation(o)+')'+(o.mouth?' translate('+(-w)+' 0)':'');
      const d='M'+w+' '+(-h)+'H'+(-w)+'V'+h+'H'+w;
      if(!icon){
        const pw=Math.max(22,depth+10),ph=Math.max(22,span+9);
        make('rect',{x:-pw/2,y:-ph/2,width:pw,height:ph,fill:'transparent',transform,'pointer-events':'all'});
      }
      const path={d,fill:'none',transform,'stroke-linejoin':'round','stroke-linecap':'square'};
      if(icon || width(o))make('path',{...path,stroke:'#e1f3eb','stroke-width':stroke+(icon?2:Math.min(1.5,stroke*.6))});
      make('path',{...path,stroke:'#101719','stroke-width':stroke});
      return;
    }
    if(!icon)make('circle',{r:Math.max(13,(type==='poleFlat'?16:12)*s),fill:'transparent','pointer-events':'all'});
    if(type==='depot'){
      const basket=make('g',{transform:'scale('+s+')'});
      for(const [x,y] of [[0,-8],[-7,-2],[7,-2]]){
        el('circle',{cx:x,cy:y,r:5.7,fill:'white',stroke:'#142b23','stroke-width':1.5},basket);
      }
      el('path',{d:'M-14 0H14L10 12H-10Z',fill:'#142b23',stroke:'#fff','stroke-width':1.5,'stroke-linejoin':'round'},basket);
      el('path',{d:'M-7 3L-6 9M0 3V9M7 3L6 9',stroke:'#c8e1da','stroke-width':1.5},basket);
    }else if(type==='ball'){
      make('circle',{r:icon?6:5*s,fill:'#fff',stroke:'#111','stroke-width':1.2*s});
    }else if(type==='cone'){
      make('path',{d:'M0 '+(-10*s)+'L'+9*s+' '+8*s+'H'+(-9*s)+'Z',fill:color,stroke:'#152a24','stroke-width':1.2*s});
    }else if(type==='ring'){
      const ring={r:(icon?7.5:11)*s,fill:'none'};
      make('circle',{...ring,stroke:'#102c28','stroke-width':(icon?4.8:5.8)*s});
      make('circle',{...ring,stroke:color,'stroke-width':(icon?2.75:3.5)*s});
    }else if(isPole(type)){
      const flat=type==='poleFlat';
      const mark={
        d:flat?'M0 -13V13M-4 -13H4M-4 13H4':'M-6 -6L6 6M-6 6L6 -6',
        transform:'rotate('+(flat?(o.angle||0):0)+') scale('+(icon&&flat ? .68 : s)+')',
        fill:'none','stroke-linecap':'round'
      };
      make('path',{...mark,stroke:'#142b23','stroke-width':5.75});
      make('path',{...mark,stroke:color,'stroke-width':3.5});
    }
  }
  return {labels,colors,scaleFor,lineWidth,miniDefault,miniSizes,isPole,isGoal,isMaterial,metres,rotation,
          width,create,label,inventory,extent,draw};
})();
