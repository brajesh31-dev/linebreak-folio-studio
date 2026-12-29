export const STUDIES=Object.freeze({
  cadence:Object.freeze([5,3,4,6,2,5,3,4,2,6,3,5]),
  interval:Object.freeze([2,7,3,3,6,2,5,7,2,4,3,6]),
  field:Object.freeze([6,6,2,2,5,4,7,3,2,5,4,3]),
  register:Object.freeze([3,2,7,4,3,5,2,6,4,2,7,3])
});
export const DEFAULT=Object.freeze({study:"cadence",measure:12});
export function normalize(s){
  const study=Object.hasOwn(STUDIES,s.study)?s.study:DEFAULT.study;
  const n=Number(s.measure);
  const measure=Number.isFinite(n)?Math.max(8,Math.min(30,Math.round(n))):12;
  return {study,measure};
}
function row(words,start,end,measure){
  const used=words.slice(start,end).reduce((a,b)=>a+b,0)+end-start-1;
  return {start,end,used,unused:measure-used};
}
export function greedy(words,measure){
  const rows=[];
  for(let i=0;i<words.length;){
    let j=i+1;
    while(j<words.length&&row(words,i,j+1,measure).unused>=0)j++;
    rows.push(row(words,i,j,measure));
    i=j;
  }
  return rows;
}
export function optimal(words,measure){
  const n=words.length, best=Array(n+1).fill(null);
  best[n]={cost:0,rows:[]};
  for(let i=n-1;i>=0;i--){
    for(let j=i+1;j<=n;j++){
      const r=row(words,i,j,measure);
      if(r.unused<0)break;
      const cost=(j===n?0:r.unused**2)+best[j].cost;
      if(!best[i]||cost<best[i].cost||cost===best[i].cost&&j>best[i].rows[0].end){
        best[i]={cost,rows:[r,...best[j].rows]};
      }
    }
  }
  return best[0].rows;
}
export function score(rows){
  return rows.slice(0,-1).reduce((a,r)=>a+r.unused**2,0);
}
export function layout(state){
  const s=normalize(state),words=STUDIES[s.study];
  const a=greedy(words,s.measure),b=optimal(words,s.measure);
  return {state:s,words,greedy:a,optimal:b,greedyCost:score(a),optimalCost:score(b)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return {
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(s){
      const next=normalize(s);
      if(next.study===current.study&&next.measure===current.measure)return false;
      past=[...past,current].slice(-30);
      current=next;
      return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){current=normalize(DEFAULT);past=[];}
  };
}
