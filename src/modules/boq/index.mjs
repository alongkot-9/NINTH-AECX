import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  boq_items: { label:'BOQ items', singular:'BOQ item', group:'BOQ & Cost Management', fields:[
    project(), milestone(), f('number','Item number','text',{required:true}), title(), f('category','Work category'),
    num('quantity','Quantity',true), select('unit','Unit',['Piece','Set','Meter','Square Meter','Cubic Meter','Kilogram','Lump Sum']),
    num('material_cost','Material per unit'), num('labor_cost','Labor per unit'), num('subcontract_cost','Subcontract per unit'), num('actual_cost','Actual cost'), notes()
  ]}
};
