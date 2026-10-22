// Starts each API in a temporary copy and runs its Postman collection with Newman.
// Usage: npm run verify            (all 11)      npm run verify -- pay stats   (only these)
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),{spawn,execSync}=require('child_process'),newman=require('newman');
const apis=path.join(__dirname,'..','apis'),pick=process.argv.slice(2);
const names=fs.readdirSync(apis).filter(n=>fs.statSync(path.join(apis,n)).isDirectory()&&(!pick.length||pick.includes(n)));
const INTENDED={starter:{'Example - Expected Error':400,'Example - Async Error':422,'Example - Unexpected Crash (still handled cleanly)':500}};
const NEEDS_INTERNET=new Set(['page-data']);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const health=u=>new Promise(res=>{const q=http.get(u,r=>{r.resume();res(r.statusCode)});q.on('error',()=>res(0));q.setTimeout(2000,()=>{q.destroy();res(0)})});
function copyDir(s,d){fs.mkdirSync(d,{recursive:true});for(const n of fs.readdirSync(s)){if(['node_modules','.env','storage'].includes(n)||n.endsWith('.db'))continue;const a=path.join(s,n),b=path.join(d,n);fs.statSync(a).isDirectory()?copyDir(a,b):fs.copyFileSync(a,b)}}
(async()=>{let bad=0;
for(const n of names){
  console.log('\n== '+n);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'delight-'+n+'-'));copyDir(path.join(apis,n),tmp);
  try{execSync('npm install --no-audit --no-fund',{cwd:tmp,stdio:'ignore'});execSync('node start-helper.js',{cwd:tmp,stdio:'ignore'})}catch(e){console.log('  FAIL  could not install or set up');bad++;continue}
  const port=(fs.readFileSync(path.join(tmp,'.env'),'utf8').match(/^PORT=(\d+)/m)||[])[1];
  const srv=spawn('node',['server.js'],{cwd:tmp,stdio:'ignore'});
  let up=false;for(let i=0;i<15&&!up;i++){await sleep(1000);up=(await health('http://localhost:'+port+'/health'))===200}
  if(!up){console.log('  FAIL  did not start on port '+port);srv.kill();bad++;continue}
  await new Promise(res=>newman.run({collection:path.join(tmp,'postman_collection.json'),workingDir:tmp,reporters:[],timeoutRequest:8000},(err,sum)=>{
    if(err){console.log('  FAIL  '+err.message);bad++;return res()}
    for(const ex of sum.run.executions){
      const code=ex.response?ex.response.code:0,want=(INTENDED[n]||{})[ex.item.name];let nm=ex.item.name,ok=want?code===want:(code>=200&&code<300),tag=ok?'PASS':'FAIL';
      if(!ok&&NEEDS_INTERNET.has(n)&&code===502){tag='WARN';ok=true;nm+='  (needs internet access to reach the page)'}
      if(!ok)bad++;console.log('  '+tag+'  '+String(code).padEnd(4)+nm);
    }res()}));
  srv.kill();
}
console.log('\n'+(bad?bad+' request(s) FAILED':'ALL PASSED'));process.exit(bad?1:0);
})();
