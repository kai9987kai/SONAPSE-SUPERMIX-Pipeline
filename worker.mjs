const responseHeaders = {
  'Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'"
};

const json = (value,status=200) => Response.json(value,{status,headers:responseHeaders});
const isMap = value => value && typeof value==='object' && !Array.isArray(value);
const validId = id => /^[a-zA-Z0-9-]{1,100}$/.test(id) && !['constructor','prototype'].includes(id);
const kinds = {
  Evidence:['Reported','Verified','Independent replication','Negative','Inconclusive','Failed','Hypothesis'],
  Artifact:['Model','Connectome','Dataset','Checksum'],
  Source:['Repository','Research','AI Village','Feature note']
};
const releaseNames = ['Paper','Benchmark','Export format','Demo','GitHub release'];
const stageNames = ['Proposed','In progress','Completed','Blocked'];
const validIndices = (a,limit) => Array.isArray(a) && new Set(a).size===a.length && a.every(i=>Number.isInteger(i)&&i>=0&&i<limit);
const validUrl = value => {
  try {return ['https:','http:'].includes(new URL(value).protocol);} catch {return false;}
};

function validRecord(r,id){
  if(!isMap(r)||r.id!==id||!['Evidence','Artifact','Protocol','Candidate','Source'].includes(r.type))return false;
  if(typeof r.title!=='string'||!r.title.trim()||r.title.length>150||typeof r.project!=='string'||!r.project.trim()||r.project.length>100)return false;
  if(!Object.entries(r).every(([key,v])=>{
    if(key==='archived')return typeof v==='boolean';
    if(key==='steps')return Array.isArray(v)&&v.length>=1&&v.length<=50&&v.every(s=>typeof s==='string'&&s.trim()&&s.length<=8000);
    return typeof v==='string'&&v.length<=8000;
  }))return false;
  if(r.type==='Protocol'&&!r.steps)return false;
  if(r.type==='Evidence'&&!kinds.Evidence.includes(r.status))return false;
  if(['Artifact','Source'].includes(r.type)&&!kinds[r.type].includes(r.kind))return false;
  if(r.type==='Evidence'&&['Verified','Independent replication'].includes(r.status)&&
    (!validUrl(r.receipt)||!r.commit?.trim()||!r.split?.trim()||!r.metric?.trim()||!r.result?.trim()||!r.author?.trim()))return false;
  for(const value of [r.source,r.receipt])if(value&&!validUrl(value))return false;
  return true;
}
function validDoc(doc){
  if(!isMap(doc)||!['records','progress','history','readiness'].every(key=>isMap(doc[key])))return false;
  if(!Object.entries(doc.records).every(([id,r])=>validId(id)&&validRecord(r,id)))return false;
  if(!Object.entries(doc.progress).every(([id,p])=>validId(id)&&isMap(p)&&stageNames.includes(p.stage)&&validIndices(p.steps,50)))return false;
  if(!Object.entries(doc.history).every(([id,entries])=>validId(id)&&Array.isArray(entries)&&entries.every(
    e=>isMap(e)&&typeof e.at==='string'&&validRecord(e.snapshot,id)&&(!e.protocolProgress||
      (stageNames.includes(e.protocolProgress.stage)&&validIndices(e.protocolProgress.steps,50)))
  )))return false;
  return Object.entries(doc.readiness).every(([id,r])=>releaseNames.includes(id)&&isMap(r)&&validIndices(r.checks,3)&&typeof r.notes==='string'&&r.notes.length<=6000&&(r.linked===''||typeof r.linked==='string'&&validId(r.linked)));
}

async function workspace(request,env){
  const owner=request.headers.get('oai-authenticated-user-id');
  if(!owner)return json({error:'Sign in to access your research records.'},401);
  if(!env.DB)return json({error:'The workspace database is unavailable.'},503);
  if(request.method==='GET'){
    const row=await env.DB.prepare('SELECT revision, document FROM workspace WHERE owner_id = ?').bind(owner).first();
    return json(row?{revision:row.revision,document:JSON.parse(row.document)}:{revision:0,document:null});
  }
  if(request.method!=='PUT')return json({error:'Method not allowed.'},405);
  const origin=request.headers.get('Origin');
  if(request.headers.get('Sec-Fetch-Site')==='cross-site'||origin&&origin!==new URL(request.url).origin)return json({error:'Use the workspace origin.'},403);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Send a JSON document.'},415);
  const reader=request.body?.getReader();
  if(!reader)return json({error:'A workspace document is required.'},400);
  let length=0,body='';
  const decoder=new TextDecoder();
  try{
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      length+=value.byteLength;
      if(length>1_000_000){await reader.cancel();return json({error:'The workspace exceeds the 1 MB storage limit.'},413);}
      body+=decoder.decode(value,{stream:true});
    }
    body+=decoder.decode();
  } finally {reader.releaseLock();}
  let input;
  try{input=JSON.parse(body);}catch{return json({error:'Invalid JSON.'},400);}
  if(!Number.isSafeInteger(input?.revision)||input.revision<0||!validDoc(input.document))return json({error:'Invalid record data. Check the file or form fields.'},400);
  const serialized=JSON.stringify(input.document);
  const result=input.revision===0?
    await env.DB.prepare('INSERT INTO workspace (owner_id, revision, document) VALUES (?, 1, ?) ON CONFLICT(owner_id) DO NOTHING').bind(owner,serialized).run():
    await env.DB.prepare('UPDATE workspace SET revision = revision + 1, document = ? WHERE owner_id = ? AND revision = ?').bind(serialized,owner,input.revision).run();
  if(result.meta.changes!==1)return json({error:'The workspace changed in another session.'},409);
  return json({revision:input.revision+1});
}

export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname;
    if(path==='/api/workspace'){
      try{return await workspace(request,env);}
      catch(error){console.error('Workspace database operation failed',error.message);return json({error:'Workspace database unavailable. Try again shortly.'},503);}
    }
    if(!Object.hasOwn(ASSETS,path))return new Response('Not found',{status:404,headers:responseHeaders});
    if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:responseHeaders});
    const type=path==='/'?'text/html':path.endsWith('.js')?'text/javascript':'text/css';
    return new Response(request.method==='HEAD'?null:ASSETS[path],{headers:{...responseHeaders,'Content-Type':type+'; charset=utf-8'}});
  }
};
