import { backup, DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, readdirSync, unlinkSync, rmdirSync, existsSync, mkdirSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zip } from '../utils/spreadsheet.mjs';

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
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if (process.argv[2]!=='restore' || !process.argv[3] || !process.argv[4]) {
    console.error('Usage: node src/database/backup.mjs restore <extracted-folder> <new-data-folder>');
    process.exitCode=1;
  } else restoreDirectory(process.argv[3],process.argv[4]);
}
