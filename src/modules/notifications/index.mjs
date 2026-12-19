import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  notifications: { label:'Notifications', singular:'Notification', group:'Notifications', fields:[
    ref('project_id','Project','projects'), title(), select('priority','Priority',['Normal','Important','Urgent']),
    f('recipient','Recipient'), date('due_date','Due date'), status('Unread','Read'), notes()
  ]}
};
