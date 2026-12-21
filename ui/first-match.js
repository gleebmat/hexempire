/* A new ruler's first match is the guided first battle: a short warm-up before online play.
   "Play online" starts it when the player has never finished a battle or an online match;
   it can be skipped, and it ends with one button into the online queue. */
addPhrases(`
Warm-up|热身|अभ्यास|Calentamiento|إحماء|Échauffement|অনুশীলন|Aquecimento|Разминка|Pemanasan
Skip warm-up|跳过热身|अभ्यास छोड़ें|Saltar calentamiento|تخطَّ الإحماء|Passer l’échauffement|অনুশীলন বাদ দিন|Pular aquecimento|Пропустить разминку|Lewati pemanasan
Find rivals online|在线寻找对手|ऑनलाइन प्रतिद्वंद्वी खोजें|Buscar rivales en línea|ابحث عن خصوم عبر الإنترنت|Trouver des rivaux en ligne|অনলাইনে প্রতিদ্বন্দ্বী খুঁজুন|Encontrar rivais online|Найти соперников онлайн|Cari lawan online
Goal: the most crowns at the end. Matching land side by side multiplies them.|目标：结束时王冠最多者获胜。相同的土地相邻会让王冠成倍增加。|लक्ष्य: अंत में सबसे ज़्यादा मुकुट। एक जैसी भूमि साथ-साथ रखने से मुकुट कई गुना होते हैं।|Objetivo: terminar con más coronas. La tierra igual, una junto a otra, las multiplica.|الهدف: أكبر عدد من التيجان في النهاية. الأراضي المتشابهة المتجاورة تضاعفها.|Objectif : finir avec le plus de couronnes. Les terres identiques côte à côte les multiplient.|লক্ষ্য: শেষে সবচেয়ে বেশি মুকুট। একই জমি পাশাপাশি রাখলে তা বহুগুণ হয়।|Objetivo: terminar com mais coroas. Terras iguais lado a lado as multiplicam.|Цель: набрать больше всех корон. Одинаковые земли рядом умножают их.|Tujuan: punya mahkota terbanyak di akhir. Tanah yang sama berdampingan melipatgandakannya.
`);
for(const [key,de] of [['Warm-up','Aufwärmen'],['Skip warm-up','Aufwärmen überspringen'],['Find rivals online','Gegner online finden'],
  ['Goal: the most crowns at the end. Matching land side by side multiplies them.','Ziel: am Ende die meisten Kronen. Gleiches Land nebeneinander vervielfacht sie.']])phraseTable.get(key.toLowerCase()).de=de;

function newRuler(){
  if(S.get('hxwarm'))return false;
  const pr=acc?prGet():(S.get('hxg')||{});
  return !(pr.conquest?.b1)&&!(acc?.st?.p);
}
const quickWithoutWarmup=A.qm;
A.qm=(...args)=>{
  if(NET||!newRuler())return quickWithoutWarmup(...args);
  S.set('hxwarm',true);
  if(acc)startBattle(1,true);else firstBattle();
  if(G?.conquest?.n===1){G.warmup=true;render()}else quickWithoutWarmup(...args);
};
A.skipWarmup=()=>{stop();G=null;quickWithoutWarmup()};

// The coach line names the warm-up, offers the way out, and states the goal before the first decision.
const coachWithoutWarmup=showCoach;
showCoach=function(){
  coachWithoutWarmup();
  const line=app.querySelector('.coach-line');if(!line||!G)return;
  if(G.round===1&&G.phase==='bid')line.querySelector('span')?.insertAdjacentHTML('beforeend','<small class="coach-goal">'+gameText('Goal: the most crowns at the end. Matching land side by side multiplies them.')+'</small>');
  if(G.warmup){
    line.insertAdjacentHTML('afterbegin','<b class="warmup-tag">'+gameText('Warm-up')+'</b>');
    line.insertAdjacentHTML('beforeend','<button class="warmup-skip" data-a="skipWarmup">'+gameText('Skip warm-up')+'</button>');
  }
};
const courtWithoutWarmup=finalCourt;
finalCourt=function(){
  const html=courtWithoutWarmup();if(!G?.warmup)return html;
  return html.replace(/<button class="pri" data-a="(battleNext|battleRetry)">/,'<button data-a="$1">')
    .replace('<footer>','<footer><button class="pri" data-a="qm">'+iconSVG('crown',20)+' '+gameText('Find rivals online')+'</button>');
};

/* A calmer first round of the guided battle: the star goals wait until round 2, the round ribbon
   does not cover the list while the first hint speaks, and the percentage column is explained once. */
addPhrases(`
The % is how much of your bid you pay for the tile you get.|百分比表示你为得到的地块支付出价的多少。|% बताता है कि मिली टाइल के लिए आप अपनी बोली का कितना हिस्सा चुकाते हैं।|El % indica qué parte de tu puja pagas por la casilla que recibes.|النسبة تبيّن كم تدفع من مزايدتك مقابل القطعة التي تحصل عليها.|Le % indique la part de votre enchère payée pour la tuile obtenue.|% দেখায় পাওয়া টাইলের জন্য আপনার দরের কতটা দিতে হয়।|O % mostra quanto do seu lance você paga pela peça que recebe.|% — какую часть ставки вы платите за полученную плитку.|% menunjukkan berapa bagian tawaranmu yang dibayar untuk petak yang didapat.
`);
phraseTable.get('the % is how much of your bid you pay for the tile you get.').de='Das % zeigt, wie viel deines Gebots du für das erhaltene Plättchen zahlst.';
const renderBeforeCalm=render;
render=function(...args){
  const out=renderBeforeCalm(...args);
  const calm=!!(G?.coach&&G.round===1&&scr==='game');
  $('#gv')?.classList.toggle('first-round',calm);
  if(calm)document.querySelector('.round-ribbon')?.remove();
  return out;
};
const coachBeforeCalm=showCoach;
showCoach=function(){
  coachBeforeCalm();
  const line=app.querySelector('.coach-line span');
  if(line&&G?.round===1&&G.phase==='bid'&&coachStep==='Now set your bid. The highest bid chooses first.'){
    line.querySelector('.coach-goal')?.remove();
    line.insertAdjacentHTML('beforeend','<small class="coach-goal">'+gameText('The % is how much of your bid you pay for the tile you get.')+'</small>');
  }
};
