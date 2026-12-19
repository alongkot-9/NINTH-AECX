import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  suppliers: { label:'Suppliers', singular:'Supplier', group:'Supplier Management', fields:[
    title(), f('contact','Contact person'), f('email','Email','email'), f('phone','Phone'), f('address','Address'), notes()
  ]}
};
