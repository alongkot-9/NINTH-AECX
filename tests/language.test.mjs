import test from 'node:test';
import assert from 'node:assert/strict';
import {translate,localizeHtml} from '../src/i18n/language.mjs';
import {catalog,navigation} from '../src/modules/catalog.mjs';

test('all navigation and form labels have Thai translations',()=>{
  const labels=[...navigation.map(n=>n[0]),...Object.values(catalog).flatMap(s=>[s.label,s.singular,...s.fields.map(f=>f.label)])];
  for (const label of labels) assert.notEqual(translate(label,'th'),label,label);
});
test('localization preserves form values and user content',()=>{
  const html='<button aria-label="Global search">Search</button><span translate="no">Design</span>'+
    '<textarea>Name</textarea><select><option>In progress</option><option value="Design">Design</option></select>';
  const thai=localizeHtml(html,'th');
  assert.match(thai,/aria-label="ค้นหาทั้งระบบ"/);
  assert.match(thai,/>ค้นหา</);
  assert.match(thai,/<span translate="no">Design<\/span>/);
  assert.match(thai,/<textarea>Name<\/textarea>/);
  assert.match(thai,/<option value="In progress">กำลังดำเนินการ<\/option>/);
  assert.match(thai,/<option value="Design">ออกแบบ<\/option>/);
  assert.equal(localizeHtml(html,'en'),html);
  assert.equal(translate('Add Project','th'),'เพิ่ม โครงการ');
});
