export function startWorkspaceSync(canRefresh,refresh) {
  setInterval(async()=>{
    if (!canRefresh()) return;
    try {await refresh();} catch { /* The next interval retries. */ }
  },30000);
  const tick=()=>{
    const clock=document.querySelector('#workspace-clock');
    if (clock) clock.textContent=new Intl.DateTimeFormat(document.documentElement.lang==='th'?'th-TH':'en',
      {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date());
  };
  tick();
  setInterval(tick,1000);
}
