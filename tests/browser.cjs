const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/linebreak-folio-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const ends=async(id,x)=>assert.deepEqual(
    await l(id).locator("li").evaluateAll(es=>es.map(e=>Number(e.dataset.end))),x);
  await text("applied","cadence / 12 units");
  await text("greedy-cost",39);await text("optimal-cost",31);await text("gain",8);
  await ends("greedy",[2,4,7,9,11,12]);await ends("optimal",[2,4,6,9,11,12]);
  const geometry=await page.locator("#optimal li").evaluateAll(rows=>rows.map(row=>{
    const strip=row.querySelector(".strip"),pr=strip.getBoundingClientRect();
    const interior=strip.clientWidth;
    const tokens=[...strip.children].map(e=>{
      const r=e.getBoundingClientRect();
      return {width:r.width,expected:Number(e.dataset.length)*interior/12,
        start:r.left-pr.left,index:Number(e.dataset.token)};
    });
    return {tokens,used:Number(row.dataset.used),unused:Number(row.dataset.unused)};
  }));
  for(const r of geometry){
    assert.equal(r.used+r.unused,12);
    assert.ok(r.tokens.every(t=>t.width>0&&Math.abs(t.width-t.expected)<1));
    assert.ok(r.tokens.every((t,i)=>i===0||t.start>r.tokens[i-1].start));
  }
  assert.deepEqual(geometry.flatMap(r=>r.tokens.map(t=>t.index)),
    Array.from({length:12},(_,i)=>i));
  await l("measure").focus();await page.keyboard.press("Home");
  await text("draft-measure",8);await text("applied","cadence / 12 units");
  await text("draft-status","Draft differs from applied settings");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("greedy-cost",78);await text("optimal-cost",68);
  await ends("greedy",[1,3,4,6,8,9,10,11,12]);
  await ends("optimal",[1,3,4,6,7,9,10,11,12]);
  await l("undo").click();await text("applied","cadence / 12 units");
  assert.equal(await l("undo").isDisabled(),true);
  await l("study").selectOption("interval");
  await l("measure").focus();await page.keyboard.press("End");
  await text("draft-measure",30);await l("apply").click();
  await text("applied","interval / 30 units");
  await l("reset").click();await text("applied","cadence / 12 units");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=register"]').click();
  await text("applied","register / 12 units");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted composition journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
