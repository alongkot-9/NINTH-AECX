import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  inspections: { label:'Inspections', singular:'Inspection', group:'Quality Control', fields:[
    project(), milestone(), date('inspection_date','Inspection date'), f('inspector','Inspector'), f('location','Location'),
    f('work','Work inspected','textarea'), status('Pending','Passed','Failed','Action required'), f('actions','Corrective actions','textarea'), f('owner','Responsible person'), notes()
  ]},
  defects: { label:'Defects', singular:'Defect', group:'Quality Control', fields:[
    project(), milestone(), title(), f('owner','Responsible person'), date('due_date','Due date'),
    status('Open','In progress','Closed'), f('actions','Corrective actions','textarea'), notes()
  ]},
  warranties: { label:'Warranties', singular:'Warranty', group:'Quality Control', fields:[
    project(), title(), date('start_date','Start date'), date('end_date','End date'), f('provider','Provider'), status('Active','Expired','Closed'), notes()
  ]}
};
