import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { catalog, navigation, sections } from '../src/modules/catalog.mjs';
import { openDatabase, listRecords } from '../src/database/database.mjs';
import { seedDemo } from '../src/services/demo.mjs';
import { dashboard } from '../src/services/analytics.mjs';
import { alerts } from '../src/services/alerts.mjs';

test('workspace views and record dialogs render from demo records',async()=>{
  const db=openDatabase(); seedDemo(db);
  const root=dirname(dirname(fileURLToPath(import.meta.url)));
  const mappings={'/layout.mjs':'src/layouts/workspace.mjs','/palettes.mjs':'src/themes/palettes.mjs','/language.mjs':'src/i18n/language.mjs',
    '/sync.mjs':'src/hooks/sync.mjs','/ui.mjs':'src/components/ui.mjs'};
  let source=readFileSync(join(root,'src/app/client.mjs'),'utf8');
  for (const [url,file] of Object.entries(mappings)) source=source.replace("'"+url+"'", "'"+pathToFileURL(join(root,file)).href+"'");
  const app={innerHTML:''}, overlay={innerHTML:'',querySelector:()=>null}, handlers={};
  const style={setProperty(){}};
  const document={
    querySelector:s=>s==='#app'?app:s==='#overlay'?overlay:null,
    addEventListener:(name,handler)=>handlers[name]=handler,
    documentElement:{style},body:{dataset:{}},activeElement:{tagName:'BODY'}
  };
  const previous={document:globalThis.document,window:globalThis.window,fetch:globalThis.fetch,setInterval:globalThis.setInterval};
  Object.assign(globalThis,{document,window:{scrollTo(){}},setInterval:()=>0,
    fetch:async path=>{
      const value=path==='/api/bootstrap'?{catalog,navigation,sections,settings:{},providers:['Local summary'],demo:true}:
        path==='/api/boq-attachments' || path.startsWith('/api/attachments?')?[]:
        path.startsWith('/api/records/')?listRecords(db,path.split('/').at(-1)):
        path.startsWith('/api/dashboard')?dashboard(db):
        path==='/api/alerts'?alerts(db):
        path.startsWith('/api/progress')?db.prepare('SELECT h.*,p.name AS project_name FROM project_progress_history h JOIN projects p ON p.id=h.project_id ORDER BY h.id').all():{};
      return {ok:true,json:async()=>value};
    }});
  try {
    await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
    for (let i=0;i<100 && !app.innerHTML;i++) await new Promise(r=>setTimeout(r,10));
    assert.match(app.innerHTML,/Project command center/);
    assert.match(app.innerHTML,/Install app/);
    assert.match(app.innerHTML,/Atrium Residence/);
    const click=async dataset=>handlers.click({target:{closest:()=>({dataset})}});
    await click({act:'install-app'});
    assert.match(overlay.innerHTML,/Install NINTH AECX/);
    for (const [,page] of navigation) {
      await click({act:'navigate',page});
      assert.ok(app.innerHTML.includes('class="shell"'),page);
      if (page!=='boq') assert.match(app.innerHTML,/Upload file/,page);
    }
    await click({act:'navigate',page:'projects'});
    await click({act:'attachment-upload',table:'projects',id:'1'});
    assert.match(overlay.innerHTML,/attachment-form/);
    assert.match(overlay.innerHTML,/type="file"/);
    assert.doesNotMatch(overlay.innerHTML,/accept=/);
    await click({act:'new',table:'projects'});
    assert.match(overlay.innerHTML,/record-form/);
    assert.match(overlay.innerHTML,/NX-004/);
    await click({act:'navigate',page:'boq'});
    assert.match(app.innerHTML,/Upload BOQ file/);
    await click({act:'boq-upload'});
    assert.match(overlay.innerHTML,/boq-upload-form/);
    assert.match(overlay.innerHTML,/type="file"/);
    assert.doesNotMatch(overlay.innerHTML,/accept=/);
    await handlers.change({target:{id:'language-select',value:'th'}});
    assert.match(app.innerHTML,/การตั้งค่า/);
    assert.equal(document.documentElement.lang,'th');
    await handlers.change({target:{id:'language-select',value:'en'}});
    assert.match(app.innerHTML,/Settings/);
  } finally {
    Object.assign(globalThis,previous); db.close();
  }
});
