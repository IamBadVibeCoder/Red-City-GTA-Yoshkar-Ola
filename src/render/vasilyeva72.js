import {bays} from './grade-bands52.js'
import {venueWall,caption,steps} from './venue-parts.js'
import {edge} from '../geo/blocks.js'

const cement=0xbcbbb5,grey=0x5e6565,bar=0x343432,oxide=0x974930
const aluminium=0xb1bdc6,iron=0x4d5152,white=0xe4e2da,blue=0x0162bd,pink=0xf22e82

function metal(w,u,y,color,width=1.094){
  w.box(0x302a2a,u,y+1.068,.057,width+.138,2.184,.114)
  w.rect(color,u,y+1.049,.128,width,2.069)
  if(w.detail){
    w.box(0x2d2726,u+width*.339,y+1.012,.158,.039,.294,.047)
    w.rect(0xe4e3d8,u+.133,y+1.527,.137,.199,.298)
    w.rect(0x655a52,u+.105,y+1.584,.141,.087,.015)
    w.rect(0x655a52,u+.122,y+1.533,.139,.118,.016)
  }
}
function grille(w,u,y,width,h){
  if(!w.detail)return
  const n=Math.round(width/.147)
  for(let i=0;i<=n;i++)w.rect(iron,u+width*(i/n-.5),y,.138,.021,h)
  for(const z of [-1,1])w.rect(iron,u,y+.338*h*z,.144,width,.029)
}
function sideFlight(g,w,d){
  const s=d.stairs,{height:h,side:dir,half,start,depth,count}=s
  const b=venueWall(g,d.b,w.detail,{x:s.x,z:s.z,angle:Math.atan2(-s.nx,s.nz)})
  const u=-dir*half
  steps(b,0,s,false,cement)
  b.box(0xaca89c,u,h*.5-.017,start/2,.095,h+.028,start)
  const stride=(depth-start)/count
  const run=depth-.04
  b.bar(bar,[u,h+.897,0],[u,h+.897,start],.032)
  b.bar(bar,[u,h+.897,start],[u,.939,run],.032)
  for(let i=0;i<=count;i++){
    const v=start+i*stride
    const y=h*(1-i/count)
    b.box(0xb7b4ab,u,y*.5-.019,v+.5*stride,.094,y+.017,stride+.015)
    if(i===count||i%2===0)b.cylinder(bar,u,y,v,.027,.91,.027,6)
    if(w.detail&&i<count){
      b.bar(bar,[u,y+.138,v],[u,y-.007,v+stride],.019)
      b.bar(bar,[u,y+.137,v],[u,y+.845,v],.015)
    }
  }
  if(w.detail){
    for(let i=0;i<8;i++)b.cylinder(bar,u,h,(i+.16)*start/8,.017,.899,.018,5)
  }
}

function homeFront(g,b,e,i,detail,face,w,pane){
  const v=venueWall(g,b,detail,e)
  if(i===2){
    // The descent to the pickup point is represented by a level walk.
    // The original corner and the open side of the canopy are retained.
    metal(v,8.398,0,0x73706c,1.26)
    for(const u of [.119,3.847,7.985,9.319])v.box(bar,u,1.328,2.678,.073,2.66,.073)
    v.box(0xb8997c,4.633,2.656,1.415,9.61,.105,2.821)
    v.box(bar,4.633,2.586,2.768,9.624,.135,.091)
    v.box(0xd9d3bb,5.189,.511,2.678,8.271,1.037,.122)
    v.box(0xd9d3bb,9.319,1.304,1.352,.126,2.605,2.652)
    v.box(iron,4.695,.978,2.678,9.288,.057,.091)
    if(detail){
      for(let j=0;j<20;j++)v.box(0x88664f,.411+j*.444,2.571,1.36,.039,.074,2.673)
      caption(v,2.23,1.878,2.755,1.259,.448,'Ozon','#006aff','#faf8ec')
      caption(v,5.892,2.857,.086,1.05,.311,'4А','#214767','#fffce4')
    }
    const corner=edge(b.p,1)
    const s=venueWall(g,b,detail,corner)
    s.box(blue,19.561,2.991,.154,2.381,.646,.152)
    s.box(pink,18.653,2.786,.242,.412,.153,.028)
    caption(s,19.56,2.995,.263,2.172,.575,'Ozon','#174fce','#fffceb')
    return
  }
  if(i!==1)return
  bays(e.length,(x,width)=>{
    face(w,0,0xb96847,x,2.073,.043,width,3.051)
    face(w,7,0xb7b5af,x,.321,.043,width,.645)
  })
  // Two staircases descend towards the centre of one brick colonnade.
  const doors=b.doors.filter(d=>d.vasilyeva72?.i===1)
  for(const d of doors){
    const u=d.vasilyeva72.u
    if(d.stairs)sideFlight(g,v,d)
    metal(v,u,d.stairs?.height||0,0x365742)
  }
  v.box(0xb9b5aa,9.074,3.685,1.544,18.115,.183,3.128)
  v.box(0x8c5341,9.074,3.804,3.045,18.115,.091,.169)
  v.box(0xc8c8c0,2.912,3.858,3.073,5.77,.448,.178)
  for(const u of [3.786,9.269,13.053,17.822]){
    v.box(oxide,u,1.823,2.866,.365,3.665,.362)
    face(w,0,0xc57850,u,1.803,3.057,.365,3.655)
  }
  for(const [u,y,width,h]of [[2.585,2.088,1.355,.977],[11.764,2.116,2.159,1.487]]){
    pane(u,y,width,h,.058,2)
    grille(v,u,y,width,h)
  }
  v.box(0xd2c6af,8.107,2.847,.221,.771,.551,.349)
  v.ring(0x716b56,8.054,2.845,.403,.218,.019,12)
  for(let k=0;k<5;k++)pane(11.957,5.193+k*3.014,1.823,1.388,.099,k+3)
  if(!detail)return
  caption(v,1.891,2.99,2.776,3.526,1.032,'Адамит','#77534e','#e6cece')
  caption(v,6.037,3.289,.187,2.344,.367,'ГАСТРОНОМ','#4f8934','#fff4d8')
  caption(v,4.117,1.695,3.069,1.112,.629,'Виноград','#617d28','#fff4d8')
  caption(v,15.224,2.716,.125,1.257,1.003,'Автолидер','#224879','#ecede7')
  v.ring(0x953c2d,5.314,3.867,3.215,.361,0,14)
  caption(v,5.314,3.89,3.234,.535,.363,'24','#a6291c','#ffdf35')
  v.box(0x71a439,9.269,2.218,3.064,.383,1.749,.039)
  caption(v,9.269,2.741,3.099,.28,.272,'Г','#71a439','#faf6cf')
  v.rect(bar,10.638,.363,.082,.693,.424)
  grille(v,10.638,.363,.693,.424)
}

