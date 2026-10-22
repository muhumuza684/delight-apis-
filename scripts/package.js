// Builds one customer zip per API into dist-zips/. Keeps START.command runnable on Mac.
const fs=require('fs'),path=require('path'),archiver=require('archiver');
const root=path.join(__dirname,'..'),apis=path.join(root,'apis'),out=path.join(root,'dist-zips');
fs.mkdirSync(out,{recursive:true});
const SKIP=new Set(['node_modules','.env','storage']);
function walk(dir,base,list=[]){
  for(const n of fs.readdirSync(dir)){
    if(SKIP.has(n)||n.endsWith('.db')||n.endsWith('.log')) continue;
    const p=path.join(dir,n),r=path.join(base,n);
    fs.statSync(p).isDirectory()?walk(p,r,list):list.push([p,r]);
  }
  return list;
}
(async()=>{
  for(const n of fs.readdirSync(apis)){
    const dir=path.join(apis,n); if(!fs.statSync(dir).isDirectory()) continue;
    const name='delight-api-'+n,zp=path.join(out,name+'.zip');
    await new Promise((res,rej)=>{
      const o=fs.createWriteStream(zp),a=archiver('zip',{zlib:{level:9}});
      o.on('close',res);a.on('error',rej);a.pipe(o);
      for(const [p,r] of walk(dir,name)) a.file(p,{name:r.split(path.sep).join('/'),mode:/START\.command$/.test(r)?0o755:0o644});
      a.finalize();
    });
    console.log('built',name+'.zip');
  }
})();
