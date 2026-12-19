import { dashboard } from './analytics.mjs';

export function projectContext(db, projectId) {
  const d = dashboard(db, projectId);
  return {
    scope: projectId ? 'Selected project' : 'Workspace',
    projects:d.projects.map(p => ({code:p.code,name:p.name,status:p.status,progress:p.progress})),
    contract:d.contract, revenue:d.revenue, expenses:d.cost, outstanding:d.outstanding,
    boqTotal:d.boq, pendingDocuments:d.documentsPending, pendingInspections:d.inspectionsPending
  };
}
export function localAnswer(question, context, language='en') {
  if (language==='th') {
    const progress=context.projects.map(p=>p.name+' '+(p.progress===null?'ยังไม่มีความคืบหน้าตามน้ำหนัก':p.progress.toFixed(1)+'%')).join(' · ');
    return 'ขอบเขต: '+(context.scope==='Selected project'?'โครงการที่เลือก':'พื้นที่ทำงาน')+
      ' จำนวน '+context.projects.length+' โครงการ '+(progress?progress+' ':'')+
      'มูลค่าสัญญา '+context.contract.toLocaleString('th-TH')+
      ' รายจ่ายที่บันทึก '+context.expenses.toLocaleString('th-TH')+
      ' รายรับรอดำเนินการ '+context.outstanding.toLocaleString('th-TH')+
      ' เอกสารรออนุมัติ '+context.pendingDocuments+' รายการ งานตรวจรอดำเนินการ '+context.pendingInspections+' รายการ';
  }
  const progress = context.projects.map(p => p.name + ': ' + (p.progress === null ? 'no weighted progress yet' : p.progress.toFixed(1) + '%')).join('; ');
  return 'Scope: ' + context.scope + '. ' + context.projects.length + ' projects. ' +
    (progress ? progress + '. ' : '') + 'Contract value ' + context.contract.toLocaleString() +
    ', recorded expenses ' + context.expenses.toLocaleString() + ', pending incoming payments ' +
    context.outstanding.toLocaleString() + '. Pending documents: ' + context.pendingDocuments +
    '. Pending inspections: ' + context.pendingInspections + '. This is a data summary for your review.';
}
// Provider calls are optional. Only the selected aggregate context is sent.
export async function askProvider(provider, question, context, language='en') {
  const prompt = (language==='th'?'Respond in Thai. ':'')+'Answer using only the supplied project data. Do not make approvals or decisions.\n' +
    JSON.stringify(context) + '\nQuestion: ' + question;
  let response;
  if (provider === 'OpenAI' && process.env.OPENAI_API_KEY) {
    response = await fetch('https://api.openai.com/v1/responses', {
      method:'POST', headers:{'Content-Type':'application/json',Authorization:'Bearer ' + process.env.OPENAI_API_KEY},
      body:JSON.stringify({model:process.env.OPENAI_MODEL || 'gpt-4.1-mini',input:prompt})
    });
    const result = await response.json();
    if (!response.ok) throw new Error('Provider request failed');
    return result.output_text || result.output?.flatMap(o => o.content || []).map(c => c.text || '').join('') || 'No text returned';
  }
  if (provider === 'Gemini' && process.env.GEMINI_API_KEY) {
    response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' +
      (process.env.GEMINI_MODEL || 'gemini-2.5-flash') + ':generateContent', {
      method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})
    });
    const result = await response.json();
    if (!response.ok) throw new Error('Provider request failed');
    return result.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || 'No text returned';
  }
  if (provider === 'Claude' && process.env.ANTHROPIC_API_KEY) {
    response = await fetch('https://api.anthropic.com/v1/messages', {
      method:'POST', headers:{'Content-Type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
      body:JSON.stringify({model:process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',max_tokens:1000,messages:[{role:'user',content:prompt}]})
    });
    const result = await response.json();
    if (!response.ok) throw new Error('Provider request failed');
    return result.content?.map(p => p.text || '').join('') || 'No text returned';
  }
  throw new Error('Provider is not configured');
}
export function providers() {
  return ['Local summary', ...[
    ['OpenAI','OPENAI_API_KEY'],['Gemini','GEMINI_API_KEY'],['Claude','ANTHROPIC_API_KEY']
  ].filter(([,key]) => process.env[key]).map(([name]) => name)];
}
