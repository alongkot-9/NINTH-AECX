export function weightedProgress(milestones) {
  const total = milestones.reduce((sum, m) => sum + (m.weight || 0), 0);
  return total ? milestones.reduce((sum, m) => sum + (m.weight || 0) * (m.progress || 0), 0) / total : null;
}
export function boqTotal(item) {
  return (item.quantity || 0) * ((item.material_cost || 0) + (item.labor_cost || 0) + (item.subcontract_cost || 0));
}
export function dashboard(db, projectId = null) {
  const rows = table => db.prepare('SELECT * FROM "' + table + '"').all()
    .filter(r => !projectId || (table === 'projects' ? r.id === projectId : r.project_id === projectId));
  const projects = rows('projects'), milestones = rows('milestones'), payments = rows('payments'), expenses = rows('expenses');
  const sum = (items, field) => items.reduce((n, item) => n + (item[field] || 0), 0);
  const revenue = sum(payments.filter(p => p.direction === 'Incoming' && p.status === 'Paid'), 'amount');
  const cost = sum(expenses, 'amount');
  const today = new Date().toISOString().slice(0,10);
  return {
    count: projects.length, design: projects.filter(p => p.status === 'Design').length,
    construction: projects.filter(p => p.status === 'Construction').length,
    completed: projects.filter(p => p.status === 'Completed').length,
    risk: projects.filter(p => p.status === 'At risk').length,
    delayed: projects.filter(p => p.end_date && p.end_date < today && p.status !== 'Completed').length,
    contract: sum(projects,'contract_value'), revenue, cost, profit:revenue-cost,
    outstanding:sum(payments.filter(p => p.direction === 'Incoming' && p.status === 'Pending'),'amount'),
    purchasePending:rows('purchase_orders').filter(p => ['Requested','Quoted'].includes(p.status)).length,
    inspectionsPending:rows('inspections').filter(p => p.status !== 'Passed').length,
    documentsPending:rows('documents').filter(p => p.status === 'Pending approval').length,
    projects:projects.map(p => ({ ...p, progress:weightedProgress(milestones.filter(m => m.project_id === p.id)) })),
    progress:weightedProgress(milestones),
    boq:rows('boq_items').reduce((n,i) => n + boqTotal(i),0),
    activity: [...projects.map(p => ({label:p.name, section:'Projects', time:p.updated_at})),
      ...['design_revisions','milestones','inspections','documents','purchase_orders','expenses','payments','defects'].flatMap(t =>
        rows(t).map(r => ({label:r.name || r.revision || r.work || 'Inspection',section:t,time:r.updated_at}))) ]
      .sort((a,b) => b.time.localeCompare(a.time)).slice(0,8)
  };
}
