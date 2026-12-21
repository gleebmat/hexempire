/* Pace and feel of a match.
   Online quick matches use shorter turns (the Cup keeps its own fixed times), and a round's
   crowns arrive with coins and, for a big combo, a light shake of the round window. */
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
        setTimeout(()=>{coinShower(rect,Math.min(18,4+Math.round(gain/25)));if(gain>=150){sfx('bonus');app.querySelector('.mw')?.classList.add('big-gain')}},350);
      }
    }
  }
  return out;
};
