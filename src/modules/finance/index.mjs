import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  expenses: { label:'Expenses', singular:'Expense', group:'Financial Management', fields:[
    project(), milestone(), title(), select('category','Category',['Material','Labor','Subcontractor','Operations','Other']),
    num('amount','Amount',true), date('expense_date','Expense date'), notes()
  ]},
  payments: { label:'Payments', singular:'Payment', group:'Financial Management', fields:[
    project(), title(), select('direction','Direction',['Incoming','Outgoing']), num('amount','Amount',true),
    date('payment_date','Payment date'), status('Pending','Paid'), notes()
  ]}
};
