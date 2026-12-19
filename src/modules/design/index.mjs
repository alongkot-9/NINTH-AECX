import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  design_revisions: { label:'Design revisions', singular:'Revision', group:'Design Management', fields:[
    project(), select('stage','Stage',['2D Floor Plan','3D Model']), f('revision','Revision number','text',{required:true}),
    date('created_date','Prepared date'), date('presentation_date','Presentation date'), f('owner','Responsible person'),
    f('feedback','Client feedback','textarea'), f('materials','Materials and colors','textarea'), status('Draft','Presented','Approved','Revision requested'), notes()
  ]},
  design_services: { label:'Design services', singular:'Service', group:'Design Management', fields:[
    project(), title(), num('fee','Service fee'), num('deposit','Deposit'), date('handover_date','Handover date'), status('Planned','In progress','Completed'), notes()
  ]}
};
