export function workspaceLayout({state,brand,navHtml,pageLabel,icon,esc,literal,content}) {
  const profile=state.settings.profile || {}, company=state.settings.company || {};
  const projects=state.rows.projects || [];
  const selected=projects.find(p=>String(p.id)===state.project);
  const avatar=state.settings.profileImage?.data;
  const initials=(profile.name || 'Workspace').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
  return '<div class="shell"><div class="side-backdrop '+(state.menu?'open':'')+'" data-act="menu"></div>'+
    '<aside class="sidebar '+(state.menu?'open':'')+'"><div class="brand">'+brand()+'</div><div class="side-scroll">'+
    '<button class="nav-item mobile-switch" data-act="switch">'+icon('projects')+'Switch project</button>'+navHtml()+
    (!state.installed?'<button class="nav-item" data-act="install-app">'+icon('download')+'Install app</button>':'')+'</div>'+
    '<div class="side-bottom '+(state.settings.companyLogo?.data?'with-logo':'')+'">'+
    (state.settings.companyLogo?.data?'<img class="company-mark" style="width:'+Number(state.settings.companyLogo.width || 100)+'px;align-self:'+
      (state.settings.companyLogo.position==='right'?'end':state.settings.companyLogo.position==='center'?'center':'start')+
      '" src="'+esc(state.settings.companyLogo.data)+'" alt="">':icon('suppliers'))+'<span>'+(company.name?literal(company.name):'Company workspace')+'</span></div></aside>'+
    '<div class="workspace"><header class="topbar"><button class="icon-btn menu-toggle" data-act="menu" aria-label="Open navigation">'+icon('menu')+'</button>'+
    '<div class="crumb"><span>Workspace</span>'+icon('chevron')+'<strong>'+esc(pageLabel())+'</strong></div>'+
    '<div class="top-actions"><time class="header-clock" id="workspace-clock"></time><button class="quiet" data-act="search" aria-label="Global search">'+icon('search')+'<span class="search-label">Search</span></button>'+
    '<select id="language-select" class="language-select" aria-label="Language">'+
    '<option value="en" '+(state.language==='en'?'selected':'')+'>EN</option><option value="th" '+(state.language==='th'?'selected':'')+'>ไทย</option></select>'+
    (!state.installed?'<button class="icon-btn" data-act="install-app" title="Install app" aria-label="Install app">'+icon('download')+'</button>':'')+
    '<button class="switcher" data-act="switch" aria-label="Switch project">'+icon('projects')+'<span>'+(selected?literal(selected.name):'All projects')+'</span>'+icon('down')+'</button>'+
    '<button class="icon-btn" data-act="navigate" data-page="notifications" aria-label="Notifications">'+icon('notifications')+'</button>'+
    '<button class="top-profile" data-act="navigate" data-page="settings" aria-label="User settings"><span class="avatar">'+
    (avatar?'<img src="'+esc(avatar)+'" alt="">':esc(initials))+'</span><span class="profile-text">'+(profile.name?literal(profile.name):'Workspace')+
    '<small>'+(profile.title?literal(profile.title):'Local workspace')+'</small></span></button></div></header><main>'+(
      state.demo?'<div class="demo-banner">'+icon('layers')+'<span>Public demonstration · All projects and changes are fictional and shared. Do not enter real information.</span>'+
        (state.saveStatus?'<small class="save-status">'+({ready:'Automatic backup ready',saved:'Saved on this device',
          unavailable:'Device backup unavailable',conflict:'Previous device backup kept'}[state.saveStatus] || '')+'</small>':'')+'</div>':''
    )+content+'</main></div></div>';
}
