import { backup, DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, readdirSync, unlinkSync, rmdirSync, existsSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zip } from '../utils/spreadsheet.mjs';
import { openDatabase } from './database.mjs';
import { initializePersistence, workspaceSnapshot } from './persistence.mjs';

export async function backupArchive(db, dataDir) {
  const temp=mkdtempSync(join(tmpdir(),'ninth-backup-'));
  const snapshot=join(temp,'ninth.sqlite');
  try {
    await backup(db,snapshot);
    const files={'ninth.sqlite':readFileSync(snapshot)};
    const dir=join(dataDir,'project-documents');
    if (existsSync(dir)) for (const name of readdirSync(dir,{withFileTypes:true})) {
      if (name.isFile()) files['project-documents/'+name.name]=readFileSync(join(dir,name.name));
    }
    return zip(files);
  } finally {
    if (existsSync(snapshot)) unlinkSync(snapshot);
    rmdirSync(temp);
  }
}
// Restore an extracted archive to a new directory. Existing data is left untouched.
export function restoreDirectory(source,destination) {
  const from=resolve(source), to=resolve(destination);
  if (from===to || existsSync(to)) throw new Error('Destination must be a new directory');
  if (!existsSync(join(from,'ninth.sqlite'))) throw new Error('Backup database not found');
  const db=new DatabaseSync(join(from,'ninth.sqlite'),{readOnly:true});
  try { db.prepare('SELECT count(*) FROM projects').get(); } finally { db.close(); }
  mkdirSync(to,{recursive:true});
  cpSync(join(from,'ninth.sqlite'),join(to,'ninth.sqlite'));
  if (existsSync(join(from,'project-documents'))) cpSync(join(from,'project-documents'),join(to,'project-documents'),{recursive:true});
}
// Read the uncompressed ZIP format produced by backupArchive.
export function snapshotFromArchive(bytes) {
  const entries=new Map();
  let offset=0;
  while (offset+30<=bytes.length && bytes.readUInt32LE(offset)===0x04034b50) {
    const flags=bytes.readUInt16LE(offset+6), method=bytes.readUInt16LE(offset+8);
    const size=bytes.readUInt32LE(offset+18), nameSize=bytes.readUInt16LE(offset+26), extra=bytes.readUInt16LE(offset+28);
    const start=offset+30+nameSize+extra, end=start+size;
    if (flags || method!==0 || end>bytes.length) throw new Error('Unsupported backup archive');
    const name=bytes.subarray(offset+30,offset+30+nameSize).toString('utf8');
    entries.set(name,bytes.subarray(start,end));
    offset=end;
  }
  if (!entries.has('ninth.sqlite')) throw new Error('Backup database not found');
  const temp=mkdtempSync(join(tmpdir(),'ninth-import-')), folder=join(temp,'project-documents');
  let db;
  try {
    mkdirSync(folder);
    writeFileSync(join(temp,'ninth.sqlite'),entries.get('ninth.sqlite'));
    for (const [name,data] of entries) {
      const match=name.match(/^project-documents\/([0-9a-f-]{36})$/i);
      if (match) writeFileSync(join(folder,match[1]),data);
    }
    db=openDatabase(join(temp,'ninth.sqlite'));
    initializePersistence(db);
    const snapshot=workspaceSnapshot(db,folder);
    snapshot.revision=Math.max(1,snapshot.revision);
    return snapshot;
  } finally {
    if (db) db.close();
    rmSync(temp,{recursive:true,force:true});
  }
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if (process.argv[2]!=='restore' || !process.argv[3] || !process.argv[4]) {
    console.error('Usage: node src/database/backup.mjs restore <extracted-folder> <new-data-folder>');
    process.exitCode=1;
  } else restoreDirectory(process.argv[3],process.argv[4]);
}
