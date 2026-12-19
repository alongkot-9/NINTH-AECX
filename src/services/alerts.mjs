import { boqTotal } from './analytics.mjs';
export function alerts(db) {
  const rows=t=>db.prepare('SELECT * FROM "'+t+'"').all();
  const result=[];
  const add=(key,name,project_id,priority,section)=>result.push({key,name,project_id,priority,section});
  const today=new Date().toISOString().slice(0,10);
  const soon=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
  for (const p of rows('projects')) {
    if (p.end_date && p.status!=='Completed' && p.end_date<=soon)
      add('project:'+p.id+':'+p.end_date,(p.end_date<today?'Overdue: ':'Deadline approaching: ')+p.name,p.id,p.end_date<today?'Urgent':'Important','projects');
    const items=rows('boq_items').filter(i=>i.project_id===p.id);
    const budget=items.reduce((n,i)=>n+boqTotal(i),0);
    const actual=rows('expenses').filter(i=>i.project_id===p.id).reduce((n,i)=>n+(i.amount || 0),0);
    if (budget && actual>budget) add('budget:'+p.id,'Expenses exceed BOQ estimate: '+p.name,p.id,'Urgent','boq');
  }
  for (const d of rows('documents').filter(d=>d.status==='Pending approval'))
    add('document:'+d.id,'Document pending approval: '+d.name,d.project_id,'Important','documents');
  for (const p of rows('purchase_orders').filter(p=>p.status==='Requested'))
    add('order:'+p.id,'Purchase request pending: '+p.name,p.project_id,'Normal','procurement');
  for (const i of rows('inspections').filter(i=>i.status==='Failed' || i.status==='Action required'))
    add('inspection:'+i.id,'Inspection needs action: '+(i.work || i.id),i.project_id,'Important','quality');
  for (const p of rows('payments').filter(p=>p.status==='Pending' && p.payment_date && p.payment_date<=soon))
    add('payment:'+p.id+':'+p.payment_date,'Payment due: '+p.name,p.project_id,'Important','finance');
  const read=new Set(db.prepare('SELECT key FROM alert_reads').all().map(r=>r.key));
  return result.map(a=>({...a,read:read.has(a.key)}));
}
