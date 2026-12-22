/* Pace and feel of a match.
   Online quick matches use shorter turns (the Cup keeps its own fixed times), and a round's
   crowns fly up from the player's gain and, for a big combo, a light shake of the round window. */
const TURN_TIMES={...TM};
const quickOnline=()=>!!(NET&&!NET.cup&&!G?.cup);
for(const [key,fast] of Object.entries({bid:20,res:5,place:20,sum:7}))
  Object.defineProperty(TM,key,{get:()=>quickOnline()?fast:TURN_TIMES[key],enumerable:true});

let feltRound=null;
const renderBeforeFeel=render;
render=function(...args){
  const out=renderBeforeFeel(...args);
  if(G?.phase==='sum'&&scr==='game'){
    const key=G.matchId+'/'+G.round,m=me();
    if(key!==feltRound&&m){
      feltRound=key;const gain=m.gain||0,row=app.querySelector('.who[data-pv="'+G.P.indexOf(m)+'"]')?.closest('.tr'),target=row?.querySelector('.gv')||row;
      if(gain>0&&target&&!quietMotion()){
        const rect=target.getBoundingClientRect();
        setTimeout(()=>{coinShower(rect,Math.min(10,3+Math.round(gain/40)),'crown',.35);if(gain>=150){sfx('bonus');app.querySelector('.mw')?.classList.add('big-gain')}},350);
      }
    }
  }
  return out;
};

/* Numbers on land stay readable in small frames: never below 11 px on screen. When the enlarged
   number no longer fits beside the resource mark, it takes the middle of the hex instead. */
const LEAST_TEXT=11;
function readableNumbers(){
  for(const group of app.querySelectorAll('.corner-number')){
    const text=group.querySelector('text'),mark=group.closest('.hex-badge');if(!text||!mark)continue;
    const size=+text.getAttribute('font-size'),scale=group.getScreenCTM()?.a||0,grow=scale>0?LEAST_TEXT/(size*scale):1;
    const crowded=grow>1.12,s=size/.37,x=+text.getAttribute('x'),y=+text.getAttribute('y');
    const cx=crowded?x+.47*s:x,cy=crowded?y+.23*s:y;
    for(const part of group.querySelectorAll('rect,text')){
      if(grow>1)part.setAttribute('transform','translate('+cx+' '+cy+') scale('+grow+') translate('+-x+' '+-y+')');else part.removeAttribute('transform');
    }
    mark.classList.toggle('number-only',crowded);
  }
}
let numbersQueued=0;
const queueNumbers=()=>{if(!numbersQueued)numbersQueued=requestAnimationFrame(()=>{numbersQueued=0;readableNumbers()})};
new MutationObserver(queueNumbers).observe(app,{childList:true,subtree:true});
addEventListener('resize',queueNumbers);

/* CrazyGames keeps Escape and fullscreen for its own frame; every window here has its own button. */
if(window.HEXDOMINO_PORTAL?.provider==='crazygames'){
  for(const type of ['keydown','keyup'])addEventListener(type,e=>{
    if(e.key==='Escape'||(/^f$/i.test(e.key)&&!/INPUT|TEXTAREA/.test(e.target?.tagName||'')))e.stopImmediatePropagation();
  },true);
}
