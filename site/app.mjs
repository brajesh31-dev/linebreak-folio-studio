import{STUDIES,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const study=query.get("study");
const initial={...DEFAULT,study:Object.hasOwn(STUDIES,study)?study:DEFAULT.study};
const history=createHistory(initial);
const studyInput=$("study"),measure=$("measure");
function draft(){return normalize({study:studyInput.value,measure:measure.value});}
function reportDraft(){
  const s=draft(),now=history.current;
  $("draft-measure").textContent=String(s.measure);
  $("draft-status").textContent=s.study===now.study&&s.measure===now.measure?
    "Applied settings":"Draft differs from applied settings";
}
function makeRows(target,rows,words,m){
  const out=$(target);out.replaceChildren();
  for(const r of rows){
    const li=document.createElement("li");
    li.dataset.start=String(r.start);li.dataset.end=String(r.end);
    li.dataset.used=String(r.used);li.dataset.unused=String(r.unused);
    const info=document.createElement("p");
    info.textContent="Tokens "+(r.start+1)+"–"+r.end+" · "+r.used+" used · "+r.unused+" spare";
    const strip=document.createElement("div");
    strip.className="strip";strip.setAttribute("aria-hidden","true");
    strip.style.gridTemplateColumns="repeat("+m+", minmax(0,1fr))";
    let col=1;
    for(let i=r.start;i<r.end;i++){
      const bar=document.createElement("span");bar.className="token";
      bar.style.gridColumn=col+" / span "+words[i];
      bar.dataset.token=String(i);bar.dataset.length=String(words[i]);
      strip.append(bar);col+=words[i]+1;
    }
    li.append(info,strip);out.append(li);
  }
}
function paint(){
  const l=layout(history.current);
  $("applied").textContent=l.state.study+" / "+l.state.measure+" units";
  $("greedy-cost").textContent=String(l.greedyCost);
  $("optimal-cost").textContent=String(l.optimalCost);
  $("gain").textContent=String(l.greedyCost-l.optimalCost);
  $("token-list").textContent=l.words.join(" · ");
  makeRows("greedy",l.greedy,l.words,l.state.measure);
  makeRows("optimal",l.optimal,l.words,l.state.measure);
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;studyInput.value=s.study;measure.value=String(s.measure);
  reportDraft();paint();
}
studyInput.addEventListener("change",reportDraft);
measure.addEventListener("input",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
