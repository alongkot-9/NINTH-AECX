import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  documents: { label:'Documents', singular:'Document', group:'Documents', fields:[
    project(), title(), ref('boq_item_id','BOQ item','boq_items'), milestone(), ref('inspection_id','Inspection','inspections'), ref('defect_id','Defect','defects'),
    ref('revision_id','Design revision','design_revisions'),
    select('category','Category',['Construction Contract','Design Contract','BOQ','Construction Drawing','Shop Drawing','Material Specification','Inspection Report','Site Photo','3D Model','Rendering','Payment Record','Handover','Warranty','Additional']),
    status('Draft','Pending approval','Approved','Rejected'), notes()
  ]}
};
