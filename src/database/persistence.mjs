import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { catalog } from '../modules/catalog.mjs';

const tables=[...Object.keys(catalog),'settings','alert_reads','project_progress_history','document_versions','workspace_attachments'];
const storedName=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function initializePersistence(db,{demo=false,seed=()=>{}}={}) {
  db.exec(`CREATE TABLE IF NOT EXISTS workspace_meta (
    id INTEGER PRIMARY KEY CHECK(id=1), generation TEXT NOT NULL, revision INTEGER NOT NULL
  )`);
  if (!db.prepare('SELECT id FROM workspace_meta WHERE id=1').get()) {
    const existing=Boolean(db.prepare('SELECT id FROM projects LIMIT 1').get() ||
      db.prepare('SELECT key FROM settings LIMIT 1').get());
    if (demo && !existing) seed(db);
    db.prepare('INSERT INTO workspace_meta VALUES (1,?,?)').run(randomUUID(),existing?1:0);
  }
  for (const table of tables) for (const operation of ['INSERT','UPDATE','DELETE']) {
    db.exec(`CREATE TRIGGER IF NOT EXISTS "workspace_${table}_${operation}" AFTER ${operation} ON "${table}"
      BEGIN UPDATE workspace_meta SET revision=revision+1 WHERE id=1; END`);
  }
}
export function workspaceState(db) {
  return db.prepare('SELECT generation,revision FROM workspace_meta WHERE id=1').get();
}
export function workspaceSnapshot(db,fileDir) {
  const data=Object.fromEntries(tables.map(table=>[table,db.prepare('SELECT * FROM "'+table+'"').all()]));
  const files={};
  for (const row of [...data.document_versions,...data.workspace_attachments]) {
    if (!storedName.test(row.stored_name)) throw new Error('Invalid stored file name');
    files[row.stored_name]=readFileSync(join(fileDir,row.stored_name)).toString('base64');
  }
  return {...workspaceState(db),tables:data,files};
}
// Only a newly initialized demo can be recovered automatically.
export function restoreWorkspace(db,fileDir,snapshot) {
  if (workspaceState(db).revision!==0) throw new Error('Workspace already contains changes');
  if (!snapshot || typeof snapshot.generation!=='string' || !Number.isSafeInteger(snapshot.revision) || snapshot.revision<1 ||
      !snapshot.tables || !snapshot.files || tables.some(t=>!Array.isArray(snapshot.tables[t])))
    throw new Error('Invalid workspace backup');
  const names=new Set([...snapshot.tables.document_versions,...snapshot.tables.workspace_attachments].map(r=>r.stored_name));
  for (const name of names) if (!storedName.test(name) || typeof snapshot.files[name]!=='string')
    throw new Error('Backup file is missing');
  const written=[];
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec('PRAGMA defer_foreign_keys=ON');
    for (const table of [...tables].reverse()) db.exec('DELETE FROM "'+table+'"');
    for (const table of tables) {
      const columns=db.prepare('PRAGMA table_info("'+table+'")').all().map(c=>c.name);
      const statement=db.prepare('INSERT INTO "'+table+'" ('+columns.map(c=>'"'+c+'"').join(',')+
        ') VALUES ('+columns.map(()=>'?').join(',')+')');
      for (const row of snapshot.tables[table]) statement.run(...columns.map(c=>row[c] ?? null));
    }
    for (const name of names) {
      const path=join(fileDir,name), bytes=Buffer.from(snapshot.files[name],'base64');
      if (existsSync(path)) {
        if (!readFileSync(path).equals(bytes)) throw new Error('File already exists');
      } else {writeFileSync(path,bytes,{flag:'wx'});written.push(path);}
    }
    db.prepare('UPDATE workspace_meta SET generation=?,revision=? WHERE id=1').run(snapshot.generation,snapshot.revision);
    db.exec('COMMIT');
  } catch (error) {
    if (db.isTransaction) db.exec('ROLLBACK');
    for (const path of written) unlinkSync(path);
    throw error;
  }
}
