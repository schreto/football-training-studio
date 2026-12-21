'use strict';
// Drawing coordinates are stored as fractions of the field's bounding box.
// Compute angles and distances in metres, with positive y pointing upwards.
const Geometry = (() => {
  function box(shape, width, depth, top) {
    const metresX = shape === 'trap' ? Math.max(top, width) : width;
    const metresY = shape === 'square' ? width : depth;
    const scale = Math.min(690 / metresX, 440 / metresY);
    const w = metresX * scale, h = metresY * scale;
    return {x:(900-w)/2, y:(600-h)/2, w, h, metresX, metresY, scale};
  }

  const degrees = value => ((value % 360) + 360) % 360;
  function metrics(o, b) {
    const dx = (o.x2-o.x)*b.metresX, dy = (o.y-o.y2)*b.metresY;
    return {length: Math.hypot(dx,dy), angle: degrees(Math.atan2(dy,dx)*180/Math.PI)};
  }

  function align(o,b,length,angle) {
    const rad = degrees(angle)*Math.PI/180;
    return {...o, x2:o.x+length*Math.cos(rad)/b.metresX, y2:o.y-length*Math.sin(rad)/b.metresY};
  }

  function polygon(shape,b,width,top,base) {
    const topPart = shape==='trap' ? top/b.metresX : Math.min(1,base/b.metresX);
    const bottomPart = shape==='trap' ? width/b.metresX : topPart;
    const corners = [
      [(1-topPart)/2,0], [(1+topPart)/2,0],
      [(1+bottomPart)/2,1], [(1-bottomPart)/2,1]
    ];
    if (shape==='trap') return corners;
    if (shape==='hex') return [corners[0],corners[1],[1,.5],corners[2],corners[3],[0,.5]];
    return [[0,0],[1,0],[1,1],[0,1]];
  }

  // Intersect a boundary with the real polygon, including the two hexagon tips.
  function divider(poly,vertical,at) {
    const axis = vertical ? 0 : 1, hits = [];
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length];
      if (at<Math.min(a[axis],b[axis]) || at>=Math.max(a[axis],b[axis])) return;
      const t=(at-a[axis])/(b[axis]-a[axis]);
      hits.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    });
    return hits;
  }

  function shares(n,prior) {
    const valid=Array.isArray(prior) && prior.length===n && prior.every(x=>Number.isFinite(x) && x>0);
    if(!valid) return Array(n).fill(1/n);
    const total=prior.reduce((a,b)=>a+b,0);
    if(Math.abs(1-total)<1e-12)return prior.slice();
    return prior.map(x=>x/total);
  }

  // Allocate from the first zone onward. Earlier sizes remain fixed if possible.
  function resizeZone(values,i,fraction) {
    if (!(fraction>0 && fraction<1) || values.length<2) return null;
    const next=values.slice();
    let adjust=values.map((_,j)=>j).filter(j=>j>i);
    if(!adjust.length) adjust=[i-1];
    let pool=values[i]+adjust.reduce((s,j)=>s+values[j],0);
    if(fraction>=pool-1e-10){
      adjust=values.map((_,j)=>j).filter(j=>j!==i);
      pool=1;
    }
    const scale=(pool-fraction)/(pool-values[i]);
    for(const j of adjust) next[j]*=scale;
    next[i]=fraction;
    return next;
  }

  function slideDivider(values,i,fraction,minimum) {
    const next=values.slice();
    const left=values.slice(0,i).reduce((a,b)=>a+b,0);
    const span=values[i]+values[i+1];
    const gap=Math.min(minimum,span/3,values[i],values[i+1]);
    next[i]=Math.max(gap,Math.min(span-gap,fraction-left));
    next[i+1]=span-next[i];
    return next;
  }

  return {box, degrees, metrics, align, polygon, divider, shares, resizeZone, slideDivider};
})();

// A Red Zone keeps its original two-corner storage for older designs.
// Local coordinates are measured in metres so rotation stays true on a non-square pitch.
const RedZone=(()=>{
  const rect=[[0,0],[1,0],[1,1],[0,1]];
  function metrics(o,b){
    const w=Math.abs(o.x2-o.x)*b.metresX,h=Math.abs(o.y2-o.y)*b.metresY;
    const cx=(o.x2+o.x)*b.metresX/2,cy=(o.y2+o.y)*b.metresY/2;
    const angle=o.angle||0, a=angle*Math.PI/180, c=Math.cos(a),s=Math.sin(a);
    const local=(x,y)=>[x*c-y*s,x*s+y*c];
    const world=(x,y)=>[cx+x*c+y*s,cy-x*s+y*c];
    const shape=o.redPoints||rect;
    const points=shape.map(([x,y])=>{
      const [u,v]=world((x-.5)*w,(y-.5)*h);
      return [u/b.metresX,v/b.metresY];
    });
    return {w,h,cx,cy,angle,shape,points,local,world};
  }
  function resize(o,b,w,h,angle,cx,cy){
    return {...o,x:(cx-w/2)/b.metresX,y:(cy-h/2)/b.metresY,
      x2:(cx+w/2)/b.metresX,y2:(cy+h/2)/b.metresY,angle:Geometry.degrees(angle)};
  }
  function adjust(o,b,idx,dx,dy){
    const m=metrics(o,b), [u,v]=m.local(dx*b.metresX,dy*b.metresY);
    const threshold=.01;
    if(!o.freeCorners){
      const [x,y]=rect[idx];
      const w=Math.max(threshold,m.w+(x?u:-u));
      const h=Math.max(threshold,m.h+(y?v:-v));
      const center=m.world((x-.5)*(w-m.w),(y-.5)*(h-m.h));
      return resize(o,b,w,h,m.angle,...center);
    }
    const p=m.shape.map(([x,y])=>[(x-.5)*m.w,(y-.5)*m.h]);
    p[idx][0]+=u;p[idx][1]+=v;
    // Keep a simple convex quadrilateral when reshaping an individual corner.
    for(let i=0;i<4;i++){
      const a=p[i],q=p[(i+1)%4],z=p[(i+2)%4];
      if((q[0]-a[0])*(z[1]-q[1])-(q[1]-a[1])*(z[0]-q[0])<=1e-6)return null;
    }
    const xx=p.map(t=>t[0]),yy=p.map(t=>t[1]),left=Math.min(...xx),top=Math.min(...yy);
    const w=Math.max(...xx)-left,h=Math.max(...yy)-top;
    if(w<threshold||h<threshold)return null;
    const next=resize(o,b,w,h,m.angle,...m.world(left+w/2,top+h/2));
    next.redPoints=p.map(([x,y])=>[(x-left)/w,(y-top)/h]);
    return next;
  }
  return {metrics,resize,adjust};
})();
