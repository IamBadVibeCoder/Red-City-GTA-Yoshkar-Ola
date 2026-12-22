import {rampSlab77} from './eshkinina77.js'
import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {venueWall,doors,steps,caption,glint} from './venue-parts.js'

const straw=0xd4b174,soot=0x433d3a,cream=0xe6e1d4,slate=0x565052,red=0xbe5138
function glass(s,x,y,d,width,h,n=3){
  s.rect(cream,x,y,d,width,h)
  glint(s,x,y,d+.017,width-.128,h-.162,0x80939a)
  for(let i=1;i<n;i++)s.rect(cream,x+width*(i/n-.5),y,d+.046,.091,h)
  if(s.detail)s.rect(cream,x,y-.5*h,d+.058,width+.082,.108)
}
function tower(s,u,L){
  s.rect(soot,u,5.576,.032,L,10.627)
  glass(s,u,5.242,.077,L-.417,4.458,2)
  for(const y of [4.526,6.014])s.rect(cream,u,y,.148,L-.413,.116)
}

function entry(s,d){
  const {key,u}=d.begemot77,p=d.stairs,east=key==='east',west=key==='west'
  steps(s,u,p,east,west?0xc1b8aa:0x958d83,0x6a6b69)
  if(d.sideRamp77){
    rampSlab77(s,d.sideRamp77)
    for(const k of [-1,1]){
      const x=u+p.half*k
      for(const y of [.507,.887]){
        if(k===1)s.bar(slate,[x,p.height+y,.084],[x,p.height+y,p.start],.035)
        s.bar(slate,[x,p.height+y,p.start],[x,y,p.depth],.035)
      }
      for(const z of [p.start,p.depth])s.cylinder(slate,x,z===p.depth?0:p.height,z,.031,.89,.031,6)
    }
  }
  doors(s,u,p.height,.119,west?1.809:2.232,2.426,cream,0xabc0bc)
  const span=west?3.695:east?3.866:4.423
  const depth=west?1.675:east?1.223:1.757
  s.box(soot,u,3.376,depth*.5,span,.226,depth)
  s.box(east||west?red:0x478123,u,3.891,depth-.077,span,1.151,.214)
  if(west){
    caption(s,u,5.759,.165,3.479,1.54,'БЕГЕМОТ','#f5e2ac','#286099')
    if(s.detail)caption(s,u,5.142,.177,2.569,.283,'ТОРГОВЫЙ ЦЕНТР','#a43b2c')
  }else if(east){
    caption(s,u,3.88,depth+.051,1.258,.859,'F','#b54834','#77da65')
  }else{
    caption(s,u,3.86,depth+.051,3.889,.993,'ПЯТЁРОЧКА','#518728','#faf4ed')
    if(s.detail)caption(s,u+1.717,2.033,.135,.581,.822,'8–22','#1c6537')
  }
}

export function begemotWall77(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle),s=venueWall(g,b,detail,e)
  const L=e.length,u=L/2
  course(face,w,7,slate,L,.36,.013,.941)
  for(let n=0;n<3;n++)course(face,w,0,straw,L,.824+(n+.5)*3.376,0,3.376)
  s.box(0x665342,u,b.h-.143,.11,L,.224,.247)
  if(i===2){
    // West end. Three inset display bays with opaque dark centre
    // panels and small upstairs windows above the shop advertising.
    for(const x of [6.731,12.068,17.405]){
      s.rect(soot,x,4.161,.043,3.223,6.785)
      glass(s,x,6.818,.079,3.215,1.311)
      glass(s,x,2.992,.079,3.215,1.033)
      s.box(0xaf8149,x,7.626,.09,3.329,.087,.194)
    }
    caption(s,9.43,4.792,.165,8.981,1.758,'ВИТАЛИЙ   •   КЛАССНАЯ МОДА','#f2e7d4','#4c326b')
    caption(s,17.405,2.994,.161,3.187,.768,'ПОЛЛИ','#16818a')
    s.box(0x806957,u,8.796,.148,L,.224,.343)
    for(const x of [3.963,9.336,14.784])s.box(straw,x,4.821,.046,.138,8.174,.115)
  }else if(i===6){
    s.rect(slate,u,1.568,.032,L,3.137)
    glass(s,u,2.518,.082,L-.443,2.884,14)
    s.rect(cream,u,2.468,.129,L-.415,.089)
    s.box(red,u,4.019,.289,L,1.207,.638)
    caption(s,7.981,4.033,.636,15.884,1.133,'ПЯТЁРОЧКА','#458331','#ffffec')
    caption(s,18.86,4.042,.641,4.669,1.016,'OZON','#a12d84')
    for(let n=0;n<5;n++){
      const x=L*(n+.5)/5
      glass(s,x,5.771,.061,3.631,1.696)
      glass(s,x,9.493,.062,2.473,1.189)
    }
    caption(s,10.876,7.253,.134,17.513,1.338,'FIX   price','#c8ebf3','#228bb6')
    if(s.detail)for(let k=0;k<8;k++)s.rect(k%2?0x43863a:0xf2eee6,1.474+1.837*k,2.023,.166,1.189,1.191)
  }else if(i===1||i===0||i===19||i===9||i===7||i===3||i===5){
    tower(s,u,L)
    if(i===9)caption(s,u,9.071,.144,4.44,1.146,'FIX price','#433d3a','#f7f6ea')
  }else if(i===4){
    s.rect(soot,u,5.543,.039,L,10.732)
    glass(s,u,6.319,.075,L-.413,2.794)
  }else if(i===8){
    s.rect(soot,u,5.311,.038,L,10.651)
    glass(s,u,5.752,.07,L-.555,1.401)
    caption(s,u,7.59,.138,L-.626,.726,'FIX price','#413939','#eeeddc')
  }else if(i===16||i===14||i===12||i===11){
    const n=Math.floor(L/4.24)
    for(let j=0;j<n;j++){
      const x=(j+.5)*L/n
      if(i!==11)glass(s,x,4.946,.069,2.161,1.736)
      if(i===14||i===12)glass(s,x,9.477,.072,2.716,1.032)
      if(j%2&&i!==11){
        s.box(0xbdbaaa,x+.831,3.386,.213,.728,.568,.441)
        if(detail)s.rect(0x736d5b,x+.69,3.374,.446,.411,.434)
      }
    }
    s.box(0x8c704d,u,7.281,.127,L,.177,.344)
    if(i===12||i===14)s.rect(cream,u,9.119,.032,L,3.145)
  }
  for(const d of b.doors)if(d.begemot77.i===i)entry(s,d)
}
