import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase, saveRecord, listRecords } from '../src/database/database.mjs';
import { weightedProgress, boqTotal, dashboard } from '../src/services/analytics.mjs';
import { alerts } from '../src/services/alerts.mjs';
import { spreadsheet } from '../src/utils/spreadsheet.mjs';
import { backupArchive, restoreDirectory } from '../src/database/backup.mjs';

test('weighted progress and BOQ calculations',()=>{
  assert.equal(weightedProgress([{weight:30,progress:100},{weight:70,progress:20}]),44);
  assert.equal(weightedProgress([{weight:0,progress:100}]),null);
  assert.equal(boqTotal({quantity:10,material_cost:20,labor_cost:5,subcontract_cost:2}),270);
});
test('relational records, totals and alerts',()=>{
  const db=openDatabase();
  const p=saveRecord(db,'projects',{code:'P01',name:'Test project',status:'Construction',contract_value:1000,end_date:'2020-01-01'});
  const q=saveRecord(db,'projects',{code:'P02',name:'Other project',status:'Design'});
  const m=saveRecord(db,'milestones',{project_id:p.id,number:'1',name:'Foundation',weight:30,progress:100,status:'Completed'});
  saveRecord(db,'milestones',{project_id:p.id,number:'2',name:'Structure',weight:70,progress:20});
  assert.throws(()=>saveRecord(db,'projects',{code:'P01',name:'Duplicate'}));
  assert.throws(()=>saveRecord(db,'milestones',{project_id:p.id,number:'3',name:'Bad',weight:1,progress:50,status:'Completed'}));
  assert.throws(()=>saveRecord(db,'expenses',{project_id:q.id,milestone_id:m.id,name:'Mismatch',amount:1}));
  saveRecord(db,'boq_items',{project_id:p.id,number:'B1',name:'Concrete',quantity:10,material_cost:20});
  saveRecord(db,'expenses',{project_id:p.id,name:'Expense',amount:250});
  saveRecord(db,'payments',{project_id:p.id,name:'Receipt',direction:'Incoming',amount:500,status:'Paid'});
  const d=dashboard(db,p.id);
  assert.equal(d.count,1); assert.equal(d.projects[0].progress,44);
  assert.equal(d.revenue,500); assert.equal(d.cost,250); assert.equal(d.profit,250); assert.equal(d.boq,200);
  assert.ok(alerts(db).some(a=>a.key==='budget:'+p.id));
  assert.ok(alerts(db).some(a=>a.priority==='Urgent' && a.key.startsWith('project:')));
  assert.equal(listRecords(db,'projects').length,2);
  db.close();
});
test('spreadsheet and backup archives contain ZIP records',async()=>{
  const folder=mkdtempSync(join(tmpdir(),'ninth-test-'));
  const db=openDatabase(join(folder,'ninth.sqlite'));
  saveRecord(db,'projects',{code:'P1',name:'Backup test'});
  mkdirSync(join(folder,'project-documents'));
  writeFileSync(join(folder,'project-documents','example'),'test file');
  assert.equal(spreadsheet([['Name'],['Example']]).readUInt32LE(0),0x04034b50);
  const archive=await backupArchive(db,folder);
  assert.equal(archive.readUInt32LE(0),0x04034b50);
  assert.ok(archive.includes(Buffer.from('project-documents/example')));
  const dest=join(folder,'restored');
  restoreDirectory(folder,dest);
  assert.ok(existsSync(join(dest,'ninth.sqlite')));
  assert.equal(readFileSync(join(dest,'project-documents','example'),'utf8'),'test file');
  assert.throws(()=>restoreDirectory(folder,dest));
  db.close();
});
test('HTTP workspace lifecycle',async()=>{
  process.env.NINTH_DATA_DIR=mkdtempSync(join(tmpdir(),'ninth-http-'));
  delete process.env.NINTH_DEMO;
  const {createApp}=await import('../src/app/server.mjs');
  const server=createApp();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const request=async(path,method='GET',data)=>{
    const response=await fetch(base+path,{method,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
    return {status:response.status,data:await response.json()};
  };
  try {
    const boot=await request('/api/bootstrap');
    assert.ok(boot.data.catalog.projects); assert.equal(boot.data.demo,false);
    const project=await request('/api/records/projects','POST',{code:'WEB1',name:'HTTP project',status:'Design'});
    assert.equal(project.status,200);
    const id=project.data.id;
    for (const section of ['dashboard','projects','design','construction','tracking','procurement','suppliers','quality','documents','finance','reports','ai','notifications','settings']) {
      const bytes=Buffer.from([0,1,255]);
      const uploaded=await request('/api/attachments','POST',{section,filename:section+'.custom',base64:bytes.toString('base64')});
      assert.equal(uploaded.status,200,section);
      assert.equal((await request('/api/attachments?section='+section)).data.length,1);
      assert.deepEqual(Buffer.from(await (await fetch(base+'/api/attachments/'+uploaded.data.id)).arrayBuffer()),bytes);
    }
    const linked=await request('/api/attachments','POST',{section:'projects',record_table:'projects',record_id:id,
      filename:'project.pdf',base64:Buffer.from('example').toString('base64')});
    assert.equal(linked.status,200);
    assert.equal((await request('/api/attachments?section=projects')).data[0].project_id,id);
    assert.equal((await request('/api/attachments','POST',{section:'projects',record_table:'projects',record_id:9999,
      filename:'missing.txt',base64:''})).status,400);
    const doc=await request('/api/records/documents','POST',{project_id:id,name:'Drawing',category:'Construction Drawing',status:'Draft'});
    const version=await request('/api/documents/'+doc.data.id+'/versions','POST',{filename:'drawing.txt',mime:'text/plain',base64:Buffer.from('drawing').toString('base64')});
    assert.equal(version.data.version,1);
    assert.equal(await (await fetch(base+'/api/versions/'+version.data.id)).text(),'drawing');
    const item=await request('/api/records/boq_items','POST',{project_id:id,number:'B1',name:'Concrete',quantity:2});
    for (const [filename,bytes] of [['estimate.xlsx',Buffer.from([0,255,12])],['model.ifc',Buffer.from('model')],['empty.custom',Buffer.alloc(0)]]) {
      const upload=await request('/api/boq-attachments','POST',{project_id:id,boq_item_id:item.data.id,filename,base64:bytes.toString('base64')});
      assert.equal(upload.status,200);
      assert.deepEqual(Buffer.from(await (await fetch(base+'/api/versions/'+upload.data.version_id)).arrayBuffer()),bytes);
    }
    const attachments=await request('/api/boq-attachments');
    assert.equal(attachments.data.length,3);
    assert.ok(attachments.data.every(f=>f.boq_item_id===item.data.id));
    assert.equal((await request('/api/boq-attachments','POST',{project_id:id,filename:'missing.txt'})).status,400);
    assert.equal((await request('/api/boq-attachments')).data.length,3);
    const result=await request('/api/dashboard?project='+id);
    assert.equal(result.data.count,1);
    assert.equal((await request('/api/records/projects','POST',{name:'Missing ID'})).status,400);
    assert.equal((await request('/api/settings/theme','PUT',{preset:'Light'})).status,200);
    assert.equal((await request('/api/bootstrap')).data.settings.theme.preset,'Light');
    const exportFile=await fetch(base+'/api/export?table=projects&format=xlsx');
    assert.equal(Buffer.from(await exportFile.arrayBuffer()).readUInt32LE(0),0x04034b50);
    const html=await fetch(base+'/');
    assert.equal(html.status,200); assert.match(await html.text(),/viewport/);
    const manifest=await (await fetch(base+'/manifest.webmanifest')).json();
    assert.equal(manifest.display,'standalone');
    assert.ok(manifest.icons.some(i=>i.purpose==='maskable'));
    for (const asset of ['/sw.js','/offline.html','/icons/ninth-180.png',...manifest.icons.map(i=>i.src)])
      assert.equal((await fetch(base+asset)).status,200,asset);
    for (const asset of ['/app.mjs','/ui.mjs','/layout.mjs','/palettes.mjs','/sync.mjs','/language.mjs','/styles.css'])
      assert.equal((await fetch(base+asset)).status,200,asset);
    assert.equal((await request('/api/progress')).status,200);
    assert.equal((await request('/api/records/documents/'+doc.data.id,'DELETE')).status,200);
  } finally {await new Promise(resolve=>server.close(resolve));}
});
