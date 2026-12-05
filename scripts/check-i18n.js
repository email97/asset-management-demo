// Assert every i18n key has both ko and en, and every data.js label has an English mapping.
const fs=require("fs");
const path=require("path");
const root=path.join(__dirname,"..","public");
const i18n=fs.readFileSync(path.join(root,"i18n.js"),"utf8");
const data=fs.readFileSync(path.join(root,"data.js"),"utf8");
const vm=require("vm");
const ctx={window:{}};
vm.runInNewContext(i18n+"\n"+data,ctx);
const {I18N,I18N_DATA_EN,DEMO}=ctx.window;
const koKeys=Object.keys(I18N.ko).sort();
const enKeys=Object.keys(I18N.en).sort();
const missingEn=koKeys.filter(k=>!I18N.en.hasOwnProperty(k));
const missingKo=enKeys.filter(k=>!I18N.ko.hasOwnProperty(k));
const empty=[...koKeys,...enKeys].filter(k=>{
  const a=I18N.ko[k],b=I18N.en[k];
  return a==null||b==null||String(a)===""||String(b)==="";
});
const tables={
  group:[...new Set(DEMO.accounts.map(a=>a.group))],
  accountName:DEMO.accounts.map(a=>a.name),
  accountSub:DEMO.accounts.map(a=>a.sub),
  category:[...new Set(DEMO.categories.map(c=>c.name).concat(DEMO.txs.map(t=>t.c)))],
  tx:DEMO.txs.map(t=>t.t),
  holding:DEMO.holdings.map(h=>h.name),
  tag:[...new Set(DEMO.positions.map(p=>p.tag))]
};
const missingData=[];
for(const [table,values] of Object.entries(tables)){
  const dict=I18N_DATA_EN[table]||{};
  for(const v of values){
    if(!dict[v])missingData.push(table+": "+v);
  }
}
const extraTables=Object.keys(I18N_DATA_EN).filter(k=>!tables[k]);
let ok=true;
function fail(msg){ok=false;console.error("FAIL",msg);}
if(missingEn.length)fail("en missing keys: "+missingEn.join(", "));
if(missingKo.length)fail("ko missing keys: "+missingKo.join(", "));
if(empty.length)fail("empty values: "+empty.join(", "));
if(missingData.length)fail("data labels missing EN: "+missingData.join(" | "));
if(extraTables.length)fail("unexpected data tables: "+extraTables.join(", "));
if(koKeys.length!==enKeys.length)fail(`key count ko=${koKeys.length} en=${enKeys.length}`);
if(ok){
  console.log("OK keys="+koKeys.length+" data-label-tables="+Object.keys(tables).length
    +" data-labels="+Object.values(tables).reduce((n,a)=>n+a.length,0));
  process.exit(0);
}
process.exit(1);
