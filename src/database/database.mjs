import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { catalog } from '../modules/catalog.mjs';

export function openDatabase(path = ':memory:') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive:true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  for (const [table, spec] of Object.entries(catalog)) {
    const columns = spec.fields.map(field => {
      const type = field.type === 'number' ? 'REAL' : field.type === 'ref' ? 'INTEGER' : 'TEXT';
      return '"' + field.name + '" ' + type +
        (field.required ? ' NOT NULL' : '') + (field.unique ? ' UNIQUE' : '') +
        (field.table ? ' REFERENCES "' + field.table + '"(id)' : '');
    });
    db.exec('CREATE TABLE IF NOT EXISTS "' + table + '" (id INTEGER PRIMARY KEY, ' +
      columns.join(', ') + ', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)');
    const existing=new Set(db.prepare('PRAGMA table_info("' + table + '")').all().map(c=>c.name));
    for (const field of spec.fields.filter(f=>!existing.has(f.name))) {
      const type=field.type==='number'?'REAL':field.type==='ref'?'INTEGER':'TEXT';
      db.exec('ALTER TABLE "'+table+'" ADD COLUMN "'+field.name+'" '+type+
        (field.table?' REFERENCES "'+field.table+'"(id)':''));
    }
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS alert_reads (key TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS project_progress_history (
      id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      progress REAL NOT NULL, recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS document_versions (
      id INTEGER PRIMARY KEY, document_id INTEGER NOT NULL REFERENCES documents(id),
      version INTEGER NOT NULL, filename TEXT NOT NULL, stored_name TEXT NOT NULL,
      mime TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(document_id, version)
    );
    CREATE TABLE IF NOT EXISTS workspace_attachments (
      id INTEGER PRIMARY KEY, section TEXT NOT NULL, record_table TEXT, record_id INTEGER,
      project_id INTEGER REFERENCES projects(id), filename TEXT NOT NULL, stored_name TEXT NOT NULL,
      mime TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  return db;
}

export function listRecords(db, table) {
  if (!catalog[table]) throw new Error('Unknown section');
  return db.prepare('SELECT * FROM "' + table + '" ORDER BY id DESC').all();
}
export function recordProgress(db,projectId) {
  if (!projectId) return;
  const value=db.prepare('SELECT SUM(weight * progress) AS weighted, SUM(weight) AS weight FROM milestones WHERE project_id = ?').get(projectId);
  if (value.weight) db.prepare('INSERT INTO project_progress_history(project_id,progress) VALUES (?,?)').run(projectId,value.weighted/value.weight);
}

export function saveRecord(db, table, input, id = null) {
  const spec = catalog[table];
  if (!spec) throw new Error('Unknown section');
  const data = {};
  for (const field of spec.fields) {
    let value = input[field.name];
    if (value === '' || value === undefined || value === null) {
      if (field.required) throw new Error(field.label + ' is required');
      data[field.name] = null;
      continue;
    }
    if (field.type === 'number' || field.type === 'ref') {
      value = Number(value);
      if (!Number.isFinite(value) || value < 0 || (field.max !== undefined && value > field.max))
        throw new Error(field.label + ' is outside the allowed range');
      if (field.type === 'ref') {
        if (!Number.isInteger(value) || !db.prepare('SELECT id FROM "' + field.table + '" WHERE id = ?').get(value))
          throw new Error(field.label + ' does not exist');
      }
    } else {
      value = String(value).trim();
      if (field.required && !value) throw new Error(field.label + ' is required');
      if (field.options && !field.options.includes(value)) throw new Error('Invalid ' + field.label);
      if (field.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Invalid date');
    }
    data[field.name] = value;
  }
  if (data.start_date && data.end_date && data.end_date < data.start_date) throw new Error('End date must follow start date');
  if (data.project_id) {
    for (const field of spec.fields.filter(f=>f.table && f.table!=='projects' && data[f.name])) {
      if (!catalog[field.table]?.fields.some(f=>f.name==='project_id')) continue;
      const related=db.prepare('SELECT project_id FROM "'+field.table+'" WHERE id = ?').get(data[field.name]);
      if (related && related.project_id!==data.project_id) throw new Error(field.label+' belongs to another project');
    }
  }
  if (table === 'milestones' && data.status === 'Completed' && data.progress !== 100)
    throw new Error('Completed milestones must have 100% progress');
  const names = Object.keys(data);
  const previous=table==='milestones' && id!==null?db.prepare('SELECT project_id FROM milestones WHERE id = ?').get(id):null;
  if (id !== null) {
    const result = db.prepare('UPDATE "' + table + '" SET ' + names.map(n => '"' + n + '" = ?').join(', ') +
      ', updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(...Object.values(data), id);
    if (!result.changes) throw new Error('Record not found');
  } else {
    id = Number(db.prepare('INSERT INTO "' + table + '" (' + names.map(n => '"' + n + '"').join(', ') +
      ') VALUES (' + names.map(() => '?').join(', ') + ')').run(...Object.values(data)).lastInsertRowid);
  }
  if (table==='milestones') {
    if (previous && previous.project_id!==data.project_id) recordProgress(db,previous.project_id);
    recordProgress(db,data.project_id);
  }
  return db.prepare('SELECT * FROM "' + table + '" WHERE id = ?').get(id);
}

export function getSettings(db) {
  return Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map(row => [row.key, JSON.parse(row.value)]));
}
export function saveSetting(db, key, value) {
  db.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .run(key, JSON.stringify(value));
}
