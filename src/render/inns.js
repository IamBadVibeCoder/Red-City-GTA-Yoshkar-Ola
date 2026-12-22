import {rubiton,revizor} from '../geo/inns.js'
import {venueWall,flank,doors,caption,pavement,glint,steps} from './venue-parts.js'
import {entryFrame,outerWalls,panes,shopDoor,warm,white,steel} from './arrival-parts.js'
import {azimutInn,shopGables} from './voskresensky.js'

const iron=0x323234,brass=0xb99c65,sand=0xdfbd8b,terracotta=0x984f3c,beige=0xeed6aa,granite=0x5e493f

// A small alphabet for the actual metal lettering on the roof. Nothing
// behind these strokes occludes the sky or the neighbouring buildings.
const glyphs={
  О:'001020212212020100',Т:'0020 101112',Е:'20000222 0121',
  Л:'02102022',Ь:'000202222101',Р:'0200202101',В:'000220 00202101212202',
  И:'00022022',З:'00202122221202 0121',Ъ:'001012222111'
}
function ironLetters(w,text,x,y,d,width,h,color){
  const pitch=width/text.length
  for(let i=0;i<text.length;i++){
    const u=x+pitch*(i+.5-text.length*.5)
    w.box(iron,u,y-h*.33,d-.088,.041,h*.655,.058)
    for(const strip of glyphs[text[i]].split(' ')){
      const p=j=>[u+(Number(strip[j])-1)*pitch*.314,y+h*(.5-Number(strip[j+1])*.5),d]
      for(let j=2;j<strip.length;j+=2)w.bar(color,p(j-2),p(j),.073,5)
    }
  }
}
function portal(w,x,y,d,width,h,frame=white){
  w.rect(0x743c30,x,y,d,width+.249,h+.268)
  w.rect(frame,x,y+.026,d+.043,width+.172,h+.167)
  w.rect(iron,x,y+.038,d+.078,width-.078,h-.101)
  if(w.detail){
    glint(w,x,y+.033,d+.105,width-.234,h-.256,0x899aa3)
    w.rect(iron,x,y-.021,d+.131,.077,h-.183)
    w.rect(iron,x,y+h*.213,d+.138,width-.132,.072)
    w.box(frame,x,y-h*.5-.103,d+.117,width+.202,.104,.167)
  }
}
function pointWindow(w,x,y,d,width,rise,frame=warm){
  const pt=(i,r,v)=>{
    const a=Math.PI*i/10,c=Math.cos(a)
    return w.point(x+(width*.5-r)*c,y+(rise-r)*Math.sin(a)*(1-.423*Math.abs(c)),v)
  }
  for(let i=0;i<10;i++){
    w.batch.quad(frame,pt(i,0,d),pt(i+1,0,d),pt(i+1,.177,d),pt(i,.177,d))
    w.batch.quad(beige,pt(i,.199,d-.028),pt(i+1,.199,d-.028),w.point(x,y,d-.028),w.point(x,y,d-.028))
  }
}
function revizorStairs(w,d){
  const s=d.stairs,b=w.b,r=b.sideRamp
  steps(w,0,s,false,0x9d8b7b)
  for(const k of [-1,1]){
    const x=k*s.half
    for(const h of [.516,.928]){
      w.bar(iron,[x,s.height+h,s.start],[x,h,s.depth],.024,5)
      if(k<0)w.bar(iron,[x,s.height+h,.067],[x,s.height+h,s.start],.023,5)
    }
    for(let i=0;i<=6;i++){
      const t=i/6
      w.cylinder(iron,x,s.height*(1-t),s.start+t*(s.depth-s.start),.027,.937,.028,5)
    }
  }
  const v=venueWall(w.g,b,w.detail,{...r,angle:Math.atan2(-r.nx,r.nz)})
  v.box(granite,0,r.height/2,r.start*.5,r.half*2,r.height,r.start)
  const p=(u,y,v0)=>v.point(u,y,v0)
  v.batch.quad(0xa89984,p(-r.half,r.height,r.start),p(r.half,r.height,r.start),
    p(r.half,.019,r.depth),p(-r.half,.019,r.depth))
  for(const k of [-1,1]){
    const x=k*r.half
    v.batch.quad(granite,p(x,0,r.start),p(x,r.height,r.start),p(x,.015,r.depth),p(x,0,r.depth))
    for(const y of [.431,.911]){
      v.bar(iron,[x,y+r.height,.032],[x,y+r.height,r.start],.026)
      v.bar(iron,[x,y+r.height,r.start],[x,y,r.depth],.026)
    }
    if(w.detail)for(let i=0;i<7;i++){
      const t=i/6
      v.cylinder(iron,x,r.height*(1-t),r.start+(r.depth-r.start)*t,.033,.917,.031,5)
    }
  }
}
function inspector(g,b,detail){
  const w=venueWall(g,b,detail,revizor),d=g.world.doors[1565]
  outerWalls(w,b,9.946,terracotta,(a,e,h)=>{
    const x=e.length*.5
    a.rect(granite,x,.567,.017,e.length,1.173)
    a.box(sand,x,9.962,.083,e.length+.22,.199,.35)
    a.box(sand,x,5.033,.061,e.length+.035,.158,.183)
    a.rect(beige,x,5.311,.088,e.length,.091)
    a.rect(0x884735,x,9.519,.034,e.length,.547)
    if(Math.cos(a.angle-revizor.angle+Math.PI*.5)>.955)return
    const n=Math.round(e.length/3.325)
    for(let j=0;j<n;j++){
      const u=e.length*(j+.5)/n,p=e.point(u)
      if(Math.hypot(p.x-b.doors[0].x,p.z-b.doors[0].z)>2.24)portal(a,u,3.126,.051,1.637,2.127)
      portal(a,u,7.355,.051,1.721,2.179)
    }
  },0x56524d)
  const v=entryFrame(g,d,detail)
  const cream=0xf5ebdf
  v.box(0x984d38,0,9.637,.113,14.014,2.478,.217)
  v.box(0xc36840,0,11.413,.132,3.594,3.798,.327)
  v.rect(sand,0,13.191,.278,3.638,.234)
  v.rect(0xaf5c38,0,13.472,.142,1.836,1.317)
  pointWindow(v,0,13.885,.194,2.007,.816)
  for(const k of [-1,1]){
    v.box(sand,k*.936,13.489,.184,.128,1.107,.197)
    v.box(sand,k*1.747,11.983,.273,.197,2.631,.225)
    v.box(cream,k*4.429,10.919,.183,5.395,.133,.237)
    for(const x of [1.731,6.889,10.817]){
      v.box(0xb76742,x*k,5.59,.138,.458,8.971,.202)
      v.rect(0xd4855c,x*k,5.59,.256,.186,8.964)
      v.box(sand,x*k,9.832,.197,.606,.269,.292)
    }
    for(const x of [2.768,5.324,8.86]){
      const mid=x<8
      portal(v,k*x,2.943,.088,1.844,2.231)
      portal(v,k*x,6.897,.094,1.853,2.163)
      if(mid)pointWindow(v,k*x,8.047,.209,2.039,1.542,cream)
    }
    v.box(0xdfc2a3,k*8.878,9.296,.157,3.611,.148,.237)
    if(detail)for(let i=0;i<12;i++)
      v.box(0xd79767,k*(7.33+.271*i),9.499,.163,.152,.168,.192)
  }
  v.arch(cream,0,10.387,.332,1.387,2.458)
  v.arch(0x252327,0,10.521,.353,1.053,2.091)
  v.rect(0x696b72,0,11.447,.376,.667,1.693)
  v.rect(iron,0,11.426,.402,.083,1.696)
  portal(v,0,6.509,.235,1.836,3.014)
  pointWindow(v,0,8.062,.353,2.079,1.537)
  revizorStairs(v,d)
  v.rect(cream,0,2.787,.148,2.795,3.533)
  doors(v,0,d.stairs.height,.221,2.063,2.889,0x51392e,0x846d67)
  v.box(cream,0,4.528,1.101,5.107,.364,2.489)
  for(const k of [-1,1]){
    v.box(cream,k*2.143,2.641,1.636,.331,3.583,.398)
    v.box(granite,k*2.143,.493,1.636,.401,1.107,.411)
  }
  v.box(iron,0,5.722,2.251,4.671,.05,.058)
  if(detail)for(let j=-9;j<=9;j++){
    v.box(iron,j*.252,5.215,2.251,.037,.979,.042)
    if(j%2===0)v.ring(iron,j*.252+.12,5.193,2.266,.128,.096,7)
  }
  ironLetters(v,'ОТЕЛЬ',-8.663,10.732,.143,4.973,1.201,0xb92928)
  ironLetters(v,'РЕВИЗОРЪ',8.708,10.756,.143,5.741,1.119,0xb72927)
  caption(v,0,4.205,.288,2.454,.302,'РЕВИЗОРЪ','#72352b','#f2d89e')
  shopDoor(entryFrame(g,b.doors[0],detail),b.doors[0],1.979,2.676,'КАФЕ РЕВИЗОРЪ','#69482f')
  pavement(w,21.918,-22.424,22.052,-.217,5.646,0xe2c8ab)
  pavement(w,-19.271,1.824,21.577,1.6,4.678,0xdac0ab,-.01)
}

