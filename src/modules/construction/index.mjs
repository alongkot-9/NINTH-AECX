import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  milestones: { label:'Milestones', singular:'Milestone', group:'Construction Management', fields:[
    project(), f('number','Milestone number','text',{required:true}), title(), f('team','Responsible team'), num('labor_cost','Labor cost'),
    num('budget','Budget allocation'), num('weight','Progress weight',true), num('payment_percent','Payment percentage',false,100),
    date('start_date','Start date'), date('end_date','End date'), date('completed_date','Completed date'),
    num('progress','Progress (%)',true,100), f('checklist','Checklist (one item per line)','textarea'),
    f('holidays','Holidays (YYYY-MM-DD, one per line)','textarea'), status('Planned','In progress','Completed','Delayed'), notes()
  ]}
};
