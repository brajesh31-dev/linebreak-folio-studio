import assert from "node:assert/strict";
import{test}from "node:test";
import{STUDIES,layout,greedy,optimal,score,createHistory,DEFAULT}from "../site/model.mjs";
// Enumerate every possible break-bit mask, then sort by total cost and latest first break.
function oracle(a,m){
  const results=[];
  for(let mask=0;mask<2**(a.length-1);mask++){
    const cuts=[];
    for(let i=1;i<a.length;i++)if(mask&(1<<(i-1)))cuts.push(i);
    cuts.push(a.length);
    let start=0,total=0,ok=true;
    for(const end of cuts){
      let used=-1;
      for(let k=start;k<end;k++)used+=a[k]+1;
      if(used>m){ok=false;break;}
      if(end!==a.length)total+=(m-used)**2;
      start=end;
    }
    if(ok)results.push({cuts,total});
  }
  results.sort((x,y)=>{
    if(x.total!==y.total)return x.total-y.total;
    for(let i=0;i<Math.min(x.cuts.length,y.cuts.length);i++){
      if(x.cuts[i]!==y.cuts[i])return y.cuts[i]-x.cuts[i];
    }
    return 0;
  });
  return results[0];
}
function verify(words,m){
  const g=greedy(words,m),o=optimal(words,m),exp=oracle(words,m);
  assert.deepEqual(o.map(r=>r.end),exp.cuts);
  assert.equal(score(o),exp.total);
  assert.ok(score(g)>=score(o));
  for(const rs of [g,o]){
    const all=[];
    for(const r of rs){
      assert.equal(r.used+r.unused,m);
      assert.ok(r.unused>=0);
      for(let i=r.start;i<r.end;i++)all.push(i);
    }
    assert.deepEqual(all,words.map((_,i)=>i));
  }
}
test("every curated measure and exact independent partition oracle",()=>{
  for(const a of Object.values(STUDIES))for(let m=8;m<=30;m++)verify(a,m);
  for(const a of [[1],[7,1],[2,2,2,2],[1,1,1,1,1,1]])
    for(let m=8;m<=30;m++)verify(a,m);
});
test("state bounds and reversible transactions",()=>{
  assert.deepEqual(layout({study:"bad",measure:999}).state,{study:"cadence",measure:30});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);
  assert.equal(h.apply({study:"field",measure:9}),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.undo(),false);
  h.apply({study:"register",measure:24});h.reset();
  assert.deepEqual(h.current,DEFAULT);assert.equal(h.canUndo,false);
});
