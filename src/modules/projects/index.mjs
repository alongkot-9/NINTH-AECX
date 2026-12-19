import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  projects: { label: 'Projects', singular: 'Project', group: 'Projects', fields: [
    f('code','Project ID','text',{required:true,unique:true}), title(), f('client','Client'),
    select('type','Project type',['Residential Building','Commercial Building','Office Building','Retail Shop','Kiosk','Exhibition Booth','Interior Design','Renovation']),
    f('building','Building type'), f('structure','Structural system'), num('floors','Floors'), num('area','Floor area (m²)'), num('rooms','Rooms'),
    f('location','Location'), num('contract_value','Contract value'), f('manager','Project manager'), f('design_team','Design team'), f('construction_team','Construction team'),
    date('start_date','Start date'), date('end_date','End date'), status('Planning','Design','Construction','Completed','On hold','At risk'), notes()
  ]}
};
