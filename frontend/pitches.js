'use strict';
// Coordinates are fractions of the bounding rectangle. With a half pitch
// the original goal line is below the halfway line, which is at the top.
const Pitches = (() => {
  const boxWidth=7.32+2*16.5;
  const ends=['top','bottom'], sides=['left','right'];
  const presets={
    full:{name:'Ganzes Feld',w:68,h:105,goals:ends,layout:'full'},
    half:{name:'Halbes Feld',w:68,h:52.5,goals:ends,layout:'half'},
    across:{name:'Halbes Feld (quer)',w:68,h:52.5,goals:sides,layout:'half'},
    acrossNarrow:{name:'Halbes Feld quer (schmal)',w:68,h:52.5-16.5,goals:sides,layout:'band'},
    narrow:{name:'Halbes Feld (schmal)',w:boxWidth,h:52.5,goals:ends,layout:'half'},
    double:{name:'Doppelter 16er (Stirnseiten)',w:boxWidth,h:33,goals:ends,layout:'double'},
    doubleAcross:{name:'Doppelter 16er (Seitenkanten)',w:boxWidth,h:33,goals:sides,layout:'double'}
  };
  function setup(value={}){
    const key=Object.prototype.hasOwnProperty.call(presets,value.key)?value.key:'custom';
    return {key,markings:value.markings!==false};
  }
  function markingScale(b,layout){
    // Retain full-size markings on normal training fields. On unusually small
    // custom dimensions shrink all markings together, including the arcs.
    const minDepth=layout==='full'?60:layout==='double'?33:30;
    return Math.min(1,b.metresX/boxWidth,b.metresY/minDepth);
  }
  function edges(b,poly,shape,settings) {
    if(shape==='none'||shape==='free')return [];
    const result=[];
    function edge(key,name,a,z,inward){
      const dx=(z[0]-a[0])*b.metresX,dy=(z[1]-a[1])*b.metresY;
      const length=Math.hypot(dx,dy);
      if(length<.0001)return;
      const angle=Geometry.degrees(Math.round((Math.atan2(dy,dx)*180/Math.PI+inward)/45)*45);
      result.push({key,name,a,z,angle,length});
    }
    const p=poly;
    edge('top','Oben',p[0],p[1],90);
    if(shape==='hex'){
      edge('bottom','Unten',p[4],p[3],-90);
      edge('leftTop','Links oben',p[0],p[5],-90);
      edge('leftBase','Links unten',p[5],p[4],-90);
      edge('rightTop','Rechts oben',p[1],p[2],90);
      edge('rightBase','Rechts unten',p[2],p[3],90);
    }else{
      edge('bottom','Unten',p[3],p[2],-90);
      edge('left','Links',p[0],p[3],-90);
      edge('right','Rechts',p[1],p[2],90);
    }
    return result;
  }

  function row(items,key){
    return items.filter(o=>o.side===key && Equipment.isGoal(o.type));
  }
  function typeFor(goals) {
    const first=goals[0];
    if(!first)return 'none';
    return goals.every(o=>o.type===first.type&&Equipment.width(o)===Equipment.width(first))?
      first.type:'mixed';
  }
  function make(edge,type,count,miniWidth=Equipment.miniDefault) {
    return Array.from({length:count},()=>Equipment.create(type,
      {x:0,y:0,side:edge.key,mouth:true,angle:edge.angle},miniWidth));
  }
  function needed(goals){
    return goals.reduce((s,o)=>s+Equipment.width(o),0);
  }
  function conflict(items,edges){
    return edges.find(edge=>needed(row(items,edge.key))>edge.length+1e-8);
  }
  function arrange(items,edges) {
    for(const edge of edges){
      const group=row(items,edge.key);
      if(!group.length)continue;
      // All clearances are equal, including both outer margins.
      const gap=(edge.length-needed(group))/(group.length+1);
      let offset=gap;
      group.forEach((o,i)=>{
        const w=Equipment.width(o);
        // Keep the preview in-bounds while a dimension is being typed.
        const t=gap<-.00001?(i+.5)/group.length:(offset+w/2)/edge.length;
        o.x=edge.a[0]+(edge.z[0]-edge.a[0])*t;
        o.y=edge.a[1]+(edge.z[1]-edge.a[1])*t;
        o.angle=edge.angle;
        offset+=w+gap;
      });
    }
  }

  function markings(parent,b,settings,el){
    const preset=presets[settings.key];
    if(!preset||!settings.markings)return;
    const mode=preset.layout, factor=markingScale(b,mode);
    const step=factor*b.scale;
    const g=el('g',{'pointer-events':'none','data-pitch':settings.key,
      stroke:'#f7fffa','stroke-opacity':.95,'stroke-width':Math.max(.63,Equipment.lineWidth(b)*.60),
      fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},parent);
    const mid=b.x+b.w/2, bottom=b.y+b.h, r=9.15*step;
    const path=d=>el('path',{d},g);
    const dot=(x,y)=>el('circle',{cx:x,cy:y,r:Math.max(1.1,Math.min(3.1,step*.22)),stroke:'none',fill:'#fff'},g);
    function area(y,sign) {
      function box(width,depth){
        const x=mid-width*step/2;
        const y2=y+sign*depth*step;
        if(Math.abs(b.w-width*step)<.001)path('M'+x+' '+y2+'H'+(x+width*step));
        else path('M'+x+' '+y+'V'+y2+'H'+(x+width*step)+'V'+y);
      }
      box(boxWidth,16.5);
      box(7.32+11,5.5);
      dot(mid,y+sign*11*step);
      const endY=y+sign*16.5*step;
      const halfChord=Math.sqrt(9.15**2-5.5**2)*step;
      path('M'+(mid-halfChord)+' '+endY+'A'+r+' '+r+' 0 0 '+(sign<0?1:0)+' '+(mid+halfChord)+' '+endY);
      if(settings.key!=='narrow' && mode!=='double'){
        for(const dir of [1,-1]){
          const x=dir===1?b.x:b.x+b.w;
          path('M'+(x+dir*step)+' '+y+'A'+step+' '+step+' 0 0 '+(dir*sign>0?1:0)+' '+x+' '+(y+sign*step));
        }
      }
    }
    if(mode==='band'){
      // The top edge is the halfway line. The line through the front of the
      // penalty area is the entire bottom boundary. Only its arc is in play.
      const chord=Math.sqrt(9.15**2-5.5**2)*step;
      path('M'+(mid-chord)+' '+bottom+'A'+r+' '+r+' 0 0 1 '+(mid+chord)+' '+bottom);
    }else area(bottom,-1);
    if(mode==='full'){
      area(b.y,1);
      const y=b.y+b.h/2;
      path('M'+b.x+' '+y+'H'+(b.x+b.w));
      el('circle',{cx:mid,cy:y,r},g);dot(mid,y);
    }else if(mode==='half'||mode==='band'){
      path('M'+(mid-r)+' '+b.y+'A'+r+' '+r+' 0 0 0 '+(mid+r)+' '+b.y);
      dot(mid,b.y);
    }
  }
  // Use the very same dimensions and reduction factor as markings().
  // Stable names let a saved cut follow the markings if dimensions change.
  function anchors(b,settings){
    const preset=presets[settings.key];
    if(!preset)return [];
    const mode=preset.layout, factor=markingScale(b,mode);
    const sx=factor/b.metresX, sy=factor/b.metresY, points=[];
    const put=(key,x,y)=>{
      if(x>=-1e-8&&x<=1+1e-8&&y>=-1e-8&&y<=1+1e-8)
        points.push({key,x:Math.max(0,Math.min(1,x)),y:Math.max(0,Math.min(1,y))});
    };
    const pair=(key,x,y)=>{put(key+'L',.5-x*sx,y);put(key+'R',.5+x*sx,y)};
    const chord=Math.sqrt(9.15**2-5.5**2);
    for(const y of [0,1]){
      put('left'+y,0,y);put('right'+y,1,y);put('centre'+y,.5,y);
    }
    function penalty(y,dir,label){
      const offset=m=>y+dir*m*sy;
      for(const [name,halfWidth,depth] of [['16',boxWidth/2,16.5],['5',9.16,5.5]]){
        pair(label+name+'base',halfWidth,y);
        pair(label+name,halfWidth,offset(depth));
        put(label+name+'mid',.5,offset(depth));
      }
      pair(label+'post',3.66,y);
      put(label+'spot',.5,offset(11));
      pair(label+'arc',chord,offset(16.5));
      put(label+'peak',.5,offset(20.15));
      if(settings.key!=='narrow'&&mode!=='double'){
        put(label+'cornerL',sx,y);put(label+'cornerR',1-sx,y);
        put(label+'touchL',0,offset(1));put(label+'touchR',1,offset(1));
      }
    }
    if(mode==='band'){
      pair('bottom16',boxWidth/2,1);pair('bottomarc',chord,1);put('bottompeak',.5,1-3.65*sy);
    }else penalty(1,-1,'bottom');
    if(mode==='full')penalty(0,1,'top');
    if(mode!=='double'){
      const y=mode==='full'?.5:0;
      put('halfL',0,y);put('halfR',1,y);put('centre',.5,y);
      pair('circle',9.15,y);
      put('circleN',.5,y-9.15*sy);put('circleS',.5,y+9.15*sy);
    }
    return points;
  }

  return {anchors,presets,setup,edges,row,typeFor,make,needed,conflict,arrange,markings};
})();
