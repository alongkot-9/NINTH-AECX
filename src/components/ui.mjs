const paths = {
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  projects:'<path d="M3 7h7l2 3h9v10H3z"/><path d="M3 7V4h7l2 3h7v3"/>',
  design:'<path d="m3 21 5-14 4 4-5 10zM8 7l3-4 10 10-4 4zM15 7l-3 3M18 10l-3 3"/>',
  construction:'<path d="M3 18h18M5 18V9l7-5 7 5v9M9 18v-7h6v7M2 21h20"/>',
  tracking:'<path d="M3 17l5-5 4 3 8-10M15 5h5v5"/>',
  boq:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 3h2m4 0h2"/>',
  procurement:'<path d="M3 5h3l2 11h10l3-8H7M9 20h.1M17 20h.1"/>',
  suppliers:'<path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h1m4 0h1m-6 4h1m4 0h1m-5 7v-4h4v4"/>',
  quality:'<path d="M12 3l8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/>',
  documents:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7"/>',
  finance:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h1m10 6h1"/>',
  reports:'<path d="M3 21h18M6 18v-6h3v6m3 0V7h3v11m3 0V3h3v15"/>',
  ai:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/>',
  notifications:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="currentColor"/><circle cx="15" cy="17" r="2.5" fill="currentColor"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  edit:'<path d="m4 16 12-12 4 4L8 20H4zM13 7l4 4"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>'
};
export function icon(name) {
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || paths.layers) + '</svg>';
}
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export function literal(value) {
  return '<span translate="no">'+esc(value)+'</span>';
}
export function architectureArt() {
  // An axonometric study of a building, used as a decorative illustration.
  const point=(x,y,z) => [190+x*1.08-y*.82,160+x*.27+y*.41-z*.98];
  const line=(a,b,opacity=1) => '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" opacity="'+opacity+'"/>';
  let lines='';
  for (let i=0;i<=10;i++) {
    const x=i*17;
    lines+=line(point(x,0,0),point(x,0,116),.7);
    lines+=line(point(x,0,116),point(x,78,116),.45);
  }
  for (let i=0;i<=6;i++) {
    const y=i*13;
    lines+=line(point(0,y,0),point(0,y,116),.7);
    lines+=line(point(0,y,116),point(170,y,116),.4);
  }
  for (let z=0;z<=116;z+=14.5) {
    lines+=line(point(0,0,z),point(170,0,z),1);
    lines+=line(point(0,0,z),point(0,78,z),1);
  }
  lines+=line(point(170,0,0),point(170,0,116),1.4)+line(point(0,78,0),point(0,78,116),1.4);
  for (let i=0;i<7;i++) {
    lines+=line(point(-20,i*18-15,-7),point(194,i*18-15,-7),.25);
    lines+=line(point(i*32-15,-15,-7),point(i*32-15,99,-7),.25);
  }
  return '<svg class="hero-art" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g fill="none" stroke="#d5af65" stroke-width="1">'+lines+'</g></svg>';
}