function rubitonCanopy(w){
  const pt=(u,d,k=0)=>w.point(u,4.028+1.714*Math.exp(-(u*u)/17.458)+k,d)
  for(let i=-9;i<9;i++){
    const x=i*.837,t=x+.837
    w.batch.quad(0x44463e,pt(x,.348),pt(t,.348),pt(t,4.296),pt(x,4.296))
    w.batch.quad(0x282e2d,pt(x,4.296),pt(t,4.296),pt(t,4.296,-.172),pt(x,4.296,-.172))
    if(w.detail&&i%2===0){
      const a=pt(x,.349)[1]
      w.bar(iron,[x,a-.043,.412],[x,a-.043,4.298],.046,4)
    }
  }
  w.box(iron,0,4.101,3.765,13.579,.227,.189)
  for(const k of [-1,1])for(const x of [3.228,6.687]){
    const base=x*k
    w.box(iron,base,2.046,3.598,.207,4.146,.212)
    for(const d of [-1,1])w.bar(iron,[base,3.199,3.597],[base+d*.88,4.071,3.62],.053,4)
  }
  w.box(0x886553,0,.625,1.359,6.134,1.278,2.084)
  w.box(0xb7937a,0,1.289,1.374,6.143,.087,2.13)
  w.box(iron,0,2.224,2.396,5.948,.088,.085)
  if(w.detail)for(let i=-11;i<12;i++)w.box(iron,i*.264,1.778,2.399,.04,.873,.039)
  caption(w,0,4.52,3.965,4.427,.812,'RUBITON','#363833','#fff8e2')
  w.box(iron,0,4.494,3.848,4.566,.879,.166)
}
function rbDecor(w,x,detail){
  const c=0xe8c38b
  for(const k of [-1,1]){
    const u=x*k
    w.box(c,u,8.818,.573,.241,14.277,.311)
    if(detail)for(let j=0;j<21;j++)w.rect(0xac7753,u,2.446+j*.671,.75,.177,.059)
  }
}
function hotelR(g,b,detail){
  const w=venueWall(g,b,detail,rubiton)
  for(const [j,p] of b.parts.entries()){
    const H=j?15.786:8.711
    outerWalls(w,p,H,j?0xb7775e:0xd6ac78,(a,e,h)=>{
      const x=e.length*.5
      a.rect(granite,x,.614,.026,e.length,1.24)
      a.box(0x395746,x,h-.1,.04,e.length+.149,.229,.264)
      a.box(beige,x,4.373,.069,e.length,.136,.247)
      a.rect(0xb76e54,x,2.656,.041,e.length,3.203)
      const n=Math.floor(e.length/3.483)
      if(j&&Math.cos(a.angle-w.angle)>.983&&e.length>28)return
      for(let i=0;i<n;i++){
        const u=(i+.5)*e.length/n
        for(let l=0;l<(j?4:2);l++)panes(a,u,2.528+l*3.753,.059,1.948,1.943,white,0xaabdc0,false)
        if(i)a.rect(0x9f6254,i*e.length/n,h*.5,.087,.364,h)
      }
    },0x46584a)
  }
  const f=flank(w,.051,.326,0)
  f.rect(0xc17453,0,9.771,.142,29.873,11.914)
  for(const x of [3.719,5.48,7.822,10.092,12.475,14.291])rbDecor(f,x,detail)
  for(const k of [-1,1]){
    for(const x of [6.687,8.951,11.289,13.46]){
      for(let j=0;j<4;j++)panes(f,k*x,2.681+3.657*j,.184,1.463,1.892,white,0xabbdc1,false)
      f.rect(0x9e5947,k*x,11.886,.235,1.545,1.319)
    }
    for(let j=0;j<3;j++){
      panes(f,k*4.746,6.379+3.364*j,.193,1.731,2.174)
      if(!j)continue
      const y=5.226+3.361*j
      f.box(0x7d5039,k*4.746,y,.715,2.646,.203,1.342)
      f.box(iron,k*4.746,y+1.035,1.35,2.492,.064,.043)
      if(detail)for(let m=-4;m<=4;m++)f.box(iron,k*4.746+m*.29,y+.553,1.354,.034,.959,.042)
    }
  }
  f.arch(0xe4b979,0,4.207,.346,6.197,13.96,2.514)
  f.ring(0x415c48,0,15.661,.359,3.251,3.094,19,0,Math.PI,.812)
  for(const k of [-1,1]){
    const x=k*1.383
    f.rect(0xba7156,x,10.001,.398,1.884,10.645)
    pointWindow(f,x,14.904,.45,2.073,1.816,0xa05e4a)
    panes(f,x,7.973,.421,1.618,4.847)
    panes(f,x,12.886,.448,1.588,2.177)
    f.box(0x7d5a41,k*3.145,10.014,.329,.423,12.989,.47)
  }
  for(let j=0;j<4;j++)f.ring(brass,-1.401+j*.927,17.177-.134*Math.abs(j-1.5),.44,.184,0,5)
  for(const [i,t] of Array.from('ОТЕЛЬРЕСТОРАН').entries()){
    caption(f,0,13.828-i*.554,.529,.517,.534,t,'#deb778','#432f2b')
  }
  for(const d of b.doors){
    const v=entryFrame(g,d,detail),s=d.stairs
    steps(v,0,s,true,0xc99468)
    doors(v,0,s.height,.238,2.087,2.743,0x393834,0xabb6bb)
    caption(v,0,3.798,.307,1.893,.321,d.id===1427?'ОТЕЛЬ':'РЕСТОРАН','#322e29')
  }
  rubitonCanopy(w)
  pavement(w,-16.993,5.172,16.414,5.172,10.354,0xd0bcab)
  pavement(w,-20.03,-10.51,-20.03,4.87,5.955,0xc6b7a3)
}

export function inn(g,b,detail){
  if(b.arrival==='gables')return shopGables(g,b,detail)
  if(b.arrival==='rubiton')return hotelR(g,b,detail)
  if(b.arrival==='revizor')return inspector(g,b,detail)
  return azimutInn(g,b,detail)
}
