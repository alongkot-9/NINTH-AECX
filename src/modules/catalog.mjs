import { records as module0 } from './projects/index.mjs';
import { records as module1 } from './design/index.mjs';
import { records as module2 } from './construction/index.mjs';
import { records as module3 } from './quality-control/index.mjs';
import { records as module4 } from './boq/index.mjs';
import { records as module5 } from './suppliers/index.mjs';
import { records as module6 } from './procurement/index.mjs';
import { records as module7 } from './finance/index.mjs';
import { records as module8 } from './documents/index.mjs';
import { records as module9 } from './notifications/index.mjs';
export const catalog = { ...module0, ...module1, ...module2, ...module3, ...module4, ...module5, ...module6, ...module7, ...module8, ...module9 };
export const navigation = [
  ['Dashboard','dashboard'],['Projects','projects'],['Design Management','design'],['Construction Management','construction'],
  ['Project Tracking','tracking'],['BOQ & Cost Management','boq'],['Procurement','procurement'],['Supplier Management','suppliers'],
  ['Quality Control','quality'],['Documents','documents'],['Financial Management','finance'],['Reports & Analytics','reports'],
  ['AI Assistant','ai'],['Notifications','notifications'],['Settings','settings']
];
export const sections = {
  projects:['projects'], design:['design_revisions','design_services'], construction:['milestones','inspections'],
  tracking:['milestones'], boq:['boq_items'], procurement:['purchase_requests','quotations','purchase_orders','materials','receipts'], suppliers:['suppliers'],
  quality:['inspections','defects','warranties'], documents:['documents'], finance:['expenses','payments'], notifications:['notifications']
};
