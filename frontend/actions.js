'use strict';
// A ball here is a stream of actions, independent of the ball symbols in the inventory.
// Store membership, not the calculated number. Removing an arrow closes only its own gap.
const BallActions=(()=>{
  const palette=['#87e9fc','#ffda7a','#d5b1ff','#adf6a4','#ff9da8','#f4f6fb'];
  const names=['Türkis','Gelb','Violett','Grün','Rosa','Weiß'];
  const label=i=>'Ball '+String.fromCharCode(65+i);
  const isAction=type=>type==='pass'||type==='dribble';
  function validCount(value){
    return Number.isInteger(value)&&value>=1&&value<=palette.length?value:1;
  }
  function assign(o,ball){
    if(!isAction(o.type))return;
    if(ball>0)o.actionBall=ball;
    else delete o.actionBall; // Single-ball designs retain their original format.
  }
  function distribute(objects,count){
    let next=0;
    for(const o of objects){
      if(isAction(o.type))assign(o,next++%count);
    }
  }
  function index(objects,count){
    const groups=Array.from({length:count},()=>[]);
    const actions=objects.map((o,i)=>{
      if(!isAction(o.type))return null;
      const key=o.actionBall;
      const ball=Number.isInteger(key)&&key>0&&key<count?key:0;
      const number=groups[ball].push(i);
      return {ball,number};
    });
    return {groups,actions};
  }
  function next(groups,manual){
    // After an edit, complete the earliest unfinished step before starting the next.
    const ball=Number.isInteger(manual)&&groups[manual]?manual:
      groups.reduce((best,g,i)=>g.length<groups[best].length?i:best,0);
    return {ball,number:groups[ball].length+1};
  }
  function move(objects,slots,from,to){
    // Leave all other balls, runs and non-route objects at their exact indices.
    const ordered=slots.map(i=>objects[i]);
    const [item]=ordered.splice(from-1,1);
    ordered.splice(to-1,0,item);
    slots.forEach((i,k)=>{objects[i]=ordered[k]});
    return slots[to-1];
  }
  return {palette,names,label,isAction,validCount,assign,distribute,index,next,move};
})();
