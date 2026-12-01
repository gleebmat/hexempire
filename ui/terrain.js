/* The catalog uses stable IDs. Only IDs travel in a match snapshot. */
THEME.avMeta.p31.r = THEME.avMeta.p41.r = 'legendary';
const DESIGN_PRICES = Fortune.designPrices;
// Use one rarity ladder for legacy art, biomes and portraits; starter items stay free.
for(const item of COSMETICS)if(item.price>0)item.price=DESIGN_PRICES[Fortune.rarities.indexOf(item.rarity)];
for(const meta of Object.values(THEME.avMeta))if(meta.price>0){
  const rarity={common:'usual',uncommon:'unusual'}[meta.r]||meta.r;
  meta.price=DESIGN_PRICES[Fortune.rarities.indexOf(rarity)];
}
const STARTER_WORKSHOP = 'greenvale-usual-s';
RAR.legendary = rarityColor.legendary;
for (const [biome, set] of Object.entries(BIOMES)) {
  Object.keys(rarityName).forEach((rarity, level) => {
    for (const type of Object.keys(TERRAIN_NAMES)) {
      const id = [biome,rarity,type].join('-');
      COSMETICS.push({
        id, biome, rarity, type, kind:type === 'castle' ? 'kingdoms' : 'hexes',
        name:set.titles[level]+' '+DESIGN_NOUNS[type], price:id === STARTER_WORKSHOP ? 0 : DESIGN_PRICES[level],
        art:'assets/biomes/'+biome+'/'+rarity+'-'+type+'.webp'
      });
    }
  });
}
const DESIGNS = new Map(COSMETICS.map(item => [item.id,item]));
const HEX_SLOTS = ['p','q','s','f','g','w','m','d'];
const slotAccepts = (item, slot) => item && (item.type === slot || (slot === 'q' && item.biome && item.type === 'p'));
const slotDefault = slot => slot === 's' ? STARTER_WORKSHOP : slot === 'castle' ? 'kingdom-0' : 'hex-'+slot+'-0';
function knownSkins(selections) {
  const skins = {};
  for (const slot of [...HEX_SLOTS,'castle']) {
    const item = DESIGNS.get(selections?.[slot]);
    if (slotAccepts(item,slot) && item.id !== slotDefault(slot)) skins[slot] = item.id;
  }
  return skins;
}
function mySkins() {
  const c = cosmeticProfile(), skins = knownSkins({...c.hexes,castle:c.kingdom});
  for (const [slot,id] of Object.entries(skins)) if (DESIGNS.get(id).price && !c.owned[id]) delete skins[slot];
  return skins;
}
let wearing = {};
function applyCosmetics() {
  wearing = acc ? mySkins() : {};
  for (const slot of HEX_SLOTS) {
    const texture = DESIGNS.get(wearing[slot])?.art || BASE_TERRAIN[slot];
    document.querySelector('#p-'+slot+' image').setAttribute('href',texture);
  }
  const keep = DESIGNS.get(wearing.castle);
  THEME.sprites.castle = keep && !keep.biome ? keep.art : BASE_CASTLE;
}
function designPattern(item) {
  const id = 'design-'+item.id;
  if (!document.getElementById(id)) {
    $('#defs defs').insertAdjacentHTML('beforeend','<pattern id="'+id+'" patternContentUnits="objectBoundingBox" width="1" height="1"><image href="'+item.art+'" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>');
  }
  return id;
}
function surfaceId(type, player) {
  if (!player || player.me) return 'p-'+type;
  const item = DESIGNS.get(player.skins?.[type]);
  return slotAccepts(item,type) ? designPattern(item) : 'base-'+type;
}
function kingdomArt(x,y,size,player) {
  const item = DESIGNS.get(player.me ? wearing.castle : player.skins?.castle);
  const keep = slotAccepts(item,'castle') ? item : DESIGNS.get('kingdom-0');
  const field=keep.biome?DESIGNS.get([keep.biome,keep.rarity,'p'].join('-')):null;
  const ground=terrainPolygon(x,y,size,field?designPattern(field):'base-p');
  const layout=SKIN_LAYOUTS[keep.id]||{width:224,height:288,box:[0,0,224,288]},box=layout.box;
  // Register visible artwork, not its transparent canvas. All keeps share the
  // same footprint, including legacy assets with different source dimensions.
  const width=Math.sqrt(3)*(size-.6),height=width*(box[3]-box[1])/(box[2]-box[0]);
  const foot=y+size*(/^kingdom-[012]$/.test(keep.id)?.98:.82);
  return ground+'<svg data-keep="'+keep.id+'" x="'+(x-width/2)+'" y="'+(foot-height)+'" width="'+width+'" height="'+height+'" viewBox="'+[box[0],box[1],box[2]-box[0],box[3]-box[1]].join(' ')+'" overflow="visible" pointer-events="none"><image href="'+keep.art+'" width="'+layout.width+'" height="'+layout.height+'"/></svg>';
}
function designPreview(item){
  if(item.kind==='avatars')return '<img src="'+item.art+'" alt="">';
  const kingdom=item.kind==='kingdoms',s=48;
  const art=kingdom?kingdomArt(0,0,s,{me:false,skins:{castle:item.id}}):terrainPolygon(0,0,s,designPattern(item));
  return '<svg class="design-preview '+(kingdom?'keep-preview':'hex-preview')+'" viewBox="-44 '+(kingdom?'-76 88 126':'-50 88 100')+'" aria-hidden="true">'+art+'</svg>';
}
function terrainPolygon(x,y,size,id) {
  const r=size-.6;
  // A small easing at each vertex keeps the illustrated tiles soft but leaves their edges aligned.
  return '<path d="M.0606 -.965 .8054 -.535 Q.866 -.5 .866 -.43 V.43 Q.866 .5 .8054 .535 L.0606 .965 Q0 1 -.0606 .965 L-.8054 .535 Q-.866 .5 -.866 .43 V-.43 Q-.866 -.5 -.8054 -.535 L-.0606 -.965 Q0 -1 .0606 -.965Z" transform="translate('+x+' '+y+') scale('+r+')" fill="url(#'+id+')" stroke="#152019" stroke-width="'+(1.3/r)+'" stroke-linejoin="round"/>';
}
const WORKSHOP_RULE = 'A workshop counts as a matching hex in every resource group it touches. Wood, workshop, wood earns 3 × 3 × 20 = 180. Adjacent workshops can extend the group. Six workshops are dealt per match.';
function cornerBadge(hex,x,y,s,multiplier,bonus,boardCell,groups={}) {
  const workshop = hex.t === 's';
  if (!hex.r && !workshop) return '';
  const kind = workshop ? 'workshop' : hex.t;
  const matches=Object.entries(groups || {});
  const digit = workshop ? (matches.length===1?'×'+matches[0][1]:'') : boardCell ? '×'+(multiplier||1) : String(RS[kind].v);
  const title = workshop ? (matches.length?matches.map(([type,n])=>RS[type].n+' ×'+n+' = '+RS[type].v*n).join(' · '):WORKSHOP_RULE) : hexName(hex)+(boardCell?' · '+(multiplier||1)+'× · '+RS[kind].v*(multiplier||1)+' victory gold':' · '+RS[kind].v+' base gold');
  const cx = x-.28*s, cy = y-.53*s;
  const radius = s*.29, bx=x-.47*s, by=y-.23*s;
  const width = s*(digit.length>2?.79:.61);
  const colour = workshop ? '#7c4722' : boardCell && multiplier>1 ? '#5b2b1f' : '#183745';
  const number = '<g class="corner-number'+(bonus?' bonus-pop':'')+'"><rect x="'+(bx-width/2)+'" y="'+(by-s*.20)+'" width="'+width+'" height="'+(s*.40)+'" rx="'+(s*.19)+'" fill="'+colour+'" stroke="#edd2a0" stroke-width="'+s*.027+'"/><text x="'+bx+'" y="'+by+'" dy=".34em" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="'+s*.37+'" fill="#fff6d9">'+digit+'</text></g>';
  const resources=workshop && matches.length>1 ? matches.map(([type],i)=>resourceMark(type,x-.54*s+i*.22*s,by,s*.28)).join('') : '';
  return '<g class="hex-badge" pointer-events="none"><title>'+title+'</title><circle cx="'+cx+'" cy="'+cy+'" r="'+radius+'" fill="'+(MED[kind]||'#735a42')+'" stroke="#f4da96" stroke-width="'+s*.037+'"/>'+resourceMark(kind,cx,cy,s*.52)+(digit?number:resources)+'</g>';
}
function cellSVG(hex,q,r,s) {
  const [x,y]=px(q,r,s);
  return terrainPolygon(x,y,s,surfaceId(hex.t))+cornerBadge(hex,x,y,s,1,false,false);
}
function workshopHint() {
  return '<details class="workshop-rule"><summary aria-label="Workshop rules">'+iconSVG('workshop',26)+'<span>Workshop</span></summary><p>'+WORKSHOP_RULE+'</p></details>';
}
function reorderBid(from,to) {
  if (G.phase !== 'bid' || me().sub || G.wait || to < 0 || to > 3) return;
  const previous = new Map([...app.querySelectorAll('[data-offer]')].map(el=>[el.dataset.offer, el.getBoundingClientRect()]));
  [G.ord[from],G.ord[to]] = [G.ord[to],G.ord[from]];
  sfx('click');
  render();
  if (reducedMotion()) return;
  for (const el of app.querySelectorAll('[data-offer]')) {
    const old=previous.get(el.dataset.offer), current=el.getBoundingClientRect();
    if (!old) continue;
    const x=old.left-current.left, y=old.top-current.top;
    if (x || y) el.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:320,easing:'cubic-bezier(.2,.8,.25,1)'});
  }
}
function collectionFilters() {
  if (SH.kind === 'avatars') return '';
  const select = (id,label,options,value) => '<select id="'+id+'" aria-label="'+label+'">'+options.map(([key,name])=>'<option value="'+key+'"'+(value===key?' selected':'')+'>'+name+'</option>').join('')+'</select>';
  let html = select('biome-filter','Biome',[['all','All biomes'],['classic','Original'],...Object.entries(BIOMES).map(([id,b])=>[id,b.name])], SH.biome||'all');
  if (SH.kind === 'hexes') html += select('terrain-filter','Terrain type',[['all','All terrains'],...Object.entries(TERRAIN_NAMES).filter(([k])=>k!=='castle')],SH.type);
  return html;
}
function matchesCollection(item) {
  return (SH.rarity === 'all' || item.rarity === SH.rarity) &&
    (SH.type === 'all' || item.type === SH.type || (SH.type==='p' && item.type==='q')) &&
    (!SH.biome || SH.biome==='all' || (item.biome||'classic')===SH.biome) &&
    (SH.tab !== 'mine' || itemOwned(item));
}
app.addEventListener('change',e=>{
  if(e.target.id==='biome-filter'){SH.biome=e.target.value;SH.page=0;SH.sel=null;shopScreen()}
  if(e.target.id==='rarity-filter'){SH.rarity=e.target.value;SH.page=0;SH.sel=null;shopScreen()}
});

// The nine hand-painted emblems share the materials of the royal commission map.
const emblemIcon = id => '<image href="assets/icons/table/'+id+'.webp" width="32" height="32" preserveAspectRatio="xMidYMid meet"/>';
const paintedTableIcons = {
  auction:'auction', receipt:'receipt', placement:'placement', harvest:'harvest', coronation:'coronation',
  workshop:'workshop', robot:'knight', eye:'compass', exitdoor:'door'
};
for (const [key,id] of Object.entries(paintedTableIcons)) {
  MEDIEVAL_ICONS[key] = emblemIcon(id);
  BASE_INTERFACE_ICONS[key] = emblemIcon(id);
}
const questMapIcon = '<image href="assets/ui/quest-map.webp" width="32" height="32"/>';
MEDIEVAL_ICONS.quest = questMapIcon;
BASE_INTERFACE_ICONS.quest = questMapIcon;
setInterface(UI_MODE,false);
