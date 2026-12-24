const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const desktop=$('#desktop'), wins=$$('.window'), tasks=$('#taskbar-apps'), menu=$('#start-menu'), start=$('#start-button');
const GH='https://github.com/paesarantes';
let order=[], prefs={wallpaper:'oceano',theme:'classic',motion:true,welcome:true,sound:false,volume:.5};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('duds-prefs')))}catch{}

function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
const byId=id=>wins.find(w=>w.dataset.id===id);
const title=w=>$('.window-titlebar > span',w).textContent;
// Pilha de foco: o último da lista fica na frente, sem z-index crescendo sem limite.
function render(){
  order.forEach((w,i)=>w.style.zIndex=10+i);
  const active=order.filter(w=>!w.hidden).at(-1);
  wins.forEach(w=>w.classList.toggle('inactive',w!==active));
  tasks.replaceChildren(...wins.filter(w=>order.includes(w)).map(w=>{
    const b=el('button',title(w),'taskbar-app'+(w===active?' active':''));
    b.setAttribute('aria-pressed',w===active);
    b.onclick=()=>w===active?minimize(w):open(w.dataset.id);return b}));
}
function focusWin(w){order=order.filter(x=>x!==w).concat(w);render()}
function toggleMenu(show){if(show&&menu.hidden)Sound.play('menu');menu.hidden=!show;start.setAttribute('aria-expanded',show)}
function open(id){const w=byId(id);if(!w)return;Sound.play('open');w.hidden=false;toggleMenu(false);focusWin(w);w.focus({preventScroll:true})}
function minimize(w){Sound.play('minimize');w.hidden=true;render()}
function close(w){Sound.play('close');w.hidden=true;order=order.filter(x=>x!==w);render()}

wins.forEach(w=>{
  w.tabIndex=-1;w.setAttribute('role','dialog');w.setAttribute('aria-label',title(w));
  const max=el('button','□');max.ariaLabel='Maximizar';
  const toggle=()=>{const on=w.classList.toggle('maximized');Sound.play('maximize');max.textContent=on?'❐':'□';max.ariaLabel=on?'Restaurar':'Maximizar'};
  max.onclick=toggle;$('[data-action="close"]',w).before(max);
  $('[data-action="close"]',w).onclick=()=>close(w);
  $('[data-action="minimize"]',w).onclick=()=>minimize(w);
  w.addEventListener('pointerdown',e=>{if(!e.target.closest('.window-controls'))focusWin(w)});
  const bar=$('.window-titlebar',w);let drag;
  bar.ondblclick=e=>{if(!e.target.closest('button'))toggle()};
  bar.onpointerdown=e=>{if(e.target.closest('button')||innerWidth<650||w.classList.contains('maximized'))return;
    drag={x:e.clientX-w.offsetLeft,y:e.clientY-w.offsetTop};bar.setPointerCapture(e.pointerId)};
  bar.onpointermove=e=>{if(!drag)return;
    w.style.left=Math.max(0,Math.min(desktop.clientWidth-w.offsetWidth,e.clientX-drag.x))+'px';
    w.style.top=Math.max(0,Math.min(desktop.clientHeight-90,e.clientY-drag.y))+'px'};
  bar.onpointerup=bar.onpointercancel=()=>drag=null;
});

