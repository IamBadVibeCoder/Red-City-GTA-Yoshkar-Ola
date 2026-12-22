import {palaceScript,palaceSide,palaceLowSide,palaceRamp,palaceDoors} from './palace52.js'
import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'
import {club,clubAt,fountains} from '../geo/victory-park.js'

const ivory=0xefe9dc,stucco=0xe6d6bf,cap=0x989084,tin=0x545e5d,pane=0x344653,metal=0x393e3d
function wall(g,f){
  return new Wall(g.use('venue'),f.x,f.z,f.angle)
}
function sign(g,w,text,u,y,d,width,h,bg,ink){
  const [x,,z]=w.point(u,y,d)
  g.sign(text,x,y,z,-w.sin,w.cos,width,h,bg,ink)
}
function steps(w,s){
  for(let i=0;i<s.count;i++){
    const v=s.depth-(s.depth-s.start)*i/s.count,y=s.height/s.count
    const shift=s.ramp?(s.half+s.ramp.edge)*.5:0
    const width=(s.half-shift)*2
    w.box(0x887563,shift,(i+.5)*y,v/2,width,y,v)
    w.box(0xb2a490,shift,(i+1)*y-.017,v-.046,width+.018,.035,.114)
  }
}
function glass(w,u,y,v,width,h,frame=ivory){
  w.rect(frame,u,y,v,width,h)
  w.rect(0x283235,u,y,v+.014,width-.1,h-.1)
  w.rect(pane,u,y,v+.026,width-.17,h-.16)
  w.rect(0x516374,u,y+h*.25,v+.032,width-.2,h*.372)
  w.rect(frame,u,y,v+.039,.05,h)
}

// Chamfered corner and split-level parapet at Komsomolskaya 124B.
export function balloonStore(g,b,detail){
  const shell=g.use('venue')
  shell.horizontal(tin,b,3.682)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=wall(g,e),u=e.length/2
    w.box(0xe5d487,u,1.756,-.183,e.length+.025,3.924,.363)
    w.box(0x494134,u,.117,.012,e.length+.08,.319,.087)
    w.box(ivory,u,3.366,.011,e.length+.099,.733,.115)
    w.box(0xf4ead6,u,2.793,.011,e.length+.078,.076,.084)
    if(i===1){
      steps(new Wall(shell,b.doors[0].x,b.doors[0].z,e.angle),b.doors[0].stairs)
      for(let j=0;j<3;j++)glass(w,u+.193+(j-1)*1.116,1.487,.073,1.153,2.418)
      w.box(ivory,u+.193,1.217,.129,1.151,.062,.047)
      w.box(tin,u+.612,1.456,.192,.044,.396,.061)
      w.box(0xb22a1f,u,4.157,0,e.length,.962,.126)
      if(detail){
        sign(g,w,'МТС',u,4.166,.077,2.358,.758,'#be372d')
        sign(g,w,'ПРАЗДНИК',u+.177,1.972,.186,.78,.228,'#c53722')
      }
    }
    if(i===0||i===2||i===3){
      glass(w,i===0?.97:u,1.511,.052,i===3?2.45:.896,1.554)
      if(i===0&&detail)sign(g,w,'ПОДАРКИ',2.769,1.498,.061,1.72,.526,'#e1ae2f','#ad301b')
      w.box(0x36302a,u,4.102,.324,e.length-.046,.778,.131)
      if(detail){
        sign(g,w,i===0?'Весёлая затея':i===2?'Шары':'Русский фейерверк',u,4.102,.401,e.length-.087,.71,'#332e2b','#ffc85d')
        if(i===0)sign(g,w,'Надуем  •  Украсим',u,3.232,.105,3.459,.428,'#fcf2d8','#555248')
      }
    }
  }
}