export function vasilyevaUnits72(g,b,e,i,detail,face,w,pane){
  if(b.id===12786)return homeFront(g,b,e,i,detail,face,w,pane)
  const main=i===5
  const d=b.doors.find(d=>d.vasilyeva72?.i===i)
  const u=d.vasilyeva72.u,v=venueWall(g,b,detail,e)
  const a=main?u-6.427:0,z=main?u+7.008:e.length
  bays(z-a,(x,l)=>{
    face(w,0,0xd9906e,x+a,1.526,.031,l,3.039)
    face(w,1,0xe1bd75,x+a,3.347,.029,l,.761)
  })
  const span=main?2.447:2.082,centre=main?33.138:u
  for(const x of [centre-span,centre+span]){
    pane(x,1.596,main?1.06:1.955,1.658,.091,4)
    grille(v,x,1.596,main?1.06:1.955,1.64)
  }
  // Opposed triangular panes under the yellow gable.
  for(const k of [-1,1]){
    const x=centre+.188*k,y=3.719
    const t=v.point(x+k*2.612,y,.091)
    v.batch.quad(0x414951,v.point(x,y,.091),t,t,v.point(x,y+.572,.091))
    if(detail)for(let j=0;j<3;j++)
      v.box(0xd7d1c9,x+.713*k*j,y+.285*(1-.274*j),.098,.041,.568*(1-.274*j),.049)
  }
  metal(v,u,0,0x493a35)
  if(main){
    metal(v,u+1.539,0,0x443832)
    v.box(0xbbb9b1,33.261,2.915,1.217,5.475,.181,2.331)
    v.box(aluminium,33.261,3.159,2.35,5.475,.727,.129)
    for(const x of [31.107,35.415])
      v.cylinder(grey,x,0,2.147,.104,2.886,.104,8)
    if(detail){
      caption(v,31.647,1.682,.193,.362,.456,'ПРОКАТ','#386968','#e5ecee')
      for(let i=0;i<49;i++)v.rect(0x9ca5ad,30.639+i*.109,3.155,2.422,.017,.692)
    }
  }else{
    for(const x of [6.219,8.781]){
      v.box(iron,x,1.466,.545,.114,2.925,.114)
      v.batch.quad(iron,v.point(x,2.838,.037),v.point(x,2.838,1.077),
        v.point(u,3.487,1.077),v.point(u,3.487,.037))
    }
    const t=v.point(u,3.483,1.061)
    v.batch.quad(white,v.point(6.219,2.838,1.061),v.point(8.781,2.838,1.061),t,t)
    if(detail){
      caption(v,11.882,2.29,.097,1.913,.974,'Голос Ок','#f2eeec','#985577')
      caption(v,u-.932,1.391,.164,.338,.508,'Корм12','#42553b','#f2e7d8')
      v.box(iron,9.112,.341,.358,.305,.676,.337)
    }
  }
}
