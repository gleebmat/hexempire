'use strict';
// Draws the flat shapes of the HexEmpire logo (one white-on-black mask per material). build-brand.py lights them.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const out=path.resolve(__dirname,'../output/brand');fs.mkdirSync(out,{recursive:true});
const hex=(cx,cy,r)=>Array.from({length:6},(_,i)=>(cx+r*Math.sin(i*Math.PI/3)).toFixed(1)+','+(cy-r*Math.cos(i*Math.PI/3)).toFixed(1)).join(' ');
const C=1300,CY=880;
// One sword, drawn upright around x=0 with its tip at the top; y=0 is the guard.
const blade='M-78 0 C-72 -600 -62 -1200 -50 -1560 C-42 -1690 -20 -1800 0 -1880 C20 -1800 42 -1690 50 -1560 C62 -1200 72 -600 78 0Z',fuller='M-15 -40 L-8 -1240 L0 -1330 L8 -1240 L15 -40Z';
const hilt='M-190 -34 C-150 -6 -70 -18 0 -18 C70 -18 150 -6 190 -34 C214 -20 214 22 190 40 C150 30 90 34 30 34 L26 250 C62 262 66 330 0 342 C-66 330 -62 262 -26 250 L-30 34 C-90 34 -150 30 -190 40 C-214 22 -214 -20 -190 -34Z';
const swords=d=>[-1,1].map(s=>`<path transform="translate(${C-s*470} ${CY+470}) rotate(${s*48})" d="${d}"/>`).join('');
// Crown: five fleurons on a jewelled band.
const crown=`<path d="M${C-300} 392 L${C-352} 118 C${C-318} 150 ${C-286} 190 ${C-262} 236 C${C-236} 172 ${C-206} 120 ${C-170} 62 C${C-130} 112 ${C-104} 168 ${C-84} 222 C${C-58} 146 ${C-32} 78 ${C} 6 C${C+32} 78 ${C+58} 146 ${C+84} 222 C${C+104} 168 ${C+130} 112 ${C+170} 62 C${C+206} 120 ${C+236} 172 ${C+262} 236 C${C+286} 190 ${C+318} 150 ${C+352} 118 L${C+300} 392 C${C+200} 436 ${C-200} 436 ${C-300} 392Z"/>`+
 [[-352,112,26],[-170,54,30],[0,0,36],[170,54,30],[352,112,26]].map(([x,y,r])=>`<circle cx="${C+x}" cy="${y}" r="${r}"/>`).join('');
const band=`<path d="M${C-306} 318 C${C-200} 362 ${C+200} 362 ${C+306} 318 L${C+296} 398 C${C+196} 444 ${C-196} 444 ${C-296} 398Z"/>`;
const gems=[[0,393,34],[-128,384,24],[128,384,24],[-236,363,20],[236,363,20]].map(([x,y,r],i)=>i?`<circle cx="${C+x}" cy="${y}" r="${r}"/>`:`<path d="M${C-40} ${y} L${C} ${y-34} L${C+40} ${y} L${C} ${y+34}Z"/>`).join('');
// Castle relief for the emblem without words.
const castle=(()=>{const x=C,y=CY+60;const t=(cx,w,top,bot)=>{const k=w/5;return `<path d="M${cx-w/2-14} ${bot} V${top+46} H${cx-w/2-30} V${top} h${k} v26 h${k*.75} v-26 h${k} v26 h${k*.75} v-26 h${k} V${top} H${cx+w/2+30} V${top+46} H${cx+w/2+14} V${bot}Z"/>`};
 const roof=(cx,w,base,h)=>`<path d="M${cx-w/2} ${base} L${cx} ${base-h} L${cx+w/2} ${base}Z"/>`;
 return `<path fill-rule="evenodd" d="M${x-300} ${y+250} V${y-10} h46 v-44 h46 v44 h46 v-44 h46 v44 h46 v-44 h140 v44 h46 v-44 h46 v44 h46 v-44 h46 v44 h46 V${y+250}Z M${x-70} ${y+250} V${y+150} a70 78 0 0 1 140 0 V${y+250}Z"/>`+
 `<path d="M${x-96} ${y-40} V${y-250} h-22 v-52 h44 v28 h34 v-28 h80 v28 h34 v-28 h44 v52 h-22 V${y-40}Z"/>`+roof(x,190,y-318,170)+
 [-1,1].map(s=>`<path d="M${x+s*262-62} ${y+250} V${y-120} h-16 v-46 h156 v46 h-16 V${y+250}Z"/>`+roof(x+s*262,170,y-176,150)).join('')})();
