function installCourtPortraits(theme){
  const newNames=[
    'The Miller','The Cooper','The Baker','The Potter','The Quarryman',
    'The Falconer','The Wayfarer','The Woodwarden','The Herbalist','The Bowyer',
    'Dame Elin','Sir Oren','The Astronomer','The Star Reader','The Navigator',
    'Lord Varric','Abbess Maud','The Envoy','Lady Ysabel','The Chancellor',
    'The Copper King','The Rose Queen','King Alaric','Queen Amara','The Lion Knight'
  ];
  newNames.forEach((name,i)=>{
    const id='p'+(51+i),tier=Math.floor(i/5);
    theme.avatars[id]='assets/ui/portraits/'+id+'.webp';
    theme.avMeta[id]={name,r:['common','uncommon','rare','epic','legendary'][tier],price:[220,580,1450,2700,4800][tier]};
  });
}
