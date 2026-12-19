import { f, select, ref, num, date, title, project, milestone, notes, status } from '../fields.mjs';
export const records = {
  materials: { label:'Materials', singular:'Material', group:'Procurement', fields:[
    title(), f('code','Material code','text',{required:true,unique:true}), f('unit','Unit'),
    num('stock','Opening stock quantity'), num('unit_cost','Reference unit cost'), notes()
  ]},
  purchase_requests: { label:'Purchase requests', singular:'Purchase request', group:'Procurement', fields:[
    project(), milestone(), title(), ref('material_id','Material','materials'), num('quantity','Quantity',true),
    date('needed_date','Required date'), status('Draft','Requested','Approved','Closed'), notes()
  ]},
  quotations: { label:'Quotations', singular:'Quotation', group:'Procurement', fields:[
    project(), milestone(), ref('supplier_id','Supplier','suppliers',true), ref('request_id','Purchase request','purchase_requests'),
    f('number','Quotation number','text',{required:true}), num('amount','Quoted amount',true), date('valid_until','Valid until'),
    status('Received','Selected','Expired'), notes()
  ]},
  purchase_orders: { label:'Purchase orders', singular:'Purchase order', group:'Procurement', fields:[
    project(), milestone(), ref('supplier_id','Supplier','suppliers'), ref('quotation_id','Quotation','quotations'), f('number','Order number','text',{required:true}), title(),
    num('amount','Order amount',true), date('delivery_date','Delivery date'), status('Requested','Quoted','Ordered','Delivered','Cancelled'), notes()
  ]},
  receipts: { label:'Material receipts', singular:'Material receipt', group:'Procurement', fields:[
    project(), milestone(), ref('order_id','Purchase order','purchase_orders'), ref('material_id','Material','materials',true),
    num('quantity','Received quantity',true), date('received_date','Received date'), f('receiver','Received by'), notes()
  ]}
};