const masonry=[0,1,2,3].map(i=>`<path d="M${C-300} ${CY+100+i*50} h600" stroke-dasharray="${[70,54,84,62][i]} 10"/>`).join('')+[0,1,2].map(i=>[...Array(8)].map((_,j)=>`<path d="M${C-290+j*76+(i%2)*38} ${CY+100+i*50} v50"/>`).join('')).join('')+[0,1,2].map(i=>`<path d="M${C-80} ${CY-140+i*56} h160"/>`).join('');
const castleCut=`<path d="M${C-18} ${CY-70} v-56 a18 24 0 0 1 36 0 v56Z"/>`+[-1,1].map(s=>`<path d="M${C+s*262-14} ${CY+40} v-46 a14 20 0 0 1 28 0 v46Z"/>`).join('');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2600,height:2000},deviceScaleFactor:1.2});
 await p.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&display=block"><style>html,body{margin:0;background:#000}svg{display:block}text{font-family:Cinzel;font-weight:900;fill:#fff}</style><svg id="s" width="2600" height="2000" viewBox="0 -120 2600 2000" fill="#fff"></svg><i style="font:900 9px Cinzel">x</i>');
 await p.evaluate(()=>document.fonts.load('900 100px Cinzel'));if(!await p.evaluate(()=>document.fonts.check('900 100px Cinzel')))throw Error('Cinzel did not load');
 const shot=async(name,body)=>{await p.evaluate(h=>{document.querySelector('#s').innerHTML=h},body);await p.evaluate(()=>{for(const t of document.querySelectorAll('text[data-fit]')){const [x,y,w]=t.dataset.fit.split(',').map(Number),n=t.getBBox(),k=w/n.width;t.setAttribute('transform',`translate(${x-w/2-n.x*k} ${y}) scale(${k} ${k*(+t.dataset.tall||1)})`)}});await p.screenshot({path:path.join(out,'m-'+name+'.png')})};
 await shot('blade',swords(blade));await shot('fuller',swords(fuller));await shot('hilt',swords(hilt));
 await shot('plate',`<polygon points="${hex(C,CY,640)}" stroke="#fff" stroke-width="24" stroke-linejoin="round"/>`);await shot('enamel',`<polygon points="${hex(C,CY,560)}"/>`);await shot('inlay',`<polygon points="${hex(C,CY,528)}" fill="none" stroke="#fff" stroke-width="9"/>`);
 await shot('crown',crown);await shot('band',band);await shot('gems',gems);await shot('castle',castle);await shot('castlecut',castleCut);await shot('masonry',`<g fill="none" stroke="#fff" stroke-width="5">${masonry}</g>`);await shot('gate',`<g fill="none" stroke="#fff" stroke-width="9">${[-42,-14,14,42].map(x=>`<path d="M${C+x} ${CY+150} V${CY+310}"/>`).join('')}${[190,232,274].map(y=>`<path d="M${C-70} ${CY+y} h140"/>`).join('')}</g>`);await shot('door',`<path d="M${C-70} ${CY+310} V${CY+210} a70 78 0 0 1 140 0 V${CY+310}Z"/>`);
 await shot('hex',`<text font-size="400" letter-spacing="14" data-fit="${C},${CY+235},1500" data-tall="1.08">HEX</text>`);
 await shot('empire',`<text font-size="400" letter-spacing="8" data-fit="${C},1690,2360" data-tall="1.12">EMPIRE</text>`);
 await shot('line',`<text font-size="400" letter-spacing="4" data-fit="${C},1200,2480" data-tall="1.12"><tspan font-size="400">H</tspan><tspan font-size="322">EX</tspan><tspan font-size="400">E</tspan><tspan font-size="322">MPIRE</tspan></text>`);
 await b.close()})().catch(e=>{console.error(e);process.exitCode=1});