function basin(g,f,detail){
  const w=wall(g,f),a=f.length/2,d=f.width/2
  // The actual two autumn pools are drained. Preserve the raised stone
  // coping, pipework and brass jets during the off-season.
  w.box(0x8c918d,0,.054,0,f.length,.149,f.width)
  for(const k of [-1,1]){
    w.box(0x725947,0,.176,k*d,f.length,.422,.284)
    w.box(0xa99484,0,.374,k*d,f.length,.098,.421)
    w.box(0x705747,k*a,.176,0,.284,.422,2*d+.272)
    w.box(0xa99484,k*a,.374,0,.419,.098,2*d+.428)
    if(detail)for(let i=-Math.floor(a);i<=a;i++)w.box(0x7d6859,i,.424,k*d,.025,.014,.417)
  }
  for(const k of [-1,0,1]){
    w.box(tin,0,.163,k*2.7,f.length-.681,.101,.097)
    if(detail)for(let i=-4;i<=4;i++)w.cylinder(0x93724c,i*(a-.862)/4,.192,k*2.7,.089,.133,.044,6)
  }
}
function ground(g){
  const slab=g.use('paving')
  for(const [u,a,b,width,color,y] of [[-1.6,-2.36,37.853,68.14,0xd1beb1,-.023],[0,4.72,37.85,10.38,0xc0ad9d,-.014],[-.03,37.29,53.01,7.06,0xbeafa2,-.019]]){
    const p=clubAt(u,a),q=clubAt(u,b)
    slab.strip(color,p.x,p.z,q.x,q.z,width,y,4.384,.024)
  }
}
function hallFace(w,detail){
  w.box(stucco,-14.23,7.673,-1.459,57.4,8.455,2.951)
  w.box(ivory,-14.23,11.86,-1.38,57.76,.299,3.492)
  w.box(cap,-14.23,12.07,-1.374,57.83,.133,3.553)
  for(let i=0;i<17;i++){
    const x=-36.83+2.759*i
    w.box(0xbfb5ac,x,7.779,.097,2.242,6.182,.404)
    w.rect(0xa79e94,x,7.785,.306,1.994,5.965)
    w.rect(0xd0c3b4,x,7.785,.309,1.873,5.901)
    w.box(0xffeddb,x,4.62,.307,2.264,.132,.204)
    if(i%4===0){
      w.rect(0x983023,x,7.772,.311,1.705,5.746)
      w.rect(0xe3aa52,x,5.524,.314,1.717,.035)
      if(detail){
        w.ring(0xdfb66f,x,8.195,.318,.593,.466,14)
        for(let j=-1;j<=1;j++)w.rect(ivory,x,6.697+.188*j,.328,1.085,.087)
      }
    }else{
      for(const y of [5.768,9.627])glass(w,x,y,.323,1.758,2.079,metal)
      w.rect(0xded0bb,x,7.774,.315,1.841,1.79)
    }
  }
  w.box(metal,11.54,8.092,.133,5.23,5.834,.469)
  w.rect(0x2d3536,11.54,8.085,.382,5.104,5.701)
  for(const v of [-10.54,12.263])w.box(stucco,v,1.75,-1.207,3.718,3.73,2.533)
  for(let i=-7;i<=6;i++){
    const x=i*1.35
    glass(w,x,1.979,.126,1.379,2.826,metal)
    w.box(0x644d42,x,1.141,.186,1.348,1.162,.053)
  }
  for(const u of [-9.46,7.99])w.box(0xd2c3b1,u,1.89,.955,.802,3.78,.759)
  w.box(0xb6b8ad,-12.249,3.944,-.727,53.47,.728,4.341)
  w.box(ivory,-12.256,4.348,-.699,53.54,.122,4.431)
  w.box(0x948574,-12.231,3.573,-.699,53.511,.092,4.431)
  for(let i=0;i<13;i++)glass(w,-37.318+i*1.907,1.785,-2.246,1.853,2.977,tin)
  for(let i=0;i<7;i++)glass(w,-42.681+i*.621,5.82,3.932,.646,10.699,tin)
  w.box(0xa79e8a,-42.669,6.451,2.067,1.041,12.97,4.029)
  w.ring(0x43433c,-42.632,9.483,4.102,.585,0,12)
  w.ring(ivory,-42.632,9.483,4.113,.49,0,12)
  w.rect(0x524739,-42.632,9.65,4.119,.043,.382)
  w.rect(0x524739,-42.474,9.463,4.119,.32,.034)
  palaceScript(w)
  if(detail){
    for(let i=0;i<136;i++)w.box(ivory,-38.565+i*.39,3.964,1.477,.098,.581,.081)
    for(const i of [-5,-4,3,4,5]){
      const x=i*1.35
      w.rect(ivory,x,1.9,.234,1.161,2.48)
      w.rect(i%2?0x783c36:0x30414d,x,1.9,.241,1.053,2.307)
      w.ring(i%2?0xffbc5f:0x7087aa,x,2.258,.244,.382,.284,12)
      for(let j=0;j<3;j++)w.rect(ivory,x,1.305-j*.107,.246,.761,.047)
    }
  }
}
export function palace(g,b,detail){
  const shell=g.use('venue')
  for(let i=0;i<b.parts.length;i++){
    if(i===5||i===6||i===8)continue
    const a=b.parts[i],top=i===1?11.9:a.h
    shell.horizontal(tin,a,top)
    for(let j=0;j<a.p.length/2;j++){
      const e=edge(a.p,j),w=wall(g,e)
      w.box(i===9?0xa8988a:stucco,e.length*.5,(a.base+top)*.5,-.076,e.length+.05,top-a.base,.172)
      if(i===9&&e.length>11)for(let k=1;k<=8;k++)w.box(cap,e.length*k/9,16.33,.047,.137,7.34,.174)
      if(i===1&&j===8)palaceSide(w,e,top,glass,detail)
      if(i===0&&(j===2||j===3))palaceLowSide(w,e,glass)
      if(i===1&&j>8&&e.length>18&&detail){
        const m=Math.round(e.length/3.82)
        for(let k=0;k<m;k++)for(let v=0;v<3;v++)glass(w,e.length*(k+.5)/m,2.457+v*3.446,.056,1.632,1.907)
      }
    }
  }
  ground(g)
  const w=wall(g,club)
  hallFace(w,detail)
  palaceDoors(w,detail)
  const d=b.doors.find(d=>d.id===2096),alania=b.doors.find(d=>d.id===2095)
  steps(w,d.stairs)
  if(d.stairs.ramp)palaceRamp(g,w,d.stairs)
  for(const f of fountains)basin(g,f,detail)
  if(!detail)return
  sign(g,w,'ДК им. В. И. Ленина',-1.466,3.948,1.548,12.381,.685,'#8e292b')
  sign(g,w,'АФИША',11.543,10.436,.386,3.698,.753,'#2d3536')
  const k=wall(g,{...alania,angle:Math.atan2(-alania.nx,alania.nz)})
  glass(k,0,1.252,.056,1.872,2.494)
  sign(g,k,'Алания',0,2.859,.182,3.444,.738,'#72432f')
}
