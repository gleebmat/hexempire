/* Optional art direction. Switches visuals in-place; profile and match state are untouched. */
const CLASSIC_ICONS = {...ICONS};
CLASSIC_ICONS.settings = `<path d="m16 3 3 5 5-1 1 5 5 4-5 4-1 5-5-1-3 5-3-5-5 1-1-5-5-4 5-4 1-5 5 1z" fill="#c5aa70" stroke="#4c3823"/><circle cx="16" cy="16" r="5" fill="#483b2d" stroke="#ead69d"/>`;
const gild = shape => `<g fill="#e5c58a" stroke="#493024" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`;
const MEDIEVAL_ICONS = {
  settings: gild(`<path d="m16 2 3 5 6-1-1 6 6 4-6 4 1 6-6-1-3 5-3-5-6 1 1-6-6-4 6-4-1-6 6 1z"/><circle cx="16" cy="16" r="6" fill="#6d302b"/><circle cx="16" cy="16" r="2" fill="#f3dfa8"/>`),
  castle: gild(`<path d="M3 12V5h4v4h4V5h4v7l-1 2v13H3zm15 0V5h4v4h4V5h4v7l-1 2v13H18z"/><path d="M10 12h13v15H10z" fill="#bfa87b"/><path d="M13 27v-8a3 3 0 0 1 6 0v8z" fill="#532d25"/><path d="M14 3V1h8l-3 3h-5v7" fill="#943b35"/>`),
  scroll: gild(`<path d="M7 4h20v21H8V9H4V6q0-3 4-3h15q4 0 4 4H12v17h15q2 0 2 3t-3 3H8q-3 0-3-3v-3" fill="#e9d6a8"/><path d="M15 12h8m-8 4h6m-6 4h8" fill="none" stroke="#7e5b34"/>`),
  quest: gild(`<path d="m4 5 8-2 9 3 7-2-1 23-7 2-9-3-8 2z" fill="#dfc591"/><path d="m12 3-1 23m10-20-1 23" fill="none" stroke="#ae8d55"/><path d="m7 20 4-5 5 3 5-7" fill="none" stroke="#9b3d33" stroke-dasharray="2 2"/><circle cx="22" cy="10" r="4" fill="#9e332e"/><path d="m22 7 .8 2 2.2.2-1.7 1.4.5 2.1-1.8-1.1-1.8 1.1.5-2.1L19 9.2l2.2-.2z" fill="#f2d58b" stroke="none"/>`),
  robot: gild(`<path d="M7 5q9-5 18 0l2 17-11 8L5 22z" fill="#a1a79c"/><path d="m8 13 8 2 8-2v5l-8 2-8-2z" fill="#493c32"/><path d="M16 4v23M9 23h14" fill="none"/><path d="m5 11-3 4 3 5m22-9 3 4-3 5"/>`),
  crown: gild(`<path d="M4 8 11 15 16 3 21 15 28 8 25 26H7z" fill="#d5a34c"/><path d="M7 22h18v5H7z" fill="#e4c078"/><path d="m16 13 3 5-3 4-3-4z" fill="#9b3630"/><circle cx="4" cy="7" r="2"/><circle cx="28" cy="7" r="2"/>`),
  close: gild(`<path d="m8 4 8 8 8-8 4 4-8 8 8 8-4 4-8-8-8 8-4-4 8-8-8-8z" fill="#d0c0a1"/><circle cx="16" cy="16" r="3" fill="#9f4339"/>`),
  check: gild(`<path d="m3 16 5-4 6 7L26 4l5 4-17 21z" fill="#cfb878"/>`),
  eye: gild(`<path d="M1 16Q16-2 31 16 16 34 1 16z" fill="#dfca96"/><circle cx="16" cy="16" r="7" fill="#6b7462"/><circle cx="16" cy="16" r="3" fill="#302a20"/>`),
  music: gild(`<path d="M14 7 27 3v18h-4V10l-9 3v12h-4V9z" fill="#ceb272"/><ellipse cx="8" cy="26" rx="6" ry="4" fill="#bb9251"/><ellipse cx="22" cy="22" rx="6" ry="4" fill="#bb9251"/>`),
  hourglass: gild(`<path d="M6 3h20v4H6zm0 22h20v4H6z" fill="#af8149"/><path d="M9 7h14q0 6-7 9 7 3 7 9H9q0-6 7-9-7-3-7-9z" fill="#d8ded0"/><path d="m10 10 6 6 6-6m-11 14 5-6 5 6" fill="#bd914b" stroke="none"/>`),
  rotate: gild(`<path d="M24 11A10 10 0 1 0 26 22l-5-2a5 5 0 1 1-1-6l-5 1L28 22V7z"/>`),
  lock: gild(`<path d="M9 15V9a7 7 0 0 1 14 0v6h-4V9a3 3 0 0 0-6 0v6z" fill="#b9b6a0"/><path d="M5 14h22v15H5z" fill="#9c753e"/><path d="m16 18 3 3-2 2v3h-2v-3l-2-2z" fill="#38291e"/>`),
  exitdoor: gild(`<path d="M4 3h17v27H4z" fill="#9a6a3b"/><path d="M8 6h9v21H8z" fill="#422d22"/><path d="M15 14h11v-4l6 7-6 7v-4H15z" fill="#e6cd8f"/>`),
  full: gild(`<path d="M3 12V3h9v4H7v5zm17-9h9v9h-4V7h-5zM3 20h4v5h5v4H3zm22 0h4v9h-9v-4h5z"/>`),
  up: gild(`<path d="m16 3 13 16-8-1v11H11V18l-8 1z"/>`),
  arrowleft: gild(`<path d="m17 3-14 13 14 13-1-8h13V11H16z"/>`),
  arrowright: gild(`<path d="m15 3 14 13-14 13 1-8H3V11h13z"/>`),
  arrowup: gild(`<path d="m16 4 13 19H3z"/>`),
  arrowdown: gild(`<path d="M3 9h26L16 28z"/>`)
};
let UI_MODE = new URLSearchParams(location.search).get('ui') || S.get('hxui') || 'medieval';
if (!['classic','medieval'].includes(UI_MODE)) UI_MODE='medieval';
function setInterface(mode,save=true) {
  UI_MODE=mode==='classic'?'classic':'medieval';
  document.documentElement.dataset.ui=UI_MODE;
  Object.assign(ICONS,CLASSIC_ICONS,UI_MODE==='medieval'?MEDIEVAL_ICONS:{});
  if(save)S.set('hxui',UI_MODE);
  if(UI_MODE==='classic')app.querySelectorAll('[data-control-glyph]').forEach(b=>{b.textContent=b.dataset.controlGlyph;delete b.dataset.controlGlyph});
  app.querySelectorAll('svg.ico[data-icon]').forEach(svg=>{const name=svg.dataset.icon;if(ICONS[name])svg.innerHTML=ICONS[name]});
  app.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.themeChoice===UI_MODE));
  if(!G && scr==='cards') {
    const old=$('#car'), scroll=old?.scrollLeft || 0;
    cardsScreen(1);
    if(scroll && old) $('#car').scrollTo({left:scroll,behavior:'instant'});
  } else decorateMedievalControls();
}
function themeChoice(){return `<div class="theme-choice" role="group" aria-label="Interface style"><span>Interface</span><button data-theme-choice="classic" aria-pressed="${UI_MODE==='classic'}">Classic</button><button data-theme-choice="medieval" aria-pressed="${UI_MODE==='medieval'}">Medieval</button></div>`}
const settingsBeforeTheme=settingsScreen;
settingsScreen=function(){settingsBeforeTheme();app.querySelector('.setr')?.insertAdjacentHTML('beforebegin',themeChoice())};
const creditsBeforeTheme=A.credits;
A.credits=()=>{creditsBeforeTheme();const back=app.querySelector('.credits button');if(back)back.dataset.a='creditback';back?.insertAdjacentHTML('beforebegin','<p>Medieval parchment and panel components: <a href="https://opengameart.org/content/gui-elements" target="_blank" rel="noopener">GUI elements by yd</a>, CC0. Adapted for Hexdomino. Interface symbols, minted coin and ruby: project SVG. Royal commission map: generated for Hexdomino.</p>')};
A.creditback=()=>settingsScreen();
const cardsBeforeTheme=cardsScreen;
cardsScreen=function(ns){cardsBeforeTheme(ns);if(scr==='cards'){const top=app.querySelector('.mtop');top?.insertAdjacentHTML('beforeend',`<button class="ib theme-quick" data-a="switchui" title="Compare interface styles" aria-label="Switch to ${UI_MODE==='medieval'?'Classic':'Medieval'} interface">${iconSVG('scroll',23)}<span>${UI_MODE==='medieval'?'Classic':'Medieval'}</span></button>`);}};
const themeClick=app.onclick;
app.onclick=e=>{const t=e.target.closest('[data-theme-choice]');if(t){setInterface(t.dataset.themeChoice);return}return themeClick(e)};
A.switchui=()=>setInterface(UI_MODE==='medieval'?'classic':'medieval');
function decorateMedievalControls(){if(UI_MODE!=='medieval')return;app.querySelectorAll('button').forEach(b=>{if(b.querySelector('svg,img'))return;const k={'‹':'arrowleft','›':'arrowright','▲':'arrowup','▼':'arrowdown'}[b.textContent.trim()];if(k){b.dataset.controlGlyph=b.textContent.trim();b.innerHTML=iconSVG(k,23)}})}
const iconObserver=new MutationObserver(()=>{iconObserver.disconnect();decorateMedievalControls();iconObserver.observe(app,{childList:true,subtree:true})});
iconObserver.observe(app,{childList:true,subtree:true});
