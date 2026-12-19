import {workspaceLayout} from '/layout.mjs';
import {palettes} from '/palettes.mjs';
import {startWorkspaceSync} from '/sync.mjs';
import {translate, localizeHtml} from '/language.mjs';
import { icon, esc, literal, architectureArt } from '/ui.mjs';

const app=document.querySelector('#app'), overlay=document.querySelector('#overlay');
function savedLanguage() {
  try { return localStorage.getItem('ninth-language')==='th'?'th':'en'; } catch { return 'en'; }
}
const isStandalone=()=>Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches || globalThis.navigator?.standalone);
const state={page:'dashboard',tab:null,project:'',filter:'',query:'',rows:{},settings:{},menu:false,language:savedLanguage(),installed:isStandalone()};
let installPrompt=null;
window.addEventListener?.('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
window.addEventListener?.('appinstalled',()=>{installPrompt=null;state.installed=true;render().catch(()=>{});});
const tr=text=>translate(text,state.language);
const localized=html=>localizeHtml(html,state.language);
const money=n => new Intl.NumberFormat('en',{maximumFractionDigits:0}).format(n || 0);
const pct=n => n == null ? '—' : Math.round(n)+'%';
const today=() => new Intl.DateTimeFormat(state.language==='th'?'th-TH':'en',{weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(new Date());
const button=(label,action,ico='plus',cls='primary',extra='') => '<button class="'+cls+'" data-act="'+action+'" '+extra+'>'+icon(ico)+esc(label)+'</button>';
const badge=s => s ? '<span class="badge '+esc(s.toLowerCase().replaceAll(' ','-'))+'">'+esc(s)+'</span>' : '—';
const progress=n => n == null ? '—' : '<div class="progress"><span class="track"><i style="width:'+Math.max(0,Math.min(100,n))+'%"></i></span>'+pct(n)+'</div>';
async function api(path,method='GET',data) {
  const res=await fetch(path,{method,headers:data ? {'Content-Type':'application/json'} : {},body:data ? JSON.stringify(data) : undefined});
  const result=await res.json();
  if (!res.ok) throw new Error(result.error || 'Request failed');
  if (state.demo && method!=='GET' && path!=='/api/assistant') await syncDeviceBackup();
  return result;
}
let savedRevision=null, backupQueue=Promise.resolve();
function deviceSnapshot(value) {
  return new Promise((resolve,reject)=>{
    if (!globalThis.indexedDB) return reject(new Error('Device storage unavailable'));
    const request=indexedDB.open('ninth-aecx-backup',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('snapshots');
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result, tx=db.transaction('snapshots',value?'readwrite':'readonly');
      const op=value?tx.objectStore('snapshots').put(value,'latest'):tx.objectStore('snapshots').get('latest');
      let result;
      op.onsuccess=()=>{result=op.result;};
      tx.oncomplete=()=>{db.close();resolve(result);};
      tx.onerror=()=>{db.close();reject(tx.error);};
    };
  });
}
async function recoverDeviceBackup() {
  if (!state.demo || !globalThis.indexedDB) return;
  try {
    const local=await deviceSnapshot();
    const remote=await (await fetch('/api/workspace-state')).json();
    if (local?.revision>0 && remote.revision===0 && local.generation!==remote.generation) {
      const response=await fetch('/api/workspace-restore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(local)});
      if (!response.ok) throw new Error('Backup could not be restored');
      await response.json();
    }
  } catch {state.saveStatus='unavailable';return;}
  await syncDeviceBackup();
}
function syncDeviceBackup() {
  if (!state.demo) return Promise.resolve();
  backupQueue=backupQueue.catch(()=>{}).then(async()=>{
    try {
      if (!globalThis.indexedDB) {state.saveStatus='unavailable';return;}
      const response=await fetch('/api/workspace-state');
      if (!response.ok) throw new Error('Backup unavailable');
      const current=await response.json(), key=current.generation+':'+current.revision;
      if (!current.revision) {state.saveStatus='ready';return;}
      if (key===savedRevision) {state.saveStatus='saved';return;}
      const previous=await deviceSnapshot();
      if (previous?.revision>0 && (previous.generation!==current.generation || previous.revision>current.revision)) {
        state.saveStatus='conflict';return;
      }
      const snapshotResponse=await fetch('/api/workspace-snapshot');
      if (!snapshotResponse.ok) throw new Error('Backup unavailable');
      const snapshot=await snapshotResponse.json();
      await deviceSnapshot(snapshot);
      savedRevision=snapshot.generation+':'+snapshot.revision;
      state.saveStatus='saved';
    } catch {state.saveStatus='unavailable';}
  });
  return backupQueue;
}
async function downloadDeviceBackup() {
  const snapshot=await deviceSnapshot();
  if (!snapshot) throw new Error('Device backup unavailable');
  const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
  const link=document.createElement('a'); link.href=url; link.download='ninth-device-backup.json'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function importBackupModal() {
  modal('Import backup','<p>Import a NINTH AECX backup only if you are authorized to share its contents in this public demo.</p>'+
    '<p>Import replaces the initial sample data for everyone. It is available only before any changes are made.</p>'+
    '<form id="import-backup-form"><label class="field">Backup ZIP<input type="file" name="file" accept=".zip,application/zip" required></label></form>',
    button('Cancel','close','close','secondary')+'<button class="primary" type="submit" form="import-backup-form">'+icon('upload')+' Import backup</button>');
}
function toast(message) {
  const el=document.createElement('div'); el.className='toast'; el.textContent=tr(message);
  document.querySelector('#toasts').append(el); setTimeout(()=>el.remove(),3500);
}
function modal(title,body,foot='') {
  overlay.innerHTML=localized('<div class="scrim"><section class="dialog" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'+
    '<div class="dialog-head"><h2>'+esc(title)+'</h2><button class="icon-btn" data-act="close" aria-label="Close">'+icon('close')+'</button></div>'+
    '<div class="dialog-body">'+body+'<div class="error" id="dialog-error" role="alert"></div></div>'+
    (foot ? '<div class="dialog-foot">'+foot+'</div>' : '')+'</section></div>');
  setTimeout(()=>overlay.querySelector('input,textarea,select,button')?.focus(),30);
}
async function installApp() {
  if (installPrompt) {
    const prompt=installPrompt; installPrompt=null;
    try { await prompt.prompt(); await prompt.userChoice; return; } catch {}
  }
  modal('Install NINTH AECX','<p>Open this page in your device browser to add NINTH AECX to your home screen.</p>'+
    '<h3>iPhone and iPad</h3><p>In Safari, tap Share, then Add to Home Screen and confirm Add.</p>'+
    '<h3>Android</h3><p>In Chrome, open the menu, then tap Install app or Add to Home screen.</p>'+
    '<p>On desktop, use the install icon in the browser address bar if available.</p>',
    button('Close','close','close','secondary'));
}
function closeModal() { overlay.innerHTML=''; }
function errorInModal(error) {
  const el=document.querySelector('#dialog-error');
  if (el) el.textContent=tr(error.message); else toast(error.message);
}
function applyTheme(theme) {
  const p=palettes[theme?.preset] || palettes['Black & Gold'];
  const values={...p,...(theme?.colors || {})};
  const root=document.documentElement;
  root.style.setProperty('--radius','14px');
  root.style.setProperty('--shadow','0 10px 30px #0003');
  for (const [key,value] of Object.entries(values)) root.style.setProperty('--'+key,value);
  root.style.colorScheme=theme?.preset === 'Light' ? 'light' : 'dark';
}
function brand() {
  const image=state.settings.platformLogo;
  if (image?.data) return '<img src="'+esc(image.data)+'" alt="NINTH AECX" style="width:'+Number(image.width || 190)+'px;'+
    'margin-left:'+(image.position==='right'?'auto':image.position==='center'?'auto':'0')+';margin-right:'+(image.position==='left'?'auto':image.position==='center'?'auto':'0')+'">';
  if (state.originalLogo) return '<img src="/assets/branding/ninth-aecx-logo.png" alt="NINTH AECX">';
  return '<div><div class="wordmark">NINTH <b>AECX</b></div><div class="brand-caption">Construction platform</div></div>';
}
function navHtml() {
  let html='<div class="nav-label">Workspace</div>';
  state.navigation.forEach(([label,key],i)=>{
    if (i===2) html+='<div class="nav-label divider">Management</div>';
    if (i===11) html+='<div class="nav-label divider">Insights & settings</div>';
    html+='<button class="nav-item '+(state.page===key?'active':'')+'" data-act="navigate" data-page="'+key+'">'+icon(key)+esc(label)+'</button>';
  });
  return html;
}
function pageLabel() { return state.navigation.find(n=>n[1]===state.page)?.[0] || 'Dashboard'; }
function shell(content) {
  if (state.page!=='boq') content=attachmentPanel()+content;
  app.innerHTML=localized(workspaceLayout({state,brand,navHtml,pageLabel,icon,esc,literal,content}));
}
function attachmentPanel() {
  const files=(Array.isArray(state.attachments)?state.attachments:[]).filter(f=>!state.project || String(f.project_id)===state.project);
  return '<section class="panel attachment-panel"><div class="attachment-head"><div><strong>Attachments</strong>'+
    '<div class="subtext">Files for this section and its records.</div></div>'+
    button('Upload file','attachment-upload','upload','secondary')+'</div>'+
    (files.length?'<details><summary>View attachments ('+files.length+')</summary>'+files.map(f=>
      '<div class="activity"><span class="metric-icon">'+icon('documents')+'</span><div class="attachment-name"><div class="row-name">'+literal(f.filename)+'</div>'+
      (f.record_table?'<div class="subtext">'+literal(refName(f.record_table,f.record_id))+'</div>':'')+'</div>'+
      '<a class="link-btn" style="margin-left:auto" href="/api/attachments/'+f.id+'" download title="Download" aria-label="Download">'+icon('download')+'</a></div>').join('')+'</details>':'')+'</section>';
}
function attachmentRecordOptions(project, selected='') {
  const tables=state.sections[state.page] || [];
  return '<option value="">No specific record</option>'+tables.flatMap(table=>(state.rows[table] || [])
    .filter(r=>!project || (table==='projects'?String(r.id)===String(project):!r.project_id || String(r.project_id)===String(project)))
    .map(r=>{
      const value=table+':'+r.id;
      return '<option translate="no" value="'+value+'" '+(value===selected?'selected':'')+'>'+esc(state.catalog[table].singular+' · '+refName(table,r.id))+'</option>';
    })).join('');
}
function attachmentModal(table, id) {
  const row=table?(state.rows[table] || []).find(r=>r.id===Number(id)):null;
  const project=row?(table==='projects'?row.id:row.project_id || state.project):state.project;
  const selected=row?table+':'+row.id:'';
  modal('Upload file','<form id="attachment-form"><div class="form-grid">'+
    '<label class="field">Project<select name="project_id"><option value="">No specific project</option>'+
    (state.rows.projects || []).map(p=>'<option translate="no" value="'+p.id+'" '+(String(p.id)===String(project)?'selected':'')+'>'+esc(refName('projects',p.id))+'</option>').join('')+'</select></label>'+
    ((state.sections[state.page] || []).length?'<label class="field">Record<select name="record">'+attachmentRecordOptions(project,selected)+'</select></label>':'')+
    '<label class="field full">File<input name="file" type="file" required></label>'+
    '<p class="hint">All file types are supported. Maximum file size 12 MB.</p></div></form>',
    button('Cancel','close','close','secondary')+'<button class="primary" type="submit" form="attachment-form">'+icon('upload')+' Upload</button>');
}
function empty(title,description,ico='layers') {
  return '<div class="empty">'+icon(ico)+'<strong>'+esc(title)+'</strong>'+esc(description)+'</div>';
}
function metric(label,value,ico,page,tab='') {
  return '<button class="metric" data-act="navigate" data-page="'+page+'" data-tab="'+tab+'"><div class="metric-top"><span class="metric-icon">'+
    icon(ico)+'</span>'+icon('arrow')+'</div><div class="metric-value">'+esc(value)+'</div><div class="metric-label">'+esc(label)+'</div></button>';
}
const statusColors={'Planning':'#8291a8','Design':'#d5af65','Construction':'#43ad86','Completed':'#648ac7','On hold':'#8c829d','At risk':'#d67870'};
function dashboardHtml(d) {
  const counts=Object.keys(statusColors).map(s=>[s,d.projects.filter(p=>p.status===s).length]);
  let n=0;
  const stops=counts.filter(([,v])=>v).map(([s,v])=>{
    const start=n; n+=v/d.count*100; return statusColors[s]+' '+start+'% '+n+'%';
  });
  const donut=stops.length?'background:conic-gradient('+stops.join(',')+')':'';
  const rows=d.projects.slice(0,6).map(p=>'<tr><td data-label="Project"><div class="row-name">'+literal(p.name)+'</div><div class="subtext">'+literal(p.code)+'</div></td>'+
    '<td data-label="Status">'+badge(p.status)+'</td><td data-label="Progress">'+progress(p.progress)+'</td><td><button class="link-btn" data-act="edit" data-table="projects" data-id="'+p.id+'" aria-label="Open project">'+icon('chevron')+'</button></td></tr>').join('');
  const activity=d.activity.map(a=>'<div class="activity"><span class="metric-icon">'+icon('clock')+'</span><div><div class="row-name">'+literal(a.label)+'</div><div class="subtext">'+esc(state.catalog[a.section]?.label || a.section.replaceAll('_',' '))+'</div></div><time>'+esc(a.time.slice(0,10))+'</time></div>').join('');
  const upcoming=d.projects.filter(p=>p.end_date && p.status!=='Completed').sort((a,b)=>a.end_date.localeCompare(b.end_date)).slice(0,5);
  return '<section class="hero">'+architectureArt()+'<div class="hero-copy"><div class="eyebrow">Workspace overview</div>'+
    '<h1>Project command center</h1><p>Track design, construction and commercial performance in one workspace.</p>'+
    button('New project','new','plus','primary','data-table="projects"')+'</div></section>'+
    '<div class="section-head"><div><h2>Performance overview</h2><p>Live totals from your workspace records</p></div><div class="date-stamp">'+icon('calendar')+today()+'</div></div>'+
    '<div class="metrics">'+metric('Total projects',money(d.count),'projects','projects')+
    metric('Contract value','฿'+money(d.contract),'finance','finance','payments')+
    metric('Recorded revenue','฿'+money(d.revenue),'tracking','finance','payments')+
    metric('Recorded expenses','฿'+money(d.cost),'boq','finance','expenses')+'</div>'+
    '<div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>Project portfolio</h2><p>Current projects and weighted progress</p></div>'+
    '<button class="link-btn" data-act="navigate" data-page="projects">View all '+icon('arrow')+'</button></div>'+
    (rows?'<div class="table-wrap"><table class="portfolio-table"><thead><tr><th>Project</th><th>Status</th><th>Progress</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>':
      empty('No projects yet','Create a project to begin tracking its progress.','projects'))+'</section>'+
    '<section class="panel"><div class="panel-head"><div><h2>Project status</h2><p>Portfolio distribution</p></div>'+icon('dashboard')+'</div>'+
    '<div class="donut" style="'+donut+'"><div class="donut-center"><strong>'+d.count+'</strong><small>Projects</small></div></div>'+
    '<div class="legend">'+counts.map(([s,v])=>'<button data-act="status-filter" data-status="'+s+'"><i class="dot" style="background:'+statusColors[s]+'"></i>'+esc(s)+'<b>'+v+'</b></button>').join('')+'</div></section></div>'+
    '<div class="lower-grid"><section class="panel"><div class="panel-head"><div><h2>Recent activity</h2><p>Latest updated records</p></div></div>'+
    (activity || empty('No activity yet','Updates will appear here as records are added.','clock'))+'</section>'+
    '<section class="panel"><div class="panel-head"><div><h2>Project deadlines</h2><p>Upcoming contract end dates</p></div></div>'+
    (upcoming.map(p=>'<div class="activity"><span class="metric-icon">'+icon('calendar')+'</span><div class="row-name">'+literal(p.name)+'</div><time>'+esc(p.end_date)+'</time></div>').join('') ||
      empty('No deadlines scheduled','Add an end date to a project to see it here.','calendar'))+'</section></div>';
}
async function loadRows() {
  const tables=Object.keys(state.catalog);
  const results=await Promise.all(tables.map(t=>api('/api/records/'+t)));
  tables.forEach((t,i)=>state.rows[t]=results[i]);
}
function visibleRows(table) {
  return (state.rows[table] || []).filter(r=>{
    if (state.project && (table==='projects'?String(r.id)!==state.project:r.project_id && String(r.project_id)!==state.project)) return false;
    if (state.filter && r.status!==state.filter) return false;
    return !state.query || Object.values(r).some(v=>String(v ?? '').toLowerCase().includes(state.query.toLowerCase()));
  });
}
function refName(table,id) {
  const r=(state.rows[table] || []).find(x=>x.id===Number(id));
  return r ? (r.code ? r.code+' · ' : '')+(r.name || r.number || r.revision || '#'+r.id) : '—';
}
function cell(field,r) {
  if (field.name==='stock') return esc(money((r.stock || 0)+(state.rows.receipts || []).filter(x=>x.material_id===r.id).reduce((n,x)=>n+(x.quantity || 0),0)));
  if (field.name==='total') return esc(money((r.quantity || 0)*((r.material_cost || 0)+(r.labor_cost || 0)+(r.subcontract_cost || 0))));
  const v=r[field.name];
  if (v == null || v==='') return '—';
  if (field.name==='status' || field.name==='priority') return badge(v);
  if (field.name==='progress') return progress(v);
  if (field.type==='ref') return literal(refName(field.table,v));
  if (field.type==='number') return esc(money(v));
  return field.type==='select'?esc(v):literal(v);
}
const columns={
  projects:['code','name','client','status','end_date'], design_revisions:['project_id','stage','revision','owner','status'],
  design_services:['project_id','name','fee','deposit','status'], milestones:['project_id','number','name','progress','weight','status'],
  inspections:['project_id','inspection_date','work','inspector','status'], boq_items:['project_id','number','name','quantity','unit','total','actual_cost'],
  suppliers:['name','contact','email','phone'], purchase_orders:['project_id','number','name','supplier_id','amount','status'],
  materials:['code','name','unit','stock','unit_cost'], purchase_requests:['project_id','name','material_id','quantity','status'],
  quotations:['project_id','number','supplier_id','amount','status'], receipts:['project_id','material_id','quantity','received_date'],
  expenses:['project_id','name','category','amount','expense_date'],payments:['project_id','name','direction','amount','status'],
  defects:['project_id','name','owner','due_date','status'],warranties:['project_id','name','end_date','status'],
  documents:['project_id','name','category','status'], notifications:['name','priority','recipient','due_date','status']
};
function recordRows(table) {
  const spec=state.catalog[table], fields=columns[table].map(n=>n==='total'?{name:'total',label:'Estimated total'}:spec.fields.find(f=>f.name===n)).filter(Boolean);
  const rows=visibleRows(table);
  if (!rows.length) return empty('No '+spec.label.toLowerCase()+' found',state.query || state.filter?'Try changing the filters.':'Add a record to get started.');
  return '<div class="table-wrap"><table class="record-table"><thead><tr>'+fields.map(f=>'<th>'+esc(f.label)+'</th>').join('')+'<th>Actions</th></tr></thead><tbody>'+
    rows.map(r=>'<tr>'+fields.map(f=>'<td data-label="'+esc(f.label)+'">'+cell(f,r)+'</td>').join('')+'<td><div class="row-actions">'+
      (table==='milestones' && r.progress!==100?'<button data-act="complete" data-table="'+table+'" data-id="'+r.id+'" title="Mark completed">'+icon('check')+'</button>':'')+
      (table==='milestones' && r.checklist?'<button data-act="checklist" data-id="'+r.id+'" title="Checklist">'+icon('boq')+'</button>':'')+
      (table==='documents'?'<button data-act="versions" data-id="'+r.id+'" title="Document versions">'+icon('layers')+'</button>':'')+
      (table==='boq_items'?'<button data-act="boq-upload" data-id="'+r.id+'" title="Upload BOQ file" aria-label="Upload BOQ file">'+icon('upload')+'</button>':'')+
      (table!=='boq_items'?'<button data-act="attachment-upload" data-table="'+table+'" data-id="'+r.id+'" title="Upload file" aria-label="Upload file">'+icon('upload')+'</button>':'')+
      (table==='notifications' && r.status==='Unread'?'<button data-act="read" data-id="'+r.id+'" title="Mark read">'+icon('check')+'</button>':'')+
      '<button data-act="edit" data-table="'+table+'" data-id="'+r.id+'" title="Edit">'+icon('edit')+'</button>'+
      '<button data-act="delete" data-table="'+table+'" data-id="'+r.id+'" title="Delete">'+icon('trash')+'</button></div></td></tr>').join('')+
    '</tbody></table></div>';
}
function sectionHtml() {
  const tables=state.sections[state.page];
  const table=state.tab || tables[0]; state.tab=table;
  const spec=state.catalog[table];
  const tabs=tables.length>1?'<div class="tabs">'+tables.map(t=>'<button class="tab '+(t===table?'active':'')+'" data-act="tab" data-tab="'+t+'">'+esc(state.catalog[t].label)+'</button>').join('')+'</div>':'';
  const statusField=spec.fields.find(f=>f.name==='status');
  const filters=statusField?'<select id="status-filter" aria-label="Filter by status"><option value="">All statuses</option>'+
    statusField.options.map(s=>'<option '+(s===state.filter?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>':'';
  return '<div class="page-head"><div><div class="eyebrow">Workspace records</div><h1>'+esc(pageLabel())+'</h1>'+
    '<p>Manage and review '+esc(spec.label.toLowerCase())+' connected to your workspace.</p></div>'+
    '<div class="page-actions">'+button('Add '+spec.singular,'new','plus','primary','data-table="'+table+'"')+
    (table==='boq_items'?button('Upload BOQ file','boq-upload','upload','secondary'):'')+'</div></div>'+
    (['construction','tracking'].includes(state.page)?trackingHtml():'')+tabs+
    '<section class="panel"><div class="toolbar"><input id="record-search" placeholder="Search records…" value="'+esc(state.query)+'" aria-label="Search records">'+filters+
    '<a class="secondary" href="/api/export?table='+table+'" download>'+icon('download')+' CSV</a>'+
    '<a class="secondary" href="/api/export?table='+table+'&format=xlsx" download>'+icon('download')+' XLSX</a></div>'+
    '<div id="record-list">'+recordRows(table)+'</div></section>'+
    (table==='boq_items'?boqFilesHtml():'');
}
function boqFilesHtml() {
  const files=(state.boqFiles || []).filter(f=>!state.project || String(f.project_id)===state.project);
  return '<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>BOQ files</h2>'+
    '<p>Files attached to projects and BOQ items.</p></div></div>'+
    (files.map(f=>'<div class="activity"><span class="metric-icon">'+icon('documents')+'</span><div><div class="row-name">'+literal(f.filename)+'</div>'+
      '<div class="subtext">'+literal(refName('projects',f.project_id))+(f.boq_item_id?' · '+literal(refName('boq_items',f.boq_item_id)):'')+'</div></div>'+
      '<div class="row-actions" style="margin-left:auto"><button data-act="versions" data-id="'+f.document_id+'" title="Document versions" aria-label="Document versions">'+icon('layers')+'</button>'+
      '<a class="link-btn" href="/api/versions/'+f.version_id+'" download title="Download" aria-label="Download">'+icon('download')+'</a></div></div>').join('') ||
      empty('No BOQ files','Upload a file to attach it to a project or BOQ item.','documents'))+'</section>';
}
function boqItemOptions(projectId, selected='') {
  return '<option value="">No specific BOQ item</option>'+(state.rows.boq_items || []).filter(r=>String(r.project_id)===String(projectId))
    .map(r=>'<option translate="no" value="'+r.id+'" '+(String(r.id)===String(selected)?'selected':'')+'>'+esc(refName('boq_items',r.id))+'</option>').join('');
}
function boqUploadModal(id) {
  const item=(state.rows.boq_items || []).find(r=>r.id===Number(id));
  const project=item?.project_id || state.project || '';
  modal('Upload BOQ file','<form id="boq-upload-form"><div class="form-grid">'+
    '<label class="field">Project *<select name="project_id" required><option value="">Select Project</option>'+
    (state.rows.projects || []).map(p=>'<option translate="no" value="'+p.id+'" '+(String(p.id)===String(project)?'selected':'')+'>'+esc(refName('projects',p.id))+'</option>').join('')+'</select></label>'+
    '<label class="field">BOQ item<select name="boq_item_id">'+boqItemOptions(project,item?.id)+'</select></label>'+
    '<label class="field full">File<input name="file" type="file" required></label>'+
    '<p class="hint">All file types are supported. Maximum file size 12 MB.</p></div></form>',
    button('Cancel','close','close','secondary')+'<button class="primary" type="submit" form="boq-upload-form">'+icon('upload')+' Upload</button>');
}
function trackingHtml() {
  const projects=(state.rows.projects || []).filter(p=>!state.project || String(p.id)===state.project);
  const now=new Date().toISOString().slice(0,10);
  const cards=projects.map(p=>{
    const milestones=(state.rows.milestones || []).filter(m=>m.project_id===p.id);
    const weight=milestones.reduce((n,m)=>n+(m.weight || 0),0);
    const actual=weight?milestones.reduce((n,m)=>n+(m.weight || 0)*(m.progress || 0),0)/weight:null;
    const duration=p.start_date && p.end_date?Math.max(0,Math.round((Date.parse(p.end_date)-Date.parse(p.start_date))/86400000)+1):null;
    const elapsed=duration==null?null:Math.max(0,Math.min(duration,Math.round((Date.parse(now)-Date.parse(p.start_date))/86400000)+1));
    const planned=duration?elapsed/duration*100:null;
    return '<div class="activity"><div style="flex:1"><div class="row-name">'+literal(p.name)+'</div>'+
      '<div class="subtext">'+(duration===null?'Dates not set':elapsed+' of '+duration+' days elapsed · '+Math.max(0,duration-elapsed)+' days remaining')+'</div>'+
      '<div class="subtext">Time elapsed '+pct(planned)+' · Weighted progress '+pct(actual)+'</div></div>'+
      '<div style="width:100px">'+progress(actual)+'</div><button class="link-btn" data-act="edit" data-table="projects" data-id="'+p.id+'">'+icon('edit')+'</button></div>';
  }).join('');
  return '<section class="panel" style="margin-bottom:16px"><div class="panel-head"><div><h2>Construction overview</h2>'+
    '<p>Contract schedule and weighted milestone progress</p></div></div>'+
    (cards || empty('No projects','Add a project with contract dates to begin.','construction'))+'</section>';
}
function cashFlowHtml() {
  const months={};
  const add=(date,type,amount)=>{
    if (!date) return;
    const m=date.slice(0,7); months[m] ||= {incoming:0,outgoing:0}; months[m][type]+=amount || 0;
  };
  for (const p of (state.rows.payments || []).filter(p=>p.status==='Paid' && (!state.project || String(p.project_id)===state.project)))
    if (p.direction==='Incoming') add(p.payment_date,'incoming',p.amount);
  for (const e of (state.rows.expenses || []).filter(e=>!state.project || String(e.project_id)===state.project))
    add(e.expense_date,'outgoing',e.amount);
  const entries=Object.entries(months).sort(([a],[b])=>a.localeCompare(b)).slice(-12);
  const max=Math.max(1,...entries.flatMap(([,v])=>[v.incoming,v.outgoing]));
  return '<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>Revenue and expenses</h2>'+
    '<p>Monthly recorded amounts · Select a month for details</p></div></div>'+
    (entries.length?'<div class="bar-chart">'+entries.map(([m,v])=>'<button class="bar-column" data-act="month" data-month="'+m+'">'+
      '<span class="bar-pair"><i style="height:'+Math.max(1,v.incoming/max*110)+'px"></i><i style="height:'+Math.max(1,v.outgoing/max*110)+'px"></i></span><small>'+m+'</small></button>').join('')+
      '</div><div class="legend" style="display:flex;gap:16px"><span><i class="dot" style="display:inline-block;background:#43ad86"></i> Revenue</span><span><i class="dot" style="display:inline-block;background:var(--accent)"></i> Expenses</span></div>':
      empty('No monthly records','Add dated payments and expenses to populate this chart.','reports'))+'</section>';
}
function progressHistoryHtml() {
  const all=state.history || [], project=state.project?Number(state.project):all.at(-1)?.project_id;
  const rows=all.filter(r=>r.project_id===project).slice(-20);
  if (!rows.length) return '<section class="panel" style="margin-top:16px"><div class="panel-head"><h2>Progress history</h2></div>'+empty('No progress history','Milestone updates create progress records.','tracking')+'</section>';
  const points=rows.map((r,i)=>({x:28+(rows.length===1?.5:i/(rows.length-1))*344,y:120-r.progress*.95,row:r}));
  return '<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>Progress history</h2>'+
    '<p>'+literal(rows[0].project_name)+' · '+esc(tr('Recorded milestone updates'))+'</p></div></div>'+
    '<svg class="history-chart" viewBox="0 0 400 145" aria-label="Weighted project progress history">'+
    [0,50,100].map(v=>'<line x1="28" x2="375" y1="'+(120-v*.95)+'" y2="'+(120-v*.95)+'" stroke="var(--line)"/>'+
      '<text x="1" y="'+(124-v*.95)+'" fill="var(--muted)" font-size="9">'+v+'%</text>').join('')+
    '<polyline points="'+points.map(p=>p.x+','+p.y).join(' ')+'" fill="none" stroke="var(--accent)" stroke-width="2"/>'+
    points.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="5" fill="var(--accent)" data-act="history-point" data-id="'+p.row.id+'"><title>'+
      esc(p.row.recorded_at)+' · '+pct(p.row.progress)+'</title></circle>').join('')+'</svg>'+
    '<div class="hint" style="padding:0 18px 14px">Select a point for its recorded value.</div></section>';
}
function reportsHtml(d) {
  return '<div class="page-head"><div><div class="eyebrow">Insights</div><h1>Reports & Analytics</h1><p>Totals calculated from recorded workspace data.</p></div>'+
    button('Print / PDF','print','documents','secondary')+'</div><div class="metrics">'+
    metric('Contract value','฿'+money(d.contract),'finance','projects')+metric('BOQ estimate','฿'+money(d.boq),'boq','boq')+
    metric('Recorded expenses','฿'+money(d.cost),'finance','finance','expenses')+metric('Recorded profit','฿'+money(d.profit),'tracking','finance','payments')+
    '</div><div class="dashboard-grid"><section class="panel"><div class="panel-head"><h2>Project progress</h2></div>'+
    (d.projects.map(p=>'<div class="activity"><div class="row-name">'+literal(p.name)+'</div><div style="margin-left:auto;width:40%">'+progress(p.progress)+'</div></div>').join('') ||
      empty('No projects','Project progress appears after milestones are added.'))+'</section>'+
    '<section class="panel"><div class="panel-head"><h2>Report exports</h2></div>'+
    ['projects','boq_items','expenses','payments','inspections'].map(t=>'<div class="activity"><span>'+esc(state.catalog[t].label)+'</span>'+
      '<a class="link-btn" style="margin-left:auto" href="/api/export?table='+t+'&format=xlsx" download>XLSX '+icon('download')+'</a></div>').join('')+'</section></div>'+cashFlowHtml()+progressHistoryHtml();
}
function assistantHtml() {
  return '<div class="page-head"><div><div class="eyebrow">Intelligence</div><h1>AI Assistant</h1><p>Review summaries based on the selected workspace or project.</p></div></div>'+
    '<section class="panel settings-card"><form id="assistant-form"><div class="form-grid">'+
    '<label class="field full">Provider<select name="provider">'+state.providers.map(p=>'<option>'+esc(p)+'</option>').join('')+'</select></label>'+
    '<label class="field full">Question<textarea name="question" required placeholder="Summarize project progress and pending work"></textarea></label>'+
    '<label class="field full"><span>External providers receive the selected aggregate project data when you submit.</span></label></div>'+
    '<button class="primary" style="margin-top:14px" type="submit">'+icon('ai')+' Generate summary</button></form><div id="answer"></div></section>';
}
function settingsHtml() {
  return '<div class="page-head"><div><div class="eyebrow">Workspace preferences</div><h1>Settings</h1><p>Manage profile, company branding and appearance.</p></div></div>'+
    '<div class="settings-grid"><section class="panel settings-card"><h2>Personal profile</h2><p class="hint">Name, contact details and profile image.</p>'+
    button('Edit profile','profile','user','secondary','style="margin-top:12px"')+'</section>'+
    '<section class="panel settings-card"><h2>Company profile</h2><p class="hint">'+esc(state.settings.company?.name || 'Company details have not been set.')+'</p>'+
    button('Edit company','company','suppliers','secondary','style="margin-top:12px"')+'</section>'+
    '<section class="panel settings-card"><h2>Branding</h2><p class="hint">Preview platform and company logos.</p>'+
    button('Platform logo','logo-platform','upload','secondary','style="margin-top:12px"')+' '+
    button('Company logo','logo-company','upload','secondary','style="margin-top:12px"')+'</section>'+
    '<section class="panel settings-card"><h2>Appearance</h2><div class="swatches">'+Object.keys(palettes).map(p=>
      '<button class="swatch '+((state.settings.theme?.preset || 'Black & Gold')===p?'active':'')+'" data-act="preset" data-preset="'+esc(p)+'">'+esc(p)+'</button>').join('')+
    '</div><div style="margin-top:12px">'+button('Customize theme','theme','settings','secondary')+'</div></section>'+
    '<section class="panel settings-card"><h2>Workspace backup</h2><p class="hint">Download the database and uploaded project files. Restore instructions are in the README.</p>'+
    '<a class="secondary" style="margin-top:12px" href="/api/backup" download>'+icon('download')+' Download backup</a>'+
    (state.demo?'<button class="secondary" style="margin-top:12px" data-act="download-device-backup">'+icon('download')+' Download device backup</button>'+
      '<button class="secondary" style="margin-top:12px" data-act="import-backup">'+icon('upload')+' Import backup</button>':'')+
    '</section></div>';
}
async function render() {
  const page=state.page;
  if (page!=='boq') {
    state.attachments=await api('/api/attachments?section='+encodeURIComponent(page));
    if (page!==state.page) return;
  }
  if (page==='dashboard' || page==='reports') {
    const d=await api('/api/dashboard'+(state.project?'?project='+state.project:''));
    if (page==='reports') state.history=await api('/api/progress'+(state.project?'?project='+state.project:''));
    if (page!==state.page) return;
    shell(page==='dashboard'?dashboardHtml(d):reportsHtml(d));
  } else if (page==='settings') shell(settingsHtml());
  else if (page==='notifications') {
    state.alerts=await api('/api/alerts');
    if (page===state.page) shell(sectionHtml()+alertsHtml());
  }
  else if (page==='ai') shell(assistantHtml());
  else if (state.sections[page]) {
    if (page==='boq') state.boqFiles=await api('/api/boq-attachments');
    if (page===state.page) shell(sectionHtml());
  }
}
async function navigate(page,tab='') {
  state.page=page; state.tab=tab || null; state.filter=''; state.query=''; state.menu=false;
  closeModal(); await render(); window.scrollTo(0,0);
}
function fieldHtml(f,value) {
  if (value == null && f.name==='status' && f.options) value=f.options[0];
  const required=f.required?'required':'';
  let control;
  if (f.type==='select' || f.type==='ref') {
    const options=f.type==='ref'?(state.rows[f.table] || []).map(r=>[r.id,refName(f.table,r.id)]):f.options.map(o=>[o,o]);
    control='<select name="'+f.name+'" '+required+'><option value="">'+(f.type==='ref'?'Select '+esc(f.label):'Select…')+'</option>'+
      options.map(([v,label])=>'<option '+(f.type==='ref'?'translate="no" ':'')+'value="'+esc(v)+'" '+(String(value ?? '')===String(v)?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
  } else if (f.type==='textarea') {
    control='<textarea name="'+f.name+'">'+esc(value || '')+'</textarea>';
  } else {
    const type=['number','date','email'].includes(f.type)?f.type:'text';
    control='<input name="'+f.name+'" type="'+type+'" value="'+esc(value ?? '')+'" '+required+
      (type==='number'?' min="0" step="any" '+(f.max!==undefined?'max="'+f.max+'"':''):'')+'>';
  }
  return '<label class="field '+(f.type==='textarea'?'full':'')+'">'+esc(f.label)+(f.required?' *':'')+control+'</label>';
}
function recordModal(table,id) {
  const spec=state.catalog[table], row=id?(state.rows[table] || []).find(r=>r.id===Number(id)):{};
  if (!row) return toast('Record not found');
  const initial={...row};
  if (!id && state.project && spec.fields.some(f=>f.name==='project_id')) initial.project_id=state.project;
  if (!id && table==='projects') {
    let n=1; while ((state.rows.projects || []).some(p=>p.code==='NX-'+String(n).padStart(3,'0'))) n++;
    initial.code='NX-'+String(n).padStart(3,'0');
  }
  modal((id?'Edit ':'Add ')+spec.singular,'<form id="record-form" data-table="'+table+'" data-id="'+(id || '')+'"><div class="form-grid">'+
    spec.fields.map(f=>fieldHtml(f,initial[f.name])).join('')+'</div>'+
    (table==='boq_items' || table==='milestones'?'<div id="calculation" class="answer"></div>':'')+
    '<button hidden type="submit"></button></form>',
    button('Cancel','close','close','secondary')+'<button class="primary" type="submit" form="record-form">'+icon('check')+' Save</button>');
  updateCalculation();
}
function updateCalculation() {
  const form=document.querySelector('#record-form'), el=document.querySelector('#calculation');
  if (!form || !el) return;
  const d=Object.fromEntries(new FormData(form));
  if (form.dataset.table==='boq_items') {
    const total=Number(d.quantity || 0)*(Number(d.material_cost || 0)+Number(d.labor_cost || 0)+Number(d.subcontract_cost || 0));
    el.textContent=tr('Estimated total: ฿'+money(total)+' · Remaining: ฿'+money(total-Number(d.actual_cost || 0)));
  } else if (d.start_date && d.end_date) {
    const start=new Date(d.start_date+'T00:00:00Z'), end=new Date(d.end_date+'T00:00:00Z');
    const days=Math.max(0,Math.round((end-start)/86400000)+1);
    const holidays=new Set((d.holidays || '').split(/\s+/));
    let working=0;
    for (let i=0;i<Math.min(days,36525);i++) {
      const date=new Date(start.getTime()+i*86400000);
      if (![0,6].includes(date.getUTCDay()) && !holidays.has(date.toISOString().slice(0,10))) working++;
    }
    el.textContent=tr('Planned duration: '+days+' calendar days · '+working+' working days');
  } else el.textContent=tr('Enter start and end dates to calculate duration.');
}
function checklistModal(id) {
  const row=state.rows.milestones.find(r=>r.id===Number(id));
  const items=(row.checklist || '').split('\n').filter(Boolean);
  modal('Milestone checklist','<form id="checklist-form" data-id="'+id+'">'+items.map((line,i)=>
    '<label class="check-item"><input type="checkbox" name="item" value="'+i+'" '+(line.startsWith('[x]')?'checked':'')+'>'+
    literal(line.replace(/^\[[x ]\]\s*/,''))+'</label>').join('')+'</form>',
    '<button class="primary" type="submit" form="checklist-form">'+icon('check')+' Save checklist</button>');
}

function alertsHtml() {
  const items=(state.alerts || []).filter(a=>!state.project || String(a.project_id)===state.project);
  return '<section class="panel" style="margin-top:15px"><div class="panel-head"><div><h2>Automatic alerts</h2><p>Calculated from project records</p></div></div>'+
    (items.map(a=>'<div class="activity"><span class="metric-icon">'+icon('notifications')+'</span><div><div class="row-name">'+esc(a.name)+'</div>'+
      '<div class="subtext">'+esc(a.priority)+(a.read?' · Read':' · Unread')+'</div></div><div class="row-actions" style="margin-left:auto">'+
      '<button data-act="alert-open" data-section="'+esc(a.section)+'" data-project="'+(a.project_id || '')+'" title="Open related records">'+icon('arrow')+'</button>'+
      (!a.read?'<button data-act="alert-read" data-key="'+esc(a.key)+'" title="Mark read">'+icon('check')+'</button>':'')+'</div></div>').join('') ||
      empty('No automatic alerts','Deadlines, approvals and budget alerts will appear here.','notifications'))+'</section>';
}
async function saveSetting(key,value) {
  await api('/api/settings/'+key,'PUT',value);
  state.settings[key]=value;
}
const profileFields=[['name','Full name'],['nickname','Nickname'],['title','Position'],['email','Email'],['phone','Phone'],['username','Username'],['signature','Signature'],['notes','Additional information']];
const companyFields=[['name','Company name'],['thaiName','Thai company name'],['englishName','English company name'],['address','Address'],['taxId','Tax ID'],['phone','Phone'],['email','Email'],['website','Website'],['signatory','Authorized signatory'],['documents','Company document notes']];
function settingsModal(key) {
  const fields=key==='profile'?profileFields:companyFields;
  const value=state.settings[key] || {};
  modal(key==='profile'?'Personal profile':'Company profile','<form id="settings-form" data-key="'+key+'"><div class="form-grid">'+
    fields.map(([n,label])=>fieldHtml({name:n,label,type:n==='email'?'email':'text'},value[n])).join('')+'</div></form>'+
    (key==='profile'?'<div style="margin-top:15px">'+button('Profile image','profile-image','upload','secondary')+'</div>':''),
    button('Cancel','close','close','secondary')+'<button class="primary" type="submit" form="settings-form">'+icon('check')+' Save</button>');
}
function themeModal() {
  const current=state.settings.theme || {preset:'Black & Gold'};
  const values={...(palettes[current.preset] || palettes['Black & Gold']),...current.colors};
  const names={bg:'Primary background',surface:'Secondary background',nav:'Navigation bar',side:'Sidebar',accent:'Primary button',raised:'Secondary button',text:'Text',line:'Border','accent-soft':'Highlight',icon:'Icons',muted:'Secondary text'};
  modal('Customize theme','<form id="theme-form"><div class="form-grid">'+Object.entries(names).map(([k,label])=>
    '<label class="field">'+esc(label)+'<input type="color" name="'+k+'" value="'+esc(values[k])+'"></label>').join('')+
    '<label class="field">Card corners (px)<input type="range" name="radius" min="0" max="24" value="'+parseInt(current.colors?.radius || '14')+'"></label>'+
    '<label class="field">Shadow intensity<input type="range" name="shadow" min="0" max="70" value="20"></label>'+
    '<label class="field">Surface opacity<input type="range" name="opacity" min="70" max="100" value="'+Math.round((current.opacity || 1)*100)+'"></label>'+
    '<label class="field">Background texture<select name="texture">'+['none','grid','carbon'].map(t=>'<option '+(current.texture===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div></form>'+
    '<p class="hint" style="margin-top:12px">Changes preview immediately. Save to keep them.</p>',
    button('Reset','theme-reset','clock','secondary')+button('Restore default','theme-default','layers','secondary')+
    button('Set company default','theme-company','suppliers','secondary')+
    '<button class="primary" type="submit" form="theme-form">'+icon('check')+' Save theme</button>');
}
function themeFromForm(form) {
  const data=Object.fromEntries(new FormData(form));
  const {radius,shadow,opacity,texture,...colors}=data;
  colors.radius=radius+'px'; colors.shadow='0 10px 30px rgba(0,0,0,'+(Number(shadow)/100)+')';
  return {preset:'Custom',colors,texture,opacity:Number(opacity)/100};
}
function previewTheme(theme) {
  applyTheme(theme);
  document.body.dataset.texture=theme?.texture || (theme?.preset==='Carbon Fiber'?'carbon':'none');
  document.documentElement.style.setProperty('--opacity',theme?.opacity || 1);
}
function readFile(file) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result); reader.onerror=()=>reject(new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });
}
let imageDraft=null;
function imageModal(key) {
  imageDraft=state.settings[key]?.data || '';
  const crop=key==='profileImage';
  modal(crop?'Profile image':key==='platformLogo'?'Platform logo':'Company logo',
    '<form id="image-form" data-key="'+key+'"><label class="field">Choose image or drop a file here<input id="image-file" type="file" accept="'+
    (crop?'image/png,image/jpeg,image/webp':'image/png,image/jpeg,image/webp,image/svg+xml')+'"></label>'+
    '<div id="image-preview" style="margin-top:12px;min-height:40px;text-align:center"></div>'+
    (crop?'<div class="form-grid"><label class="field">Zoom<input type="range" name="zoom" min="1" max="4" step=".05" value="1"></label>'+
      '<label class="field">Horizontal position<input type="range" name="x" min="-100" max="100" value="0"></label>'+
      '<label class="field">Vertical position<input type="range" name="y" min="-100" max="100" value="0"></label></div>':
      '<div class="form-grid"><label class="field">Display width<input name="width" type="number" min="40" max="240" value="'+(state.settings[key]?.width || 190)+'"></label>'+
      '<label class="field">Position<select name="position">'+['left','center','right'].map(p=>'<option '+(state.settings[key]?.position===p?'selected':'')+'>'+p+'</option>').join('')+'</select></label></div>')+'</form>',
    button('Restore default','image-reset','clock','secondary')+'<button class="primary" type="submit" form="image-form">'+icon('check')+' Save</button>');
  const form=document.querySelector('#image-form');
  form.addEventListener('dragover',e=>e.preventDefault());
  form.addEventListener('drop',async e=>{e.preventDefault();try {await setImageFile(e.dataTransfer.files[0],key);} catch(err){errorInModal(err);}});
  previewImage(key);
}
async function setImageFile(file,key) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Choose an image');
  if (file.size>5*1024*1024) throw new Error('Image must be smaller than 5 MB');
  imageDraft=await readFile(file); await previewImage(key);
}
async function croppedImage(form) {
  if (!imageDraft) return '';
  const img=new Image(); img.src=imageDraft; await img.decode();
  const data=new FormData(form), zoom=Number(data.get('zoom') || 1);
  const side=Math.min(img.width,img.height)/zoom;
  const x=(img.width-side)/2 + Number(data.get('x') || 0)/100*(img.width-side)/2;
  const y=(img.height-side)/2 + Number(data.get('y') || 0)/100*(img.height-side)/2;
  const canvas=document.createElement('canvas'); canvas.width=256; canvas.height=256;
  canvas.getContext('2d').drawImage(img,x,y,side,side,0,0,256,256);
  return canvas.toDataURL('image/png');
}
async function previewImage(key) {
  const el=document.querySelector('#image-preview'); if (!el) return;
  if (!imageDraft) {el.innerHTML=localized('<p class="hint">Default image</p>');return;}
  const form=document.querySelector('#image-form');
  const data=key==='profileImage'?await croppedImage(form):imageDraft;
  el.innerHTML='<img class="preview-img" src="'+esc(data)+'" alt="Image preview">';
}
async function versionsModal(id) {
  const versions=await api('/api/documents/'+id+'/versions');
  modal('Document versions','<form id="version-form" data-id="'+id+'"><label class="field">Upload new version<input name="file" type="file" required></label>'+
    '<button type="submit" class="primary" style="margin-top:10px">'+icon('upload')+' Upload version</button></form>'+
    '<div style="margin-top:16px">'+(versions.map(v=>'<div class="activity"><span class="metric-icon">'+icon('documents')+'</span>'+
      '<div><div class="row-name">v'+v.version+' · '+literal(v.filename)+'</div><div class="subtext">'+esc(v.created_at)+'</div></div>'+
      '<div class="row-actions" style="margin-left:auto">'+(/^(image\/|application\/pdf)/.test(v.mime)?
        '<button data-act="preview" data-id="'+v.id+'" data-mime="'+esc(v.mime)+'" title="Preview">'+icon('search')+'</button>':'')+
      '<a class="link-btn" href="/api/versions/'+v.id+'" download>'+icon('download')+'</a></div></div>').join('') ||
      empty('No versions','Upload the first file for this document.','documents'))+'</div>');
}
function searchModal() {
  modal('Global search','<label class="field">Search workspace records<input id="global-search" placeholder="Project, document, supplier…"></label><div id="search-results"></div>');
}
function searchResults(q) {
  const el=document.querySelector('#search-results'); if (!el) return;
  if (!q.trim()) {el.innerHTML='<p class="hint" style="margin-top:12px">Enter a name or identifier to search.</p>';return;}
  const results=[];
  for (const [table,rows] of Object.entries(state.rows)) {
    for (const r of rows) {
      if (Object.values(r).some(v=>String(v ?? '').toLowerCase().includes(q.toLowerCase()))) {
        results.push('<div class="activity"><span class="metric-icon">'+icon('search')+'</span><div><div class="row-name">'+
          literal(r.name || r.revision || r.work || r.number || '#'+r.id)+'</div><div class="subtext">'+esc(state.catalog[table].label)+'</div></div>'+
          '<button class="link-btn" style="margin-left:auto" data-act="search-open" data-table="'+table+'" data-id="'+r.id+'">Open '+icon('arrow')+'</button></div>');
      }
      if (results.length>=15) break;
    }
    if (results.length>=15) break;
  }
  el.innerHTML=localized(results.join('') || empty('No results','Try a different search.','search'));
}
function switchModal() {
  modal('Switch project','<div class="activity"><button class="link-btn" data-act="select-project" data-project="">All projects '+icon('arrow')+'</button></div>'+
    (state.rows.projects || []).map(p=>'<div class="activity"><span class="metric-icon">'+icon('projects')+'</span><div><div class="row-name">'+literal(p.name)+'</div>'+
      '<div class="subtext">'+literal(p.code)+'</div></div><button class="link-btn" style="margin-left:auto" data-act="select-project" data-project="'+p.id+'">Select '+icon('arrow')+'</button></div>').join(''));
}
function tablePage(table) {
  return Object.entries(state.sections).find(([,tables])=>tables.includes(table))?.[0];
}
async function refresh() {
  await loadRows(); await render();
}
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]');
  if (!el) {
    if (e.target.classList.contains('scrim')) {closeModal();previewTheme(state.settings.theme);}
    return;
  }
  const a=el.dataset.act, table=el.dataset.table, id=el.dataset.id;
  try {
    if (a==='install-app') await installApp();
    else if (a==='download-device-backup') {try {await downloadDeviceBackup();} catch {toast('Device backup unavailable');}}
    else if (a==='import-backup') importBackupModal();
    else if (a==='close') {closeModal();previewTheme(state.settings.theme);}
    else if (a==='menu') {state.menu=!state.menu;document.querySelector('.sidebar')?.classList.toggle('open',state.menu);document.querySelector('.side-backdrop')?.classList.toggle('open',state.menu);}
    else if (a==='navigate') await navigate(el.dataset.page,el.dataset.tab);
    else if (a==='tab') {state.tab=el.dataset.tab;state.query='';state.filter='';await render();}
    else if (a==='new') recordModal(table);
    else if (a==='boq-upload') boqUploadModal(id);
    else if (a==='attachment-upload') attachmentModal(table,id);
    else if (a==='edit') recordModal(table,id);
    else if (a==='checklist') checklistModal(id);
    else if (a==='month') {
      const month=el.dataset.month;
      const rows=[...(state.rows.payments || []).filter(p=>p.status==='Paid' && p.direction==='Incoming' && p.payment_date?.startsWith(month)),
        ...(state.rows.expenses || []).filter(p=>p.expense_date?.startsWith(month))].filter(p=>!state.project || String(p.project_id)===state.project);
      modal('Monthly detail · '+month,rows.map(r=>'<div class="activity"><span>'+literal(r.name)+'</span><b style="margin-left:auto">฿'+money(r.amount)+'</b></div>').join(''));
    }
    else if (a==='history-point') {
      const row=(state.history || []).find(r=>r.id===Number(id));
      if (row) modal('Progress record','<p>'+literal(row.project_name)+' · '+pct(row.progress)+'</p><p class="hint">'+esc(row.recorded_at)+'</p>');
    }
    else if (a==='status-filter') {await navigate('projects');state.filter=el.dataset.status;await render();}
    else if (a==='search') searchModal();
    else if (a==='switch') switchModal();
    else if (a==='select-project') {state.project=el.dataset.project;state.menu=false;closeModal();await render();}
    else if (a==='search-open') {await navigate(tablePage(table),table);recordModal(table,id);}
    else if (a==='delete') {
      modal('Delete '+state.catalog[table].singular,'<p>This record'+(table==='documents'?' and all its file versions':'')+' will be permanently deleted. Related records may prevent deletion.</p>',
        button('Cancel','close','close','secondary')+button('Delete record','confirm-delete','trash','danger','data-table="'+table+'" data-id="'+id+'"'));
    } else if (a==='confirm-delete') {
      await api('/api/records/'+table+'/'+id,'DELETE');closeModal();await refresh();toast('Record deleted');
    } else if (a==='complete') {
      const row=state.rows[table].find(r=>r.id===Number(id));
      modal('Complete milestone','<p>'+esc(tr('Confirm that '+row.name+' is 100% complete.'))+'</p>',
        button('Cancel','close','close','secondary')+button('Confirm completion','confirm-complete','check','primary','data-table="'+table+'" data-id="'+id+'"'));
    } else if (a==='confirm-complete') {
      const row=state.rows[table].find(r=>r.id===Number(id));
      await api('/api/records/'+table+'/'+id,'PUT',{...row,progress:100,status:'Completed',completed_date:new Date().toISOString().slice(0,10)});
      closeModal();await refresh();toast('Milestone completed');
    } else if (a==='read') {
      const row=state.rows.notifications.find(r=>r.id===Number(id));
      await api('/api/records/notifications/'+id,'PUT',{...row,status:'Read'});await refresh();toast('Marked read');
    } else if (a==='alert-read') {
      await api('/api/alerts/read','POST',{key:el.dataset.key});await render();toast('Alert marked read');
    } else if (a==='alert-open') {
      state.project=el.dataset.project;await navigate(el.dataset.section);
    } else if (a==='versions') await versionsModal(id);
    else if (a==='preview') {
      const res=await fetch('/api/versions/'+id); if (!res.ok) throw new Error('Preview unavailable');
      const blob=new Blob([await res.arrayBuffer()],{type:el.dataset.mime});
      const url=URL.createObjectURL(blob);
      modal('File preview',el.dataset.mime.startsWith('image/')?'<img class="preview-img" style="max-height:65vh" src="'+url+'">':
        '<iframe title="PDF preview" style="width:100%;height:60vh;border:0" src="'+url+'"></iframe>',
        button('Close','close','close','secondary'));
    } else if (a==='profile' || a==='company') settingsModal(a);
    else if (a==='profile-image') imageModal('profileImage');
    else if (a==='logo-platform') imageModal('platformLogo');
    else if (a==='logo-company') imageModal('companyLogo');
    else if (a==='image-reset') {
      const key=document.querySelector('#image-form').dataset.key;
      await saveSetting(key,{});imageDraft='';closeModal();await render();toast('Default restored');
    } else if (a==='preset') {
      await saveSetting('theme',{preset:el.dataset.preset});previewTheme(state.settings.theme);await render();toast('Theme saved');
    } else if (a==='theme') themeModal();
    else if (a==='theme-reset') {previewTheme(state.settings.theme);themeModal();}
    else if (a==='theme-company') {
      const theme=themeFromForm(document.querySelector('#theme-form'));
      await saveSetting('companyTheme',theme);await saveSetting('theme',theme);
      previewTheme(theme);closeModal();await render();toast('Company default saved');
    }
    else if (a==='theme-default') {
      await saveSetting('theme',state.settings.companyTheme || {preset:'Black & Gold'});previewTheme(state.settings.theme);closeModal();await render();toast('Default theme restored');
    } else if (a==='print') window.print();
  } catch(err) {errorInModal(err);}
});
document.addEventListener('input',e=>{
  const el=e.target;
  if (el.id==='record-search') {state.query=el.value;document.querySelector('#record-list').innerHTML=localized(recordRows(state.tab));}
  if (el.id==='global-search') searchResults(el.value);
  if (el.closest('#theme-form')) previewTheme(themeFromForm(el.closest('form')));
  if (el.closest('#record-form')) updateCalculation();
  if (el.closest('#image-form') && el.type==='range') previewImage('profileImage').catch(errorInModal);
});
document.addEventListener('change',async e=>{
  const el=e.target;
  try {
    if (el.id==='language-select') {
      state.language=el.value==='th'?'th':'en';
      document.documentElement.lang=state.language;
      try {localStorage.setItem('ninth-language',state.language);} catch {}
      await render();
      return;
    }
    if (el.id==='status-filter') {state.filter=el.value;document.querySelector('#record-list').innerHTML=localized(recordRows(state.tab));}
    if (el.name==='project_id' && el.closest('#boq-upload-form')) {
      el.form.elements.boq_item_id.innerHTML=localized(boqItemOptions(el.value));
    }
    if (el.name==='project_id' && el.closest('#attachment-form') && el.form.elements.record) {
      el.form.elements.record.innerHTML=localized(attachmentRecordOptions(el.value));
    }
    if (el.id==='image-file') await setImageFile(el.files[0],el.closest('form').dataset.key);
    if (el.closest('#record-form') && el.name==='stage' && el.value==='3D Model') {
      const project=Number(el.form.elements.project_id.value);
      if ((state.rows.design_revisions || []).some(r=>r.project_id===project && r.stage==='2D Floor Plan' && r.status==='Approved'))
        toast('2D plan approved. Review agreed revision scope before proceeding.');
    }
  } catch(err) {errorInModal(err);}
});
document.addEventListener('submit',async e=>{
  const form=e.target; e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  const submit=form.querySelector('[type=submit]') || document.querySelector('[form="'+form.id+'"]');
  if (submit) submit.disabled=true;
  try {
    if (form.id==='import-backup-form') {
      const file=form.elements.file.files[0];
      if (!file) throw new Error('Choose a file');
      if (file.size>180*1024*1024) throw new Error('Backup must be smaller than 180 MB');
      const encoded=await readFile(file);
      await api('/api/workspace-import','POST',{base64:encoded.split(',')[1]});
      location.reload();
    } else if (form.id==='attachment-form') {
      const file=form.elements.file.files[0];
      if (!file) throw new Error('Choose a file');
      if (file.size>12*1024*1024) throw new Error('File must be smaller than 12 MB');
      const encoded=await readFile(file), [table,id]=(data.record || '').split(':');
      await api('/api/attachments','POST',{section:state.page,project_id:data.project_id,record_table:table,
        record_id:id,filename:file.name,mime:file.type,base64:encoded.split(',')[1]});
      closeModal();await refresh();toast('File uploaded');
    } else if (form.id==='boq-upload-form') {
      const file=form.elements.file.files[0];
      if (!file) throw new Error('Choose a file');
      if (file.size>12*1024*1024) throw new Error('File must be smaller than 12 MB');
      const encoded=await readFile(file);
      await api('/api/boq-attachments','POST',{project_id:data.project_id,boq_item_id:data.boq_item_id,
        filename:file.name,mime:file.type,base64:encoded.split(',')[1]});
      closeModal();await refresh();toast('File uploaded');
    } else if (form.id==='record-form') {
      const table=form.dataset.table,id=form.dataset.id;
      await api('/api/records/'+table+(id?'/'+id:''),id?'PUT':'POST',data);
      closeModal();await refresh();toast('Record saved');
    } else if (form.id==='checklist-form') {
      const row=state.rows.milestones.find(r=>r.id===Number(form.dataset.id));
      const checked=new Set(new FormData(form).getAll('item'));
      const checklist=row.checklist.split('\n').filter(Boolean).map((line,i)=>
        (checked.has(String(i))?'[x] ':'[ ] ')+line.replace(/^\[[x ]\]\s*/,'')).join('\n');
      await api('/api/records/milestones/'+row.id,'PUT',{...row,checklist});
      closeModal();await refresh();toast('Checklist saved');
    } else if (form.id==='settings-form') {
      await saveSetting(form.dataset.key,data);closeModal();await render();toast('Settings saved');
    } else if (form.id==='theme-form') {
      const theme=themeFromForm(form);await saveSetting('theme',theme);previewTheme(theme);closeModal();await render();toast('Theme saved');
    } else if (form.id==='image-form') {
      const key=form.dataset.key;
      const image=key==='profileImage'?await croppedImage(form):imageDraft;
      await saveSetting(key,image?{data:image,width:Number(data.width || 190),position:data.position || 'left'}:{});
      closeModal();await render();toast('Image saved');
    } else if (form.id==='version-form') {
      const file=form.elements.file.files[0]; if (!file) throw new Error('Choose a file');
      if (file.size>12*1024*1024) throw new Error('File must be smaller than 12 MB');
      const encoded=await readFile(file);
      await api('/api/documents/'+form.dataset.id+'/versions','POST',{filename:file.name,mime:file.type,base64:encoded.split(',')[1]});
      await versionsModal(form.dataset.id);toast('Version uploaded');
    } else if (form.id==='assistant-form') {
      const answer=document.querySelector('#answer'); answer.innerHTML='<p class="hint">Generating summary…</p>';
      const result=await api('/api/assistant','POST',{...data,project:state.project,language:state.language});
      answer.innerHTML='<div class="answer">'+esc(result.answer)+'</div>';
    }
  } catch(err) {errorInModal(err);}
  finally {if (submit) submit.disabled=false;}
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape') {closeModal();previewTheme(state.settings.theme);if(state.menu){state.menu=false;document.querySelector('.sidebar')?.classList.remove('open');document.querySelector('.side-backdrop')?.classList.remove('open');}}
  if (e.key==='/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !overlay.innerHTML) {e.preventDefault();searchModal();}
});
async function start() {
  try {
    if (globalThis.navigator?.serviceWorker) navigator.serviceWorker.register('/sw.js').catch(()=>{});
    document.documentElement.lang=state.language;
    const data=await api('/api/bootstrap');
    Object.assign(state,data);
    await recoverDeviceBackup();
    if (state.demo) Object.assign(state,await api('/api/bootstrap'));
    if (!state.settings.theme && state.settings.companyTheme) state.settings.theme=state.settings.companyTheme;
    previewTheme(state.settings.theme);await loadRows();await render();
    startWorkspaceSync(()=>!overlay.innerHTML && !state.menu && ['dashboard','notifications','reports'].includes(state.page),
      async()=>{await loadRows();await syncDeviceBackup();await render();});
  } catch(err) {
    app.innerHTML=localized('<div class="boot"><h1>Workspace unavailable</h1><p>'+esc(err.message)+'</p><button class="primary" id="retry">Retry</button></div>');
    document.querySelector('#retry').onclick=start;
  }
}
start();