// Explorador de projetos
let repos=PROJECTS.map(x=>({...x})), cat='Todos';
const list=$('#project-list'), detail=$('#project-detail'), filters=$('#project-filters');
function link(text,href){const a=el('a',text,'glossy');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function drawProjects(){
  filters.replaceChildren(...['Todos',...new Set(repos.map(r=>r.cat))].map(c=>{const b=el('button',c,'glossy');b.setAttribute('aria-pressed',c===cat);b.onclick=()=>{cat=c;drawProjects()};return b}));
  list.replaceChildren(...repos.filter(r=>cat==='Todos'||r.cat===cat).map(r=>{const b=el('button','','file');b.append(el('i'),el('span',r.name));b.onclick=()=>showProject(r);return b}));
  $('#project-count').textContent=repos.length+' repositórios';
}
function showProject(r){
  const none='Não documentado no repositório.';
  detail.replaceChildren(el('h2',r.name),el('p',r.desc));
  const add=(h,v)=>{detail.append(el('h3',h));if(Array.isArray(v)){const u=el('ul');u.append(...v.map(t=>el('li',t)));detail.append(u)}else detail.append(el('p',v||none))};
  add('Objetivo',r.goal);add('Tecnologias',r.tech);add('Funcionalidades descritas no README',r.features);
  add('Principais desafios');add('Aprendizados',r.learned);
  add('Status',r.archived?'Arquivado':'Não declarado.'+(r.pushed?' Última atualização: '+new Date(r.pushed).toLocaleDateString('pt-BR'):''));
  detail.append(link('Abrir no GitHub',r.url||GH+'/'+r.repo));
  if(r.homepage?.startsWith('https://'))detail.append(link('Ver demonstração',r.homepage));
  open('detail');$('.window-content',byId('detail')).scrollTop=0;
}
// API pública, sem token; cache de 1 h. Repositórios novos aparecem sozinhos.
async function sync(){
  const note=$('#sync-note');
  try{
    let c;try{c=JSON.parse(localStorage.getItem('duds-repos'))}catch{}
    if(!c||Date.now()-c.at>36e5){
      const res=await fetch('https://api.github.com/users/paesarantes/repos?per_page=100');
      if(!res.ok)throw 0;
      c={at:Date.now(),data:(await res.json()).map(({name,description,language,archived,pushed_at,homepage,html_url})=>({name,description,language,archived,pushed_at,homepage,html_url}))};
      try{localStorage.setItem('duds-repos',JSON.stringify(c))}catch{}
    }
    repos=c.data.map(g=>({...(PROJECTS.find(x=>x.repo===g.name)||{repo:g.name,name:g.name,cat:'Novos',desc:g.description||'Sem descrição.',tech:g.language}),archived:g.archived,pushed:g.pushed_at,homepage:g.homepage,url:g.html_url}));
    note.textContent='Lista sincronizada com o GitHub.';drawProjects();
  }catch{note.textContent='GitHub indisponível agora: exibindo a cópia salva no site.'}
}

// Configurações
function apply(){
  Sound.set(prefs.sound,Number(prefs.volume));
  const sb=$('#sound-toggle');sb.textContent=prefs.sound?'🔊':'🔇';sb.setAttribute('aria-pressed',prefs.sound);sb.title=sb.ariaLabel=prefs.sound?'Desativar sons':'Ativar sons';
  desktop.dataset.wallpaper=prefs.wallpaper;desktop.dataset.theme=prefs.theme;
  desktop.classList.toggle('no-motion',!prefs.motion);$('.desktop-widget').hidden=!prefs.welcome;
  $$('[data-pref]').forEach(i=>i.type==='checkbox'?i.checked=prefs[i.dataset.pref]:i.value=prefs[i.dataset.pref]);
  try{localStorage.setItem('duds-prefs',JSON.stringify(prefs))}catch{}
}
$$('[data-pref]').forEach(i=>i.onchange=()=>{prefs[i.dataset.pref]=i.type==='checkbox'?i.checked:i.value;apply();Sound.play(i.dataset.pref==='sound'?'startup':'click')});
$('#reset').onclick=()=>{prefs={wallpaper:'oceano',theme:'classic',motion:true,welcome:true,sound:false,volume:.5};apply()};

$$('[data-window]').forEach(b=>b.onclick=()=>open(b.dataset.window));
start.onclick=()=>{toggleMenu(menu.hidden);if(!menu.hidden)$('button',menu).focus()};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!start.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(!menu.hidden){const items=$$('button',menu),i=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items.at((i+(e.key==='ArrowDown'?1:-1))%items.length).focus()}}
  if(e.key!=='Escape')return;
  if(!menu.hidden){toggleMenu(false);start.focus();return}
  const w=order.filter(x=>!x.hidden).at(-1);if(w)close(w)});
const clock=()=>$('#clock').textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
clock();setInterval(clock,1000);apply();drawProjects();sync();

// Sons de apoio: clique nos botões sem som próprio e toque leve ao passar pelos ícones.
$('#sound-toggle').onclick=()=>{prefs.sound=!prefs.sound;apply();Sound.play('startup')};
document.addEventListener('click',e=>{
  if(e.target.closest('.glossy,.file,a,#reset'))Sound.play('click')});
document.addEventListener('pointerover',e=>{
  const t=e.target.closest('.desktop-icon,.file,#start-menu button');
  if(t&&e.pointerType==='mouse'&&!t.contains(e.relatedTarget))Sound.hover()});

// Abas e setas da janela Meu computador
const abTabs=$$('[data-tab]');let abIndex=0;
function abShow(i){abIndex=(i+abTabs.length)%abTabs.length;
  abTabs.forEach((t,n)=>t.setAttribute('aria-pressed',n===abIndex));
  $$('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==abTabs[abIndex].dataset.tab);
  $('.ab-address').value='C:\\DUDS\\Meu computador\\'+abTabs[abIndex].textContent;Sound.play('click')}
abTabs.forEach((t,n)=>t.onclick=()=>abShow(n));
$$('[data-step]').forEach(b=>b.onclick=()=>abShow(abIndex+Number(b.dataset.step)));
