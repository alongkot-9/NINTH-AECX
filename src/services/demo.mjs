import { saveRecord, saveSetting } from '../database/database.mjs';

// Explicit fictional data, used only when the demo is requested.
export function seedDemo(db) {
  saveSetting(db, 'demo', true);
  const add = (table, data) => saveRecord(db, table, data);
  const a = add('projects',{code:'NX-001',name:'Atrium Residence',client:'Demo client',type:'Residential Building',area:1850,floors:4,contract_value:18500000,manager:'Design team',start_date:'2026-09-01',end_date:'2027-06-30',status:'Construction'});
  const b = add('projects',{code:'NX-002',name:'Meridian Office',client:'Demo client',type:'Office Building',area:3200,floors:6,contract_value:32700000,manager:'Project team',start_date:'2026-10-01',end_date:'2027-12-31',status:'Design'});
  const c = add('projects',{code:'NX-003',name:'Gallery Pavilion',client:'Demo client',type:'Exhibition Booth',area:420,floors:1,contract_value:4200000,start_date:'2026-08-01',end_date:'2026-12-30',status:'Planning'});
  const m = add('milestones',{project_id:a.id,number:'01',name:'Foundation',weight:30,progress:100,status:'Completed',budget:5550000});
  add('milestones',{project_id:a.id,number:'02',name:'Structure',weight:45,progress:65,status:'In progress',budget:8325000});
  add('milestones',{project_id:a.id,number:'03',name:'Finishing',weight:25,progress:0,status:'Planned',budget:4625000});
  add('design_revisions',{project_id:b.id,stage:'2D Floor Plan',revision:'R02',status:'Presented',owner:'Design team'});
  add('inspections',{project_id:a.id,milestone_id:m.id,work:'Foundation inspection',status:'Passed'});
  add('documents',{project_id:b.id,name:'Concept drawings',category:'Construction Drawing',status:'Pending approval'});
  const s = add('suppliers',{name:'Example Materials',contact:'Demo contact'});
  add('purchase_orders',{project_id:a.id,supplier_id:s.id,number:'PO-001',name:'Structural materials',amount:240000,status:'Requested'});
  add('boq_items',{project_id:a.id,milestone_id:m.id,number:'B01',name:'Concrete',quantity:120,unit:'Cubic Meter',material_cost:2200,labor_cost:350});
  add('expenses',{project_id:a.id,name:'Foundation works',category:'Labor',amount:950000});
  add('payments',{project_id:a.id,name:'Mobilization',direction:'Incoming',amount:3700000,status:'Paid'});
  add('payments',{project_id:b.id,name:'Design installment',direction:'Incoming',amount:450000,status:'Pending'});
  add('defects',{project_id:a.id,name:'Concrete surface review',status:'Open'});
  add('notifications',{project_id:c.id,name:'Review planning schedule',priority:'Normal',status:'Unread'});
}
