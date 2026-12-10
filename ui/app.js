'use strict';

const ICONS = {
  network:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m6.5 6.5 4 4m7-4-4 4m-7 7 4-4m7 4-4-4"/>',
  panels:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>', overview:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  flask:'<path d="M9 3h6m-5 0v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 15h10"/>',
  cube:'<path d="m12 3 9 5v8l-9 5-9-5V8zm-9 5 9 5 9-5m-9 5v8"/>',
  compare:'<path d="M4 19V9m5 10V5m6 14v-6m5 6V3M2 21h20"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  flag:'<path d="M5 21V4m0 1c5-4 8 4 14 0v10c-6 4-9-4-14 0"/>',
  book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14"/>',
  check:'<path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11m-8 8 3 3 8-8"/>',
  repeat:'<path d="M4 10a7 7 0 0 1 12-5l3 3m0-5v5h-5m6 6a7 7 0 0 1-12 5l-3-3m0 5v-5h5"/>',
  alert:'<path d="m12 3 10 17H2zm0 6v4m0 4h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
  github:'<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 8v8m12-8a8 8 0 0 1-8 8H6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>', settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3 3 2 2-1 3 2 3 3-1 2 3 3-1 1-3 4-1 1-3-3-2V6l-3-1-2 1z"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.list) + '</svg>';
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button = (label, action, id='', cls='', glyph='') => '<button type="button" class="'+cls+'" data-action="'+action+'" data-id="'+esc(id)+'">'+(glyph?icon(glyph):'')+esc(label)+'</button>';
const statuses = ['Reported','Verified','Independent replication','Negative','Inconclusive','Failed','Hypothesis'];
const artifactKinds = ['Model','Connectome','Dataset','Checksum'];
const sourceKinds = ['Repository','Research','AI Village','Feature note'];
const runStages = ['Proposed','In progress','Completed','Blocked'];
const TYPES = ['Evidence','Artifact','Protocol','Candidate','Source'];
const routes = {
  overview:['Overview','overview'], evidence:['Evidence ledger','list'], protocols:['Experiment protocols','flask'],
  artifacts:['Artifact registry','cube'], compare:['Compare','compare'], directions:['Flagship directions','target'],
  releases:['Release readiness','flag'], sources:['Sources & feedback','book'], settings:['Workspace data','settings']
};
const tabsByRoute = {evidence:['All',...statuses,'Archived'],protocols:['Protocols','Benchmark controls','Archived'],artifacts:['All',...artifactKinds,'Archived'],directions:['Active','Archived'],sources:['All',...sourceKinds,'Archived']};
const baseRevision = () => ({records:{}, history:{}, progress:{}, readiness:{}});
let data = baseRevision(), revision = 0, ready = false, saving = false;
let filters = {}, cmp = ['', ''], toastTimer;
const route = () => location.hash.slice(1).split('/')[0] in routes ? location.hash.slice(1).split('/')[0] : 'overview';
const lookup = id => records().find(record => record.id === id);
const stages = id => data.progress[id] || {stage:'Proposed',steps:[]};
const allIds = () => [...new Set([...SEED.map(r=>r.id),...Object.keys(data.records)])];
function records() {
  const seedMap = new Map(SEED.map(r=>[r.id,r]));
  return allIds().map(id => ({...seedMap.get(id),...data.records[id]}));
}
const active = type => records().filter(r=>r.type===type&&!r.archived);
const pill = s => '<span class="pill '+({Verified:'good','Independent replication':'blue',Reported:'gray',Negative:'bad',Failed:'bad',Inconclusive:'bad',Hypothesis:'purple',Completed:'good','In progress':'blue',Blocked:'bad'}[s]||'purple')+'">'+esc(s)+'</span>';
const statusLabel = r => r.archived?'Archived':r.type==='Evidence'?r.status:r.type==='Protocol'?stages(r.id).stage:r.kind||'Candidate';
function link(url,label='Open source') {
  try {if(!['http:','https:'].includes(new URL(url).protocol)) return ''; } catch{return '';}
  return '<a class="source-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+icon('link')+esc(label)+'</a>';
}
function announce(message) {
  $('toast').textContent=message; clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').textContent='',6500);
}
function syncState(label,state='') {
  $('sync-label').textContent=label;
  $('sync').dataset.state=state;
}
async function refresh(repaint=true) {
  if(saving) return;
  syncState('Connecting');
  try {
    const res=await fetch('/api/workspace',{cache:'no-store'});
    if(!res.ok) throw new Error('Unable to load records ('+res.status+').');
    const payload=await res.json();
    data=payload.document||baseRevision(); revision=payload.revision; ready=true;
    syncState('Workspace synced','saved');
    if(repaint&&!$('dialog').open) render();
  } catch(error) {
    syncState('Sync unavailable','error'); ready=false;
    if(repaint) announce(error.message);
  }
}
async function update(change) {
  if(saving) return false;
  if(!ready) {announce('Connect to the workspace before saving. Your open form stays available.');return false;}
  saving=true;syncState('Saving');
  const next=structuredClone(data);
  try {
    change(next);
    const res=await fetch('/api/workspace',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,document:next})});
    if(res.status===409) {
      saving=false;await refresh(false);
      throw new Error('Another session saved first. Review the refreshed records before submitting again.');
    }
    if(!res.ok) {const failure=await res.json().catch(()=>({}));throw new Error(failure.error||'The save failed. Try again.');}
    revision=(await res.json()).revision;data=next;
    syncState('Workspace synced','saved');render();return true;
  } catch(error) {
    announce(error.message); syncState('Save needs attention','error');return false;
  } finally {saving=false;}
}
const heading = (title, description, action='') => '<div class="heading"><div><h1>'+esc(title)+'</h1><p class="desc">'+esc(description)+'</p></div>'+action+'</div>';
const panelHead = (title,glyph,side='') => '<div class="panel-head"><div><span class="section-icon">'+icon(glyph)+'</span><h2>'+esc(title)+'</h2></div>'+side+'</div>';
function ranked() {
  return active('Protocol').flatMap(p=>{
    const progress=stages(p.id);
    if(['Completed','Blocked'].includes(progress.stage)) return [];
    const evidenceRecord=lookup(p.linked);
    const need=({Reported:3,Negative:2,Inconclusive:2,Hypothesis:1,Verified:0,'Independent replication':0})[evidenceRecord?.status]??1;
    const score=3*Number(p.priority||3)+need+(progress.stage==='In progress'?3:0)-Number(p.cost||2);
    return [{p,score,need,progress,record:evidenceRecord}];
  }).sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id));
}
function nextCard() {
  const best=ranked()[0];
  if(!best) return '<section class="panel next">'+panelHead('Recommended next experiment','spark')+'<p>Add an experiment or unblock a protocol to find the next run.</p></section>';
  const step=best.p.steps?.find((_,i)=>!best.progress.steps.includes(i));
  return '<section class="panel next"><span class="eyebrow">'+icon('spark')+' Recommended next experiment</span><h3>'+esc(best.p.title)+'</h3><p>'+esc(best.p.summary)+'</p><div class="muted"><strong>Start here</strong><br>'+esc(step||'Attach the run receipt and close out the protocol.')+'</div><div class="card-footer">'+button('Open protocol','view',best.p.id,'primary')+button('Why this experiment?','why')+'</div></section>';
}
function dashboard(){
  const evidence=active('Evidence');
  const groups=[
    ['Verified findings','check',evidence.filter(r=>r.status==='Verified').length,'Verified'],
    ['Independent replications','repeat',evidence.filter(r=>r.status==='Independent replication').length,'Independent replication'],
    ['Negative or inconclusive','alert',evidence.filter(r=>['Negative','Inconclusive','Failed'].includes(r.status)).length,'Negative or inconclusive'],
    ['Experiment protocols','flask',active('Protocol').length,'Protocol']
  ];
  const featured=[...evidence.filter(r=>r.updated).sort((a,b)=>b.updated.localeCompare(a.updated)),...evidence.filter(r=>!r.updated)].slice(0,5);
  return '<section class="hero"><canvas id="hero-art" aria-hidden="true"></canvas><div><span class="overline">'+icon('network')+' SONAPSE / SUPERMIX</span><h1>Flagship Research Pipeline</h1><p>Trace a result to its run, reproduce it under matched conditions, and decide what to ship.</p>'+button('Find next experiment','next','','primary','spark')+'</div></section><div class="metrics">'+groups.map(([label,glyph,count,id])=>'<button class="metric" data-action="metric" data-id="'+esc(id)+'"><span class="mark">'+icon(glyph)+'</span><span><strong>'+count+'</strong><small>'+label+'</small></span></button>').join('')+'</div><div class="dash-grid"><section class="panel">'+panelHead('Evidence ledger','list','<a href="#evidence" class="source-link">View ledger</a>')+'<div>'+featured.map(r=>'<div class="row"><div class="row-content"><button class="row-title" data-action="view" data-id="'+esc(r.id)+'">'+esc(r.title)+'</button><small>'+esc(r.project)+(r.result?' · '+esc(r.result):'')+'</small></div>'+pill(statusLabel(r))+'</div>').join('')+'</div></section><div class="stack">'+nextCard()+'<section class="panel">'+panelHead('Resume across repositories','github')+'<div class="stack">'+link(REPO+'SONAPSE-central','SONAPSE-central')+link(REPO+'SUPERMIX-central','SUPERMIX-central')+'</div></section></div></div>';
}
function drawHero(){
  const c=$('hero-art');if(!c)return;
  const w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);
  if(!w||!h)return;
  c.width=w*d;c.height=h*d;
  const ctx=c.getContext('2d');ctx.scale(d,d);
  const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#20163e');g.addColorStop(1,'#483074');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const pts=[]; const phi=Math.PI*(3-Math.sqrt(5));
  const scale=Math.min(w*.34,h*.77);
  for(let i=0;i<130;i++){
    const y=1-(i/129)*2,r=Math.sqrt(1-y*y),t=i*phi;
    const x=Math.cos(t)*r,z=Math.sin(t)*r;
    pts.push({x:w*.72+(x*.92+y*.38)*scale,y:h*.54+(y*.92-x*.38)*scale*.64,z});
  }
  ctx.lineWidth=.7;
  for(let i=0;i<pts.length;i++)for(let j=0;j<i;j++){
    const a=pts[i],b=pts[j],dist=Math.hypot(a.x-b.x,(a.y-b.y)/.67,(a.z-b.z)*scale*.65);
    if(dist<scale*.26){ctx.strokeStyle='rgba(174,146,255,'+(0.10+(a.z+1)*.09)+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  }
  for(const [i,p] of pts.entries()){ctx.fillStyle=i%17===0?'#e0ccff':'rgba(179,149,253,'+(0.25+(p.z+1)*.25)+')';ctx.beginPath();ctx.arc(p.x,p.y,i%17===0?2.6:1.15,0,2*Math.PI);ctx.fill();}
  const fade=ctx.createLinearGradient(0,0,w*.76,0);fade.addColorStop(0,'#20163e');fade.addColorStop(.28,'#20163ef0');fade.addColorStop(1,'#20163e00');ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
}
window.addEventListener('resize',drawHero);
const catalog = {
  evidence:['Evidence','Evidence ledger','Review reported findings, check independent receipts, and retain negative, failed and speculative work.'],
  protocols:['Protocol','Experiment protocols','Use guided checklists, prespecified controls and decision criteria.'],
  artifacts:['Artifact','Artifact registry','Track exact files, data splits, checksums and model or connectome ancestry.'],
  directions:['Candidate','Flagship directions','Compare candidate integrations against their controls, dependencies and next decision.'],
  sources:['Source','Sources & feedback','Keep repositories, papers, collaborator reports and existing feature notes easy to reopen.']
};
function filterFor(page){return filters[page]??=( {tab:tabsByRoute[page]?.[0]||'All',query:'',project:''} );}
function option(value,label,selected){return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(label)+'</option>';}
function filterResults(page,kind){
  const f=filterFor(page),q=f.query.toLocaleLowerCase().trim();
  return records().filter(r=>{
    if(r.type!==kind||Boolean(r.archived)!==(f.tab==='Archived')|| (f.project&&r.project!==f.project))return false;
    const match = ['All','Active','Archived','Protocols','Benchmark controls'].includes(f.tab) || (f.tab==='Negative or inconclusive'?['Negative','Inconclusive','Failed'].includes(r.status):f.tab===(r.status||r.kind));
    return match&&(!q||Object.values(r).flat().join(' ').toLocaleLowerCase().includes(q));
  });
}
function card(r){
  const progress=r.type==='Protocol'?stages(r.id):null, parent=r.parent&&lookup(r.parent);
  return '<article class="card"><div class="tagline">'+pill(statusLabel(r))+'<span class="muted">'+esc(r.project)+'</span></div><h2>'+esc(r.title)+'</h2><p>'+esc(r.summary||r.next||'')+'</p>'+
    (progress?'<p class="muted">'+progress.steps.length+' / '+(r.steps||[]).length+' steps complete</p>':'')+
    (parent?'<div class="muted">Parent · '+esc(parent.title)+'</div>':'')+
    (r.file?'<div class="code">'+esc(r.file)+'</div>':'')+
    '<div class="card-footer">'+button('Open','view',r.id)+(['Evidence','Artifact','Candidate'].includes(r.type)&&!r.archived?button('Compare','compare-record',r.id):'')+
    (r.kind==='Research'?button('Draft experiment','propose',r.id):'')+(r.source?link(r.source):'')+'</div></article>';
}
function results(page){
  const items=filterResults(page,catalog[page][0]);
  if(!items.length)return '<div class="panel empty">No records match these filters.</div>';
  if(page==='protocols'&&filterFor(page).tab==='Benchmark controls'){
    return '<div class="table-wrap panel"><table><thead><tr><th>Protocol</th><th>Matched controls</th><th>Decision criteria</th></tr></thead><tbody>'+items.map(r=>'<tr><td>'+button(r.title,'view',r.id)+'</td><td>'+esc(r.controls)+'</td><td>'+esc(r.accept)+'</td></tr>').join('')+'</tbody></table></div>';
  }
  return '<p class="muted search-count">'+items.length+' record'+(items.length===1?'':'s')+'</p><div class="cards">'+items.map(card).join('')+'</div>';
}
function catalogPage(page){
  const [kind,title,description]=catalog[page],f=filterFor(page);
  const tabs=[...tabsByRoute[page]];
  if(f.tab==='Negative or inconclusive')tabs.splice(-1,0,f.tab);
  return heading(title,description,button('New '+kind.toLowerCase(),'create',kind,'primary','plus'))+
    (page==='evidence'?'<div class="notice">Imported results retain their reported status. To confirm a finding, attach the run receipt, exact commit, split and independent reviewer or runner where applicable.</div>':'')+
    '<div class="toolbar"><input aria-label="Search records" id="search" type="search" placeholder="Search titles, commits, metrics…" value="'+esc(f.query)+'"><select id="project-filter" aria-label="Filter by project">'+option('','All projects',f.project)+projects().map(p=>option(p,p,f.project)).join('')+'</select></div><div class="tabs" aria-label="Record category">'+tabs.map(t=>'<button data-action="tab" data-id="'+esc(t)+'" aria-pressed="'+(f.tab===t)+'">'+esc(t)+'</button>').join('')+'</div><div id="results">'+results(page)+'</div>';
}
function projects(){return [...new Set([...PROJECTS,...records().map(r=>r.project).filter(Boolean)])].sort((a,b)=>a.localeCompare(b));}
const compareFields=['project','type','status','file','commit','sha','params','bytes','format','runtime','hardware','split','baseline','metric','result','confidence','summary','limitations','next','linked','source'];
const fieldNames={project:'Project',type:'Record type',status:'Evidence status',kind:'Category',file:'Exact artifact path or name',commit:'Commit or immutable revision',sha:'SHA-256 or documented prefix',params:'Parameter count',bytes:'Serialized package bytes',format:'Container / format',runtime:'Runtime and build',hardware:'Hardware and OS',split:'Dataset split / cohort',baseline:'Baseline and controls',metric:'Primary metric',result:'Result and raw counts',confidence:'Confidence and interval',summary:'Summary',limitations:'Limitations',next:'Next action',linked:'Linked record',source:'Source URL',parent:'Parent artifact',receipt:'Run receipt URL',author:'Runner / reviewer',budget:'Budget and time cap',version:'Feature version',licence:'Licence',priority:'Decision impact (1–5)',cost:'Run cost (1–5)',controls:'Matched controls',accept:'Decision criteria'};
function fieldValue(r,k){return ['source','receipt'].includes(k)?link(r[k],r[k]):['parent','linked'].includes(k)&&lookup(r[k])?button(lookup(r[k]).title,'view',r[k]):esc(r[k]);}
function comparePage(){
  const items=records().filter(r=>['Evidence','Artifact','Candidate'].includes(r.type)&&!r.archived);
  for(let i=0;i<2;i++)if(!items.some(r=>r.id===cmp[i]))cmp[i]=items[i]?.id||'';
  const a=lookup(cmp[0]),b=lookup(cmp[1]);
  const unaligned=a&&b&&(a.id===b.id||!a.split||!b.split||!a.metric||!b.metric||!a.baseline||!b.baseline||['split','metric','baseline'].some(k=>a[k]!==b[k]));
  return heading('Compare versions & integrations','Inspect scope, constraints, lineage and results side by side.')+
    '<div class="compare">'+[0,1].map(i=>'<label>'+['Reference','Comparison'][i]+'<select class="compare-choice" data-slot="'+i+'">'+items.map(r=>option(r.id,r.project+' · '+r.title,cmp[i])).join('')+'</select></label>').join('')+'</div>'+
    (!a||!b?'<p class="notice">Add two records to compare.</p>':
      '<div class="notice '+(unaligned?'warn':'')+'">'+(a.id===b.id?'Choose a different comparison record.':unaligned?'Matched comparison requires the same split, metric and baseline. Review these records side by side without pooling results.':'The recorded split, metric and baseline match. Inspect receipt hashes and pairing before interpreting differences.')+'</div><div class="panel table-wrap"><table><thead><tr><th>Field</th><th>'+esc(a.title)+'</th><th>'+esc(b.title)+'</th></tr></thead><tbody>'+
      compareFields.filter(k=>a[k]||b[k]).map(k=>'<tr><th scope="row">'+fieldNames[k]+'</th><td>'+(fieldValue(a,k)||'—')+'</td><td>'+(fieldValue(b,k)||'—')+'</td></tr>').join('')+'</tbody></table></div>');
}
function releasePage(){
  return heading('Release readiness','Track each deliverable against evidence you can reopen.')+'<div class="cards">'+Object.entries(RELEASES).map(([label,checks])=>{
    const state=data.readiness[label]||{checks:[],notes:'',linked:''};
    const linked=lookup(state.linked);
    const isReady=state.checks.length===checks.length&&linked;
    return '<article class="card"><div class="tagline">'+pill(isReady?'Ready':'Pending')+'<span class="muted">'+state.checks.length+' / '+checks.length+' criteria</span></div><h2>'+esc(label)+'</h2>'+
      checks.map((text,i)=>'<div class="check">'+icon(state.checks.includes(i)?'check':'list')+'<span>'+esc(text)+'</span></div>').join('')+
      (state.notes?'<p class="break">'+esc(state.notes)+'</p>':'')+'<div class="card-footer">'+button('Update readiness','release',label)+
        (linked?button('Open evidence','view',linked.id):'<span class="muted">Evidence link pending</span>')+'</div></article>';
  }).join('')+'</div>';
}
function dataPage(){
  return heading('Workspace data','Use an export to carry records and history into future sessions or archive them with research receipts.')+
    '<div class="cards"><section class="card"><h2>Workspace backup</h2><p>Export edits, protocol progress, release checks and previous versions. Import adds new records and keeps existing IDs and progress.</p><div class="card-footer">'+button('Export JSON','export')+button('Merge JSON backup','import')+'</div></section>'+
    '<section class="card"><h2>Local SHA-256</h2><p>Compute a digest from a local file and copy it into the registry. The file stays in your browser. Maximum 100 MB.</p><input type="file" id="checksum-file" aria-label="Local file to hash"><p id="checksum-result" class="code" aria-live="polite"></p></section></div>';
}
function render(){
  const page=route();
  $('crumb').textContent=routes[page][0];
  $('nav').innerHTML='<div class="rail-label">WORKSPACE</div>'+Object.entries(routes).map(([id,[label,glyph]])=>'<a href="#'+id+'"'+(id===page?' aria-current="page"':'')+'>'+icon(glyph)+esc(label)+'</a>').join('');
  $('main').innerHTML=page==='overview'?dashboard():catalog[page]?catalogPage(page):page==='compare'?comparePage():page==='releases'?releasePage():dataPage();
  drawHero();
}
const schema = {
  Evidence:['status','summary','file','commit','sha','params','bytes','format','runtime','hardware','split','baseline','metric','result','confidence','author','receipt','source','limitations','next','linked'],
  Artifact:['kind','summary','file','commit','sha','params','bytes','format','runtime','hardware','split','licence','parent','source','limitations','next','linked'],
  Protocol:['summary','linked','budget','priority','cost','controls','accept','source','limitations','next'],
  Candidate:['summary','baseline','split','metric','result','bytes','runtime','budget','linked','source','limitations','next'],
  Source:['kind','summary','author','version','commit','source','limitations','next','linked']
};
function modal(title,body,footer='',form=false){
  const dialog=$('dialog');
  const contents='<header class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+button('Close','close','','','close')+'</header><div class="dialog-body">'+body+'</div>'+(footer?'<footer class="dialog-foot">'+footer+'</footer>':'');
  dialog.innerHTML=form?'<form id="modal-form">'+contents+'</form>':contents;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function recordOptions(selected='',predicate=()=>true){
  return option('','Choose a record',selected)+records().filter(predicate).map(r=>option(r.id,r.project+' · '+r.title,selected)).join('');
}
const longFields=['summary','limitations','next','controls','accept','result','confidence','baseline'];
function editorField(r,name){
  let input;
  const val=r[name]??'';
  if(name==='status'||name==='kind'){
    const values=name==='status'?statuses:r.type==='Source'?sourceKinds:artifactKinds;
    input='<select name="'+name+'">'+values.map(x=>option(x,x,val)).join('')+'</select>';
  } else if(name==='parent'||name==='linked'){
    input='<select name="'+name+'">'+recordOptions(val,item=>item.id!==r.id&&(name!=='parent'||item.type==='Artifact'))+'</select>';
  } else if(longFields.includes(name)){
    input='<textarea name="'+name+'" maxlength="6000">'+esc(val)+'</textarea>';
  } else {
    const numeric=['bytes','params','priority','cost'].includes(name);
    input='<input name="'+name+'" type="'+(numeric?'number':['source','receipt'].includes(name)?'url':'text')+'" value="'+esc(val)+'" '+(numeric?'step="1" min="'+(['priority','cost'].includes(name)?'1" max="5"':'0" max="9007199254740991"'):'maxlength="2048"')+(name==='sha'?' pattern="[0-9a-fA-F]{8,64}"':'')+'>';
  }
  return '<label class="'+(longFields.includes(name)?'span':'')+'">'+fieldNames[name]+input+'</label>';
}
function edit(r){
  const id=r.id;
  const stepField=r.type==='Protocol'?'<label class="span">Protocol steps · one per line<textarea required name="steps" maxlength="8000">'+esc((r.steps||[]).join('\n'))+'</textarea></label>':'';
  modal(id?'Edit record':'New '+r.type.toLowerCase(),
    '<div class="fields"><label>Title<input name="title" required maxlength="150" value="'+esc(r.title)+'"></label>'+
    '<label>Project<input name="project" list="project-list" required maxlength="100" value="'+esc(r.project)+'"><datalist id="project-list">'+projects().map(p=>'<option value="'+esc(p)+'"></option>').join('')+'</datalist></label>'+
    schema[r.type].map(k=>editorField(r,k)).join('')+stepField+'</div>',
    button('Cancel','close')+'<button class="primary" type="submit">Save record</button>',true);
  $('modal-form').onsubmit=async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    if(!values.title||!values.project) {announce('Enter a title and project.');return;}
    for(const key of ['source','receipt']) if(values[key]&&!link(values[key])) {announce('Enter an HTTP or HTTPS URL.');return;}
    if(['Verified','Independent replication'].includes(values.status)){
      if(!values.receipt||!values.commit||!values.split||!values.metric||!values.result||!values.author){
        announce('Add a receipt, commit, split, metric, result and reviewer or runner.');return;
      }
    }
    if(r.type==='Protocol'){
      values.steps=values.steps.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
      if(!values.steps.length||values.steps.length>50){announce('Provide between 1 and 50 protocol steps.');return;}
    }
    if(values.parent){
      const visited=new Set(id?[id]:[]);
      let parent=values.parent;
      while(parent){if(visited.has(parent)){announce('Lineage would contain a cycle. Choose another parent.');return;}visited.add(parent);parent=lookup(parent)?.parent;}
    }
    const newId=id||crypto.randomUUID();
    const saved=await update(next=>{
      const current=id&&lookup(id);
      if(current) (next.history[id]??=[]).push({at:new Date().toISOString(),snapshot:current});
      if(current&&r.type==='Protocol'&&JSON.stringify(current.steps)!==JSON.stringify(values.steps)&&next.progress[id]){
        const previous=next.progress[id];
        const checked=new Set(previous.steps.map(i=>current.steps[i]));
        (next.history[id]??=[]).at(-1).protocolProgress=previous;
        next.progress[id]={stage:'Proposed',steps:values.steps.flatMap((step,i)=>checked.has(step)?[i]:[])};
      }
      next.records[newId]={...r,...values,id:newId,updated:new Date().toISOString()};
    });
    if(saved){announce('Record saved');view(newId);}
  };
}
function choose(){
  modal('New record','<div class="cards">'+TYPES.map(t=>'<div class="card"><h3>'+esc(t)+'</h3>'+button('Create '+t.toLowerCase(),'create',t)+'</div>').join('')+'</div>');
}
function detailFields(r,keys){
  const rows=keys.filter(k=>r[k]).map(k=>'<dt>'+esc(fieldNames[k]||k)+'</dt><dd>'+fieldValue(r,k)+'</dd>');
  return rows.length?'<dl class="kv">'+rows.join('')+'</dl>':'';
}
function historyView(r){
  const history=[...(data.history[r.id]||[])].reverse();
  return history.length?'<details class="footnote"><summary>Version history ('+history.length+')</summary>'+
    history.map(entry=>'<details><summary>'+esc(new Date(entry.at).toLocaleString('en-GB',{timeZone:'Europe/London'}))+' · '+esc(entry.snapshot.title)+'</summary>'+
      detailFields(entry.snapshot,['project',...schema[r.type]])+(entry.snapshot.steps?'<ol class="steps">'+entry.snapshot.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':'')+
      (entry.protocolProgress?'<p class="muted">Previous checklist: '+entry.protocolProgress.steps.length+' complete · '+esc(entry.protocolProgress.stage)+'</p>':'')+'</details>').join('')+'</details>':'';
}
function view(id){
  const r=lookup(id);if(!r)return;
  const children=records().filter(x=>x.parent===id);
  const related=records().filter(x=>x.linked===id);
  const refRows=(title,items)=>items.length?'<h3>'+title+'</h3><div class="card-footer">'+items.map(x=>button(x.title,'view',x.id)).join('')+'</div>':'';
  const base='<div class="tagline">'+pill(statusLabel(r))+'<span class="muted">'+esc(r.project)+'</span></div>'+
    (r.summary?'<p class="break">'+esc(r.summary)+'</p>':'');
  const feet=button(r.archived?'Restore':'Archive','archive',id)+button('Edit','edit',id)+(r.type==='Protocol'&&!r.archived?button('Record run','record-run',id):'')+
    (r.kind==='Research'?button('Draft experiment','propose',id):'');
  if(r.type==='Protocol'&&!r.archived){
    const progress=stages(id);
    modal(r.title,base+
      '<div class="fields"><label>Stage<select name="stage">'+runStages.map(s=>option(s,s,progress.stage)).join('')+'</select></label></div><h3>Run checklist</h3>'+
      (r.steps||[]).map((step,i)=>'<label class="check"><input type="checkbox" name="step" value="'+i+'" '+(progress.steps.includes(i)?'checked':'')+'><span>'+esc(step)+'</span></label>').join('')+
      detailFields(r,schema.Protocol.filter(k=>k!=='summary'))+refRows('Run records',related)+historyView(r),
      feet+'<button type="submit" class="primary">Save progress</button>',true);
    $('modal-form').onsubmit=async e=>{
      e.preventDefault();const form=new FormData(e.currentTarget),steps=form.getAll('step').map(Number);
      if(form.get('stage')==='Completed'&&steps.length!==(r.steps||[]).length){announce('Finish the checklist before marking this protocol complete.');return;}
      if(await update(next=>{next.progress[id]={stage:form.get('stage'),steps};})){announce('Protocol progress saved');view(id);}
    };
    return;
  }
  modal(r.title,base+detailFields(r,schema[r.type].filter(k=>!['summary','kind','status'].includes(k)))+
    (r.type==='Protocol'&&r.steps?'<ol class="steps">'+r.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':'')+
    refRows('Descendant artifacts',children)+refRows('Related records',related)+historyView(r),feet);
}
function showRelease(label){
  const state=data.readiness[label]||{checks:[],notes:'',linked:''};
  modal(label+' readiness',RELEASES[label].map((text,i)=>'<label class="check"><input type="checkbox" name="check" value="'+i+'" '+(state.checks.includes(i)?'checked':'')+'><span>'+esc(text)+'</span></label>').join('')+
    '<div class="fields footnote"><label class="span">Supporting evidence<select name="linked">'+recordOptions(state.linked,r=>r.type==='Evidence'&&!r.archived)+'</select></label>'+
    '<label class="span">Scope and outstanding work<textarea name="notes" maxlength="6000">'+esc(state.notes)+'</textarea></label></div>',button('Cancel','close')+'<button class="primary" type="submit">Save readiness</button>',true);
  $('modal-form').onsubmit=async e=>{
    e.preventDefault(); const f=new FormData(e.currentTarget);
    if(await update(next=>{next.readiness[label]={checks:f.getAll('check').map(Number),notes:f.get('notes').trim(),linked:f.get('linked')};})){
      $('dialog').close();announce('Release readiness saved');
    }
  };
}
function explain(){
  const best=ranked()[0];
  if(!best){modal('Next experiment','<p>All protocols are completed or blocked. Add a proposal or revisit a blocker.</p>');return;}
  modal('Why this experiment?', '<p><strong>'+esc(best.p.title)+'</strong> ranks first among '+ranked().length+' active protocols.</p>'+
    '<p>Score '+best.score+' = 3 × decision impact ('+Number(best.p.priority||3)+') + evidence gap ('+best.need+') + resume bonus ('+(best.progress.stage==='In progress'?3:0)+') − run cost ('+Number(best.p.cost||2)+').</p>'+
    '<p class="muted">Pending reported evidence receives 3 points; negative and inconclusive 2; hypotheses or unlinked work 1; verified and replicated results 0. Ties use stable record IDs. Edit impact and cost in any protocol.</p>'+
    (best.record?button(best.record.title,'view',best.record.id):''),button('Open protocol','view',best.p.id,'primary'));
}
function download(){
  const blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),document:data},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sonapse-supermix-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function mergeDocument(next, imported){
  for(const key of ['records','history','progress','readiness']){
    if(!imported[key]||Array.isArray(imported[key])||typeof imported[key]!=='object')throw new Error('Invalid backup structure.');
    for (const [id,item] of Object.entries(imported[key])){
      if(!Object.hasOwn(next[key],id)&&!['__proto__','constructor','prototype'].includes(id))next[key][id]=item;
    }
  }
}
$('new-record').addEventListener('click',choose);
$('sync').addEventListener('click',()=>refresh());
$('main').addEventListener('input',e=>{
  if(e.target.id==='search'){const page=route();filterFor(page).query=e.target.value;$('results').innerHTML=results(page);}
});
$('main').addEventListener('change',async e=>{
  if(e.target.id==='project-filter'){filterFor(route()).project=e.target.value;$('results').innerHTML=results(route());}
  if(e.target.classList.contains('compare-choice')){cmp[Number(e.target.dataset.slot)]=e.target.value;render();}
  if(e.target.id==='checksum-file'){
    const output=$('checksum-result'),file=e.target.files[0];if(!file)return;
    if(file.size>100_000_000){output.textContent='Choose a file smaller than 100 MB.';return;}
    output.textContent='Computing digest…';
    try{const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());output.textContent=file.name+' · '+file.size+' B · '+[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');}
    catch{output.textContent='Could not read or hash this file.';}
  }
});
$('import-file').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>1_000_000)throw new Error('Backup exceeds 1 MB.');
    const pack=JSON.parse(await file.text());
    if(pack.version!==1||!pack.document)throw new Error('Choose a version 1 workspace backup.');
    if(await update(next=>mergeDocument(next,pack.document)))announce('Backup merged. Existing records and progress were preserved.');
  }catch(error){announce(error.message);}
});
document.addEventListener('click',async e=>{
  const target=e.target.closest('[data-action]');if(!target)return;
  const {action,id}=target.dataset;
  const r=lookup(id);
  if(action==='close')$('dialog').close();
  else if(action==='view')view(id);
  else if(action==='edit'&&r)edit(r);
  else if(action==='create'&&TYPES.includes(id))edit({type:id});
  else if(action==='record-run'&&r)edit({type:'Evidence',project:r.project,linked:id,title:r.title+' · run'});
  else if(action==='propose'&&r){
    const template=lookup('proposal');
    edit({type:'Protocol',project:r.project,title:'Test proposal · '+r.title,source:r.source,linked:id,steps:template.steps,controls:template.controls,accept:template.accept});
  }
  else if(action==='archive'&&r){
    if(await update(next=>{(next.history[id]??=[]).push({at:new Date().toISOString(),snapshot:r});next.records[id]={...r,archived:!r.archived,updated:new Date().toISOString()};})){
      $('dialog').close();announce(r.archived?'Record restored':'Record archived');
    }
  }
  else if(action==='release')showRelease(id);
  else if(action==='compare-record'&&r){
    cmp=cmp[0]&&cmp[0]!==id?[cmp[0],id]:[id,''];
    location.hash='compare';
  }
  else if(action==='tab'){filterFor(route()).tab=id;render();}
  else if(action==='metric'){
    const next=id==='Protocol'?'protocols':'evidence';
    filters[next]={tab:id==='Protocol'?'Protocols':id,project:'',query:''};
    location.hash=next;
  }
  else if(action==='next'){document.querySelector('.next')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('.next button')?.focus({preventScroll:true});}
  else if(action==='why')explain();
  else if(action==='export')download();
  else if(action==='import')$('import-file').click();
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);$('main').focus({preventScroll:true});});
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
render();
refresh();
