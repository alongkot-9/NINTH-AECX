import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { catalog, navigation, sections } from '../modules/catalog.mjs';
import { openDatabase, listRecords, saveRecord, getSettings, saveSetting, recordProgress } from '../database/database.mjs';
import { dashboard } from '../services/analytics.mjs';
import { projectContext, localAnswer, askProvider, providers } from '../services/assistant.mjs';
import { seedDemo } from '../services/demo.mjs';
import { alerts } from '../services/alerts.mjs';
import { backupArchive, snapshotFromArchive } from '../database/backup.mjs';
import { initializePersistence, workspaceState, workspaceSnapshot, restoreWorkspace } from '../database/persistence.mjs';
import { spreadsheet } from '../utils/spreadsheet.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const staticFiles = {
  '/':'src/app/index.html', '/app.mjs':'src/app/client.mjs', '/ui.mjs':'src/components/ui.mjs', '/styles.css':'src/themes/styles.css',
  '/layout.mjs':'src/layouts/workspace.mjs', '/palettes.mjs':'src/themes/palettes.mjs', '/sync.mjs':'src/hooks/sync.mjs',
  '/language.mjs':'src/i18n/language.mjs',
  '/manifest.webmanifest':'src/app/manifest.webmanifest', '/sw.js':'src/app/sw.js', '/offline.html':'src/app/offline.html',
  '/icons/ninth-180.png':'public/icons/ninth-180.png', '/icons/ninth-192.png':'public/icons/ninth-192.png',
  '/icons/ninth-512.png':'public/icons/ninth-512.png', '/icons/ninth-maskable-512.png':'public/icons/ninth-maskable-512.png',
  '/assets/branding/ninth-aecx-logo.png':'public/assets/branding/ninth-aecx-logo.png'
};
const types = {'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const dataDir = process.env.NINTH_DATA_DIR || join(root,'storage');
const demo = process.env.NINTH_DEMO === '1';
const db = openDatabase(join(dataDir,'ninth.sqlite'));
initializePersistence(db,{demo,seed:seedDemo});
const fileDir = join(dataDir,'project-documents');
mkdirSync(fileDir,{recursive:true});
function json(res, code, value) {
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(value));
}
function storeVersion(id, data) {
  if (!db.prepare('SELECT id FROM documents WHERE id = ?').get(id)) throw new Error('Document not found');
  if (!data.filename || typeof data.base64!=='string') throw new Error('Choose a file');
  const bytes=Buffer.from(data.base64,'base64');
  if (bytes.length>12*1024*1024) throw new Error('File must be smaller than 12 MB');
  const stored=randomUUID(), file=join(fileDir,stored);
  const version=db.prepare('SELECT COALESCE(MAX(version),0)+1 AS n FROM document_versions WHERE document_id = ?').get(id).n;
  writeFileSync(file,bytes);
  try {
    const result=db.prepare('INSERT INTO document_versions(document_id,version,filename,stored_name,mime) VALUES (?,?,?,?,?)')
      .run(id,version,String(data.filename),stored,String(data.mime || 'application/octet-stream'));
    return {id:Number(result.lastInsertRowid),version};
  } catch (error) {
    unlinkSync(file);
    throw error;
  }
}
async function body(req,limit=18*1024*1024) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('File is too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString() || '{}');
}
const settingKeys = ['profile','company','theme','companyTheme','platformLogo','companyLogo','profileImage'];
export function createApp() {
  return createServer(async (req,res) => {
    try {
      const url = new URL(req.url,'http://localhost');
      const path = url.pathname;
      if (demo && path==='/api/workspace-state' && req.method==='GET') return json(res,200,workspaceState(db));
      if (demo && path==='/api/workspace-snapshot' && req.method==='GET') return json(res,200,workspaceSnapshot(db,fileDir));
      if (demo && path==='/api/workspace-restore' && req.method==='POST') {
        restoreWorkspace(db,fileDir,await body(req,256*1024*1024));
        return json(res,200,workspaceState(db));
      }
      if (demo && path==='/api/workspace-import' && req.method==='POST') {
        if (workspaceState(db).revision!==0) throw new Error('Workspace already contains changes');
        const data=await body(req,256*1024*1024);
        if (typeof data.base64!=='string') throw new Error('Choose a backup');
        restoreWorkspace(db,fileDir,snapshotFromArchive(Buffer.from(data.base64,'base64')));
        return json(res,200,workspaceState(db));
      }
      if (req.method === 'GET' && Object.hasOwn(staticFiles,path)) {
        const file = join(root,staticFiles[path]);
        if (!existsSync(file)) return json(res,404,{error:'File not found'});
        res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream'});
        return res.end(readFileSync(file));
      }
      if (req.method === 'GET' && path === '/api/bootstrap') {
        return json(res,200,{catalog,navigation,sections,settings:getSettings(db),providers:demo ? ['Local summary'] : providers(),
          demo, persistence:demo?workspaceState(db):null, originalLogo:existsSync(join(root,staticFiles['/assets/branding/ninth-aecx-logo.png']))});
      }
      if (req.method === 'GET' && path === '/api/dashboard') {
        const id = Number(url.searchParams.get('project')) || null;
        return json(res,200,dashboard(db,id));
      }
      if (req.method === 'GET' && path === '/api/alerts') return json(res,200,alerts(db));
      if (req.method === 'GET' && path === '/api/progress') {
        const project=Number(url.searchParams.get('project')) || null;
        const history=db.prepare('SELECT h.*,p.name AS project_name FROM project_progress_history h JOIN projects p ON p.id=h.project_id ORDER BY h.id').all();
        return json(res,200,project?history.filter(h=>h.project_id===project):history);
      }
      if (req.method === 'GET' && path === '/api/backup') {
        const archive=await backupArchive(db,dataDir);
        res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="ninth-backup.zip"'});
        return res.end(archive);
      }
      if (req.method === 'POST' && path === '/api/alerts/read') {
        const data=await body(req);
        if (typeof data.key!=='string') throw new Error('Alert key required');
        db.prepare('INSERT OR IGNORE INTO alert_reads(key) VALUES (?)').run(data.key);
        return json(res,200,{ok:true});
      }
      if (req.method === 'GET' && path === '/api/export') {
        const table = url.searchParams.get('table') || 'projects';
        if (!catalog[table]) throw new Error('Unknown section');
        const fields = catalog[table].fields;
        const rows = [fields.map(f => f.label), ...listRecords(db,table).map(r => fields.map(f => r[f.name] ?? ''))];
        if (url.searchParams.get('format') === 'xlsx') {
          res.writeHead(200,{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition':'attachment; filename="' + table + '.xlsx"'});
          return res.end(spreadsheet(rows));
        }
        const csv = rows.map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(',')).join('\r\n');
        res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="' + table + '.csv"'});
        return res.end('\uFEFF' + csv);
      }
      const record = path.match(/^\/api\/records\/([a-z_]+)(?:\/(\d+))?$/);
      if (record) {
        const [,table,id] = record;
        if (!catalog[table]) throw new Error('Unknown section');
        if (req.method === 'GET' && !id) return json(res,200,listRecords(db,table));
        if ((req.method === 'POST' && !id) || (req.method === 'PUT' && id)) {
          return json(res,200,saveRecord(db,table,await body(req),id ? Number(id) : null));
        }
        if (req.method === 'DELETE' && id) {
          if (table==='documents') {
            const versions=db.prepare('SELECT stored_name FROM document_versions WHERE document_id = ?').all(Number(id));
            db.exec('BEGIN');
            try {
              db.prepare('DELETE FROM document_versions WHERE document_id = ?').run(Number(id));
              const result=db.prepare('DELETE FROM documents WHERE id = ?').run(Number(id));
              db.exec('COMMIT');
              for (const v of versions) {
                const file=join(fileDir,v.stored_name);
                if (existsSync(file)) unlinkSync(file);
              }
              return json(res,200,{deleted:Number(result.changes)});
            } catch (error) {
              if (db.isTransaction) db.exec('ROLLBACK');
              throw error;
            }
          }
          const previous=table==='milestones'?db.prepare('SELECT project_id FROM milestones WHERE id = ?').get(Number(id)):null;
          const result = db.prepare('DELETE FROM "' + table + '" WHERE id = ?').run(Number(id));
          if (previous) recordProgress(db,previous.project_id);
          return json(res,200,{deleted:Number(result.changes)});
        }
      }
      const setting = path.match(/^\/api\/settings\/([a-zA-Z]+)$/);
      if (setting && req.method === 'PUT' && settingKeys.includes(setting[1])) {
        const value = await body(req);
        saveSetting(db,setting[1],value);
        return json(res,200,{ok:true});
      }
      if (path === '/api/attachments' && req.method === 'GET') {
        const section=url.searchParams.get('section');
        if (!navigation.some(([,page])=>page===section)) throw new Error('Unknown section');
        return json(res,200,db.prepare(`SELECT id,section,record_table,record_id,project_id,filename,mime,created_at
          FROM workspace_attachments WHERE section=? ORDER BY id DESC`).all(section));
      }
      if (path === '/api/attachments' && req.method === 'POST') {
        const data=await body(req), section=String(data.section || '');
        if (!navigation.some(([,page])=>page===section)) throw new Error('Unknown section');
        const table=data.record_table || null, recordId=Number(data.record_id) || null;
        let projectId=Number(data.project_id) || null;
        if (table || recordId) {
          if (!table || !recordId || !sections[section]?.includes(table)) throw new Error('Unknown record');
          const row=db.prepare('SELECT * FROM "'+table+'" WHERE id=?').get(recordId);
          if (!row) throw new Error('Record not found');
          const relatedProject=table==='projects'?row.id:row.project_id;
          if (projectId && relatedProject && projectId!==relatedProject) throw new Error('Project does not match record');
          projectId=relatedProject || projectId;
        }
        if (projectId && !db.prepare('SELECT id FROM projects WHERE id=?').get(projectId)) throw new Error('Project does not exist');
        if (!data.filename || typeof data.base64!=='string') throw new Error('Choose a file');
        const bytes=Buffer.from(data.base64,'base64');
        if (bytes.length>12*1024*1024) throw new Error('File must be smaller than 12 MB');
        const stored=randomUUID(), file=join(fileDir,stored);
        writeFileSync(file,bytes);
        try {
          const result=db.prepare(`INSERT INTO workspace_attachments
            (section,record_table,record_id,project_id,filename,stored_name,mime) VALUES (?,?,?,?,?,?,?)`)
            .run(section,table,recordId,projectId,String(data.filename),stored,String(data.mime || 'application/octet-stream'));
          return json(res,200,{id:Number(result.lastInsertRowid)});
        } catch (error) {
          unlinkSync(file);
          throw error;
        }
      }
      const attachment=path.match(/^\/api\/attachments\/(\d+)$/);
      if (attachment && req.method==='GET') {
        const file=db.prepare('SELECT * FROM workspace_attachments WHERE id=?').get(Number(attachment[1]));
        if (!file) throw new Error('File not found');
        res.writeHead(200,{'Content-Type':'application/octet-stream',
          'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(file.filename)});
        return res.end(readFileSync(join(fileDir,file.stored_name)));
      }
      if (path === '/api/boq-attachments' && req.method === 'GET') {
        const files=db.prepare(`SELECT d.id AS document_id,d.project_id,d.boq_item_id,d.name,
          v.id AS version_id,v.filename,v.created_at FROM documents d JOIN document_versions v ON v.document_id=d.id
          WHERE d.category='BOQ' AND v.version=(SELECT MAX(v2.version) FROM document_versions v2 WHERE v2.document_id=d.id)
          ORDER BY d.id DESC`).all();
        return json(res,200,files);
      }
      if (path === '/api/boq-attachments' && req.method === 'POST') {
        const data=await body(req);
        db.exec('BEGIN');
        try {
          const doc=saveRecord(db,'documents',{project_id:data.project_id,boq_item_id:data.boq_item_id,
            name:data.filename,category:'BOQ',status:'Draft'});
          const version=storeVersion(doc.id,data);
          db.exec('COMMIT');
          return json(res,200,{document_id:doc.id,version_id:version.id});
        } catch (error) {
          if (db.isTransaction) db.exec('ROLLBACK');
          throw error;
        }
      }
      const versions = path.match(/^\/api\/documents\/(\d+)\/versions$/);
      if (versions) {
        const id = Number(versions[1]);
        if (req.method === 'GET') return json(res,200,db.prepare('SELECT id,version,filename,mime,created_at FROM document_versions WHERE document_id = ? ORDER BY version DESC').all(id));
        if (req.method === 'POST') {
          const data = await body(req);
            return json(res,200,storeVersion(id,data));
        }
      }
      const download = path.match(/^\/api\/versions\/(\d+)$/);
      if (download && req.method === 'GET') {
        const v = db.prepare('SELECT * FROM document_versions WHERE id = ?').get(Number(download[1]));
        if (!v) throw new Error('Version not found');
        res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''" + encodeURIComponent(v.filename)});
        return res.end(readFileSync(join(fileDir,v.stored_name)));
      }
      if (path === '/api/assistant' && req.method === 'POST') {
        const data = await body(req);
        const context = projectContext(db,Number(data.project) || null);
        const provider = data.provider || 'Local summary';
        if (demo && provider !== 'Local summary') throw new Error('Provider is unavailable in demo');
        const language=data.language==='th'?'th':'en';
        const answer = provider === 'Local summary' ? localAnswer(data.question,context,language) : await askProvider(provider,String(data.question || ''),context,language);
        return json(res,200,{answer});
      }
      return json(res,404,{error:'Not found'});
    } catch (error) {
      return json(res,400,{error:String(error.message || 'Request failed')});
    }
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  createApp().listen(port,host,() => console.log('NINTH AECX listening on http://' + host + ':' + port + (demo ? ' (fictional demo)' : '')));
}
