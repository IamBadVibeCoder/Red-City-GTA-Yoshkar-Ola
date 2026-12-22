import {churchDrums,churchFence,churchGates} from '../geo/lenin-centre.js'
import {Wall,lathe,crown} from './masonry.js'
import {cladding as face,side,band,ivory,cream,timber,iron} from './academic-base.js'
import {caption,steps,pavement,flank} from './venue-parts.js'

const brick=0xda8b4d,ochre=0xc0753e,red=0xb15635,shadow=0x8e4727,dusk=0x57392e
const white=0xf5ebd9,blue=0x1e5898,sea=0x164783,slate=0x0d355e
const brass=0xe6b554,green=0x2d6839,gold=0xf3c969
const tau=Math.PI*2
const plate=(w,c,a,b,d,e)=>w.batch.quad(c,w.point(...a),w.point(...b),w.point(...d),w.point(...e))

function orthodoxCross(w,u,y,v,r){
  w.cylinder(gold,u,y,v,.078*r,2.978*r,.059*r,6)
  w.cylinder(brass,u,y-.081*r,v,.261*r,.488*r,.092*r,6)
  for(const [offset,width] of [[2.367,.754],[1.815,1.763]]){
    w.box(brass,u,y+r*offset,v,width*r,.098*r,.093*r)
    if(w.detail)for(const k of [-1,1])w.ring(gold,u+k*(width*.5-.026)*r,y+r*offset,v,.123*r,.061*r,7)
  }
  w.bar(gold,[u-r*.382,y+1.184*r,v],[u+r*.39,y+.793*r,v],.049*r)
  if(w.detail)w.ring(brass,u,y+1.814*r,v,.324*r,.271*r,9)
}
function cap(w,u,v,R,y,shade,fitted,stars=false,cross=false){
  const n=w.detail?16:9
  lathe(w,shade,u,y,v,[[0,R],[.372*R,.934*R],[.708*R,.718*R],[.93*R,.409*R],[1.036*R,0]],n)
  w.cylinder(fitted,u,y-.134,v,R,.182,R*1.014,n)
  if(cross)orthodoxCross(w,u,y+R*.978,v,cross)
  if(!w.detail)return
  const p=(a,h)=>{
    const t=Math.max(0,Math.min(1,h))
    const r=(.022+Math.sqrt(1-t*t))*R
    return [u+r*Math.cos(a),y+h*R,v+r*Math.sin(a)]
  }
  for(const h of [.164,.452,.719]){
    for(let i=0;i<n;i++){
      const a=i*tau/n
      plate(w,fitted,p(a,h),p(a+tau/n,h),p(a+tau/n,h+.005),p(a,h+.005))
      if(stars&&(i%2===0||h===.452)){
        const phi=a+(h>.3?.209:0)
        plate(w,gold,p(phi,h-.061),p(phi+.058,h),p(phi,h+.067),p(phi-.058,h))
      }
    }
  }
}

function trim(w,x,level,d,r,rise,cone=.17){
  w.ring(white,x,level,d+.056,r,r-cone,11,0,Math.PI,rise/r)
  w.ring(ochre,x,level,d+.071,r-cone,r-cone-.053,11,0,Math.PI,rise/r)
  if(!w.detail)return
  for(let j=1;j<12;j++){
    const a=j*Math.PI/12
    w.ring(0xc8ae8a,x,level,d+.078,r-.016,r-cone+.024,1,a-.016,a+.016,rise/r)
  }
}
function windowArch(w,u,y,d,width,h){
  const r=width*.497
  w.arch(dusk,u,y,d,width+.065,h+.097,r)
  w.arch(0x48525c,u,y+.086,d+.024,width*.79,h-.094,r*.79)
  trim(w,u,y+h-r,d,r+.231,r+.229,.15)
  for(const k of [-1,1])w.rect(white,u+k*(r+.138),y+(h-r)*.5,d+.054,.17,h-r+.069)
  w.rect(0x684128,u,y+h*.73,d+.077,width,.069)
  if(!w.detail)return
  w.rect(brick,u,y+h*.094,d+.06,width,.07)
  w.rect(0xa37041,u,y+h*.521,d+.051,.054,h*.981)
  w.box(white,u,y-.094,d+.046,width+.511,.156,.211)
}
function mosaic(w,x,y,d,s){
  w.arch(ochre,x,y,d,s,s*1.317,s*.48)
  w.arch(0x426078,x,y+.05*s,d+.021,s*.872,s*1.197,s*.451)
  w.ring(gold,x,y+s*.886,d+.051,s*.213,s*.09,9)
  w.rect(0x8e3730,x,y+s*.481,d+.071,s*.37,.562*s)
  if(!w.detail)return
  w.ring(0xdeb88b,x,y+s*.83,d+.086,s*.109,0,8,0,tau,1.203)
  for(const k of [-1,1])plate(w,gold,[x+.07*k*s,y+s*.553,d+.079],[x+.333*k*s,y+s*.761,d+.081],
    [x+.317*k*s,y+s*.622,d+.083],[x+.041*k*s,y+s*.468,d+.089])
}
function roofArch(w,offset,beam,rise,span,y,c=blue){
  const n=w.detail?12:7,r=beam*.5
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    const p=(t,d)=>[offset+r*Math.cos(t),y+rise*Math.sin(t),d]
    plate(w,c,p(a,.164),p(b,.164),p(b,-span),p(a,-span))
    if(w.detail){
      const x=offset+r*Math.cos(a),h=y+rise*Math.sin(a)+.022
      plate(w,0x366493,[x-.02,h,.166],[x+.022,h,.166],[x+.022,h,-span],[x-.02,h,-span])
    }
  }
  w.ring(brick,offset,y,.061,r,0,n,0,Math.PI,rise/r)
  w.ring(white,offset,y,.073,r,r-.201,n,0,Math.PI,rise/r)
  w.ring(c,offset,y,.123,r+.082,r-.031,n,0,Math.PI,rise/r)
}
function mainDrum(w){
  const [u,v,r,y]=churchDrums[0]
  w.cylinder(ochre,u,11.67,v,5.356,1.347,4.659,8)
  const n=8
  const a=Math.PI/n,step=2*r*Math.tan(a)
  for(let i=0;i<n;i++){
    const angle=i*tau/n
    const faceWall=flank(w,u-Math.sin(angle)*r,v+Math.cos(angle)*r,angle)
    face(faceWall,brick,0,15.557,.005,step+.03,5.262,0)
    windowArch(faceWall,0,13.994,.039,1.06,2.544)
    trim(faceWall,0,16.323,.126,1.427,1.385,.186)
    faceWall.rect(white,0,13.276,.051,step,.147)
    faceWall.ring(0x9b6236,0,16.333,.188,step/2,step/2-.121,8,0,Math.PI,.904)
    if(w.detail)for(const k of [-1,1]){
      faceWall.box(ochre,k*1.769,15.656,.076,.183,4.914,.155)
      faceWall.rect(white,k*1.019,15.171,.227,.112,2.143)
    }
  }
  cap(w,u,v,r*1.069,y,blue,slate,true,1.092)
}
function belfry(w){
  const [u,v,r,y]=churchDrums[1]
  w.box(ochre,u,12.181,v,4.918,1.335,4.998)
  w.box(white,u,12.814,v,4.976,.179,5.046)
  w.cylinder(iron,u,14.903,v,.081,.651,.071,7)
  lathe(w,0x8b683b,u,13.178,v,[[0,.691],[.064,.717],[.261,.511],[.843,.333],[1.034,.292],[1.129,.09]],9)
  w.box(leadColor,u,15.279,v,4.766,.316,4.718)
  for(let i=0;i<4;i++){
    const j=i*Math.PI*.5
    const a=flank(w,u-2.292*Math.sin(j),v+2.292*Math.cos(j),j)
    for(const k of [-1,1]){
      a.box(brick,1.752*k,14.06,-.213,1.018,2.443,.768)
      a.rect(white,1.199*k,13.684,.22,.141,1.66)
    }
    a.ring(brick,0,14.281,.173,1.488,1.014,8,0,Math.PI,.933)
    a.ring(white,0,14.282,.208,1.283,1.112,8,0,Math.PI,.924)
    a.rect(white,0,12.887,.211,4.681,.117)
  }
  cap(w,u,v,r*1.093,y+.172,blue,slate,false,.883)
}
const leadColor=0x684731
function entrance(w,d){
  const x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
  const s=d.stairs
  steps(w,x,s,true,0xb7b4af)
  const y=s.height
  w.arch(dusk,x,y,.109,4.912,4.674,2.402)
  w.arch(0x362622,x,y+.044,.131,4.531,4.297,2.164)
  trim(w,x,y+2.341,.208,2.653,2.743,.39)
  for(const k of [-1,1]){
    w.box(brick,x+k*2.821,y+1.036,.138,.513,2.042,.415)
    w.box(white,x+k*2.69,y+2.103,.183,1.075,.291,.628)
  }
  timber(w,x,y,.19,2.376,3.019)
  w.ring(0x885738,x,y+3.028,.187,1.261,.088,12,0,Math.PI,.727)
  w.arch(brick,x,8.05,.157,3.329,2.463,1.47)
  trim(w,x,9.186,.214,1.593,1.526,.191)
  mosaic(w,x,8.396,.321,1.208)
  for(const k of [-1,1]){
    w.ring(shadow,x+k*3.018,7.143,.107,.316,.003,8)
    w.ring(white,x+k*3.018,7.143,.131,.251,.117,8)
  }
  if(w.detail){
    caption(w,x-2.047,3.485,.292,.803,.615,'Храм Успения','#875332')
    caption(w,x+3.716,3.634,.148,.903,.38,'Успенская • 40','#1a5682')
  }
}
function chapelGate(w,u,v){
  for(const k of [-1,1]){
    const x=u+1.396*k
    w.box(shadow,x,.369,v,.669,.772,.718)
    w.box(ochre,x,1.647,v,.553,2.225,.589)
    w.box(ivory,x,2.791,v,.632,.149,.637)
    w.rect(white,x-k*.113,1.717,v+.318,.089,1.946)
  }
  // The barrel and both spandrels are a continuous shell, including
  // the exposed underside seen from the garden.
  const ceiling=t=>[u+1.127*Math.cos(t),2.817+1.125*Math.sin(t)]
  const crest=x=>4.567-Math.max(0,Math.abs(x-u)-.679)*.994
  const side=[v-.291,v+.303]
  for(let j=0;j<12;j++){
    const [x,y]=ceiling(Math.PI*j/12),[X,Y]=ceiling(Math.PI*(j+1)/12)
    plate(w,dusk,[x,y,side[0]],[x,y,side[1]],[X,Y,side[1]],[X,Y,side[0]])
    for(const d of side)plate(w,ochre,[x,y,d],[X,Y,d],[X,crest(X),d],[x,crest(x),d])
  }
  for(const k of [-1,1]){
    const x=u+1.127*k,X=u+k*1.639
    for(const d of side)plate(w,ochre,[x,2.801,d],[X,2.801,d],[X,crest(X),d],[x,crest(x),d])
    plate(w,brick,[X,2.801,side[0]],[X,2.801,side[1]],[X,crest(X),side[1]],[X,crest(X),side[0]])
    w.box(blue,u+k*1.595,3.588,v,.286,.097,.823)
    w.bar(sea,[u+k*.679,4.569,v],[u+k*1.705,3.571,v],.064,4)
    plate(w,sea,[u+k*.679,4.619,v+.41],[u+k*1.727,3.565,v+.409],
      [u+k*1.727,3.565,v-.417],[u+k*.679,4.619,v-.417])
  }
  w.box(sea,u,4.552,v,1.475,.147,.839)
  for(const k of [-1,1])trim(w,u,2.795,v-.054+.331*k,1.281,1.306,.137)

}
function rail(w,start,end){
  const n=Math.max(1,Math.round((end-start)/4.59))
  const pitch=(end-start)/n
  for(let i=0;i<n;i++){
    const u=start+(i+.5)*pitch,d=8.412-u*.012
    w.box(0x9f542d,u,.201,d,pitch+.071,.464,.291)
    for(const y of [.643,1.808,2.097])w.rect(iron,u,y,d,pitch+.049,.057)
    if(i){
      const x=u-pitch*.5
      w.box(brick,x,1.203,d,.399,2.482,.403)
      w.box(ochre,x,2.469,d,.493,.194,.497)
      w.box(blue,x,2.61,d,.537,.098,.534)
    }
    const bars=Math.ceil(pitch/(w.detail?.171:.38))
    for(let j=0;j<bars;j++){
      const x=u+pitch*((j+.5)/bars-.5)
      w.rect(iron,x,1.305,d,.04,1.85)
      if(w.detail&&j%3===0)w.ring(0x4b4235,x,1.497,d+.023,.171,.124,7)
    }
  }
}
function court(w){
  for(const [u,v] of churchGates){
    chapelGate(w,u,v)
    pavement(w,u,v-.77,u,13.851,3.133,0xac7a69,.004)
  }
  for(const [a,b] of churchFence)rail(w,a,b)
  pavement(w,-10.777,3.082,19.877,3.082,9.857,0xc0ad9d,.001)
  pavement(w,-7.594,-13.451,-7.594,1.463,6.273,0xd3c4b8,.002)
  pavement(w,16.994,-13.298,16.994,1.182,6.251,0xd3c4b8,.003)
  pavement(w,4.634,.401,4.634,6.641,6.429,0x9b948f,.004)
  pavement(w,-10.388,-24.86,19.261,-24.86,11.41,0xc9b6ab,.003)
}
export function assumptionChurch(g,b,detail){
  const west=side(g,b,detail,b.p,10),door=b.doors.find(d=>d.id===67)
  const h=8.952
  for(let i=0;i<12;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    face(w,brick,L/2,h/2-.034,-.012,L+.039,h+.078,0,.891)
    face(w,0x9c9488,L/2,1.02,.022,L+.026,2.208,7)
    for(const y of [2.209,3.891,4.346,h-.158])band(w,y,y===2.209?.226:.155,ivory,.144)
    if(detail){
      for(const x of [.203,L-.208]){
        face(w,ochre,x,5.491,.082,.347,6.446,0)
        w.rect(white,x,6.484,.109,.081,3.874)
      }
    }
    if(i===10||i===4||i===1||i===7){
      roofArch(w,L/2,L+.127,3.152,i===10?15.763:9.557,h)
      if(i!==10){
        windowArch(w,L/2,3.143,.128,1.744,3.245)
        mosaic(w,L/2,7.363,.171,1.266)
        for(const k of [-1,1])w.ring(shadow,L*.5+2.63*k,7.124,.131,.188,.041,8)
      }
      continue
    }
    const count=Math.floor(L/4.109)||1
    for(let j=0;j<count;j++){
      const x=L*(j+.5)/count
      windowArch(w,x,4.356,.126,1.163,2.753)
      if(j===0&&L>5.9)windowArch(w,x,.48,.121,1.074,.909)
    }
  }
  g.use('plain').horizontal(ochre,b,h)
  entrance(west,door)
  west.box(brick,4.819,10.951,-16.097,9.791,3.997,8.177)
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5,d=i%2?4.897:4.103
    const arc=flank(west,4.82-d*Math.sin(a),-16.097+d*Math.cos(a),a)
    trim(arc,0,9.788,.087,i%2?4.181:4.897,3.459,.351)
  }
  mainDrum(west)
  belfry(west)
  court(west)
}

// The little St Nicholas chapel stands by the circular pavement opposite
// the church. Three non-concentric OSM nine-sided outlines define its tiers.
export function saintNicholas(g,b,detail){
  const levels=[[2,0,5.329],[0,5.329,8.91],[1,8.91,10.895]]
  for(const [id,y,h] of levels){
    const p=b.parts[id]
    for(let i=0;i<9;i++){
      const w=side(g,b,detail,p.p,i),L=w.len
      face(w,red,L/2,(y+h)/2-.056,0,L+.047,h-y+.146,0,.922)
      band(w,h-.136,.221,ivory,.256)
      if(y===0){
        face(w,0xa4846d,L/2,.288,.016,L+.029,.704,7)
        if(i===1){
          const d=b.doors[0],x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
          w.arch(shadow,x,.029,.045,2.227,3.628,1.163)
          trim(w,x,2.56,.075,1.218,1.209,.151)
          timber(w,x,0,.119,1.542,2.624)
          w.ring(ochre,x,2.597,.136,.853,.026,8,0,Math.PI,.909)
        }else if(i===4||i===6||i===8){
          trim(w,L/2,3.416,.059,.893,.885,.136)
          mosaic(w,L*.5,1.602,.084,1.642)
        }else windowArch(w,L/2,1.244,.035,1.009,2.829)
      }else if(y<8.9){
        windowArch(w,L*.5,5.919,.029,.908,2.099)
      }else{
        w.arch(ivory,L*.5,9.862,.025,L*.805,1.584,.983)
        w.arch(red,L*.5,9.873,.042,L*.704,1.343,.878)
        w.ring(ivory,L*.5,10.573,.054,.224,.048,8)
      }
      if(detail&&y<8.9){
        w.box(ochre,.125,(y+h)/2,.083,.237,h-y,.201)
        w.rect(cream,L-.168,(y+h)/2,.014,.078,h-y)
        for(let j=0;j<6;j++)w.rect(ivory,L*(j+.5)/6,h-.328,.167,.178,.174)
      }
    }
    g.use('plain').horizontal(green,p,h)
  }
  const f=new Wall(g.use('venue'),b.x,b.z,.083)
  lathe(f,green,0,10.839,0,[[0,3.472],[.662,2.49],[2.656,.619],[2.779,.528]],9)
  f.cylinder(red,0,13.408,0,.623,.649,.617,9)
  crown(f.batch,b.x,14.014,b.z,.841,brass)
}
export function parishHouse(g,b,detail){
  // The mapped religious wing includes its blind west wall and the small
  // blue-capped turret on the street corner.
  for(let i=0;i<6;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    const main=i===5||i===1,beam=main?6.417:3.962
    face(w,main?red:brick,L*.5,beam*.5-.061,.004,L+.063,beam+.158,0,.919)
    face(w,0x82736a,L*.5,.249,.026,L+.046,.667,7)
    band(w,beam-.09,.187,ivory)
    if(!main){
      for(let u=.48;u<L;u+=.631)w.rect(ochre,u,beam*.847,.044,.297,beam*.263)
      for(let u=.515;u<L;u+=2.524){
        w.box(red,u,1.944,.042,.378,3.914,.143)
        w.box(ivory,u,3.749,.122,.53,.143,.212)
        w.box(ochre,u,4.084,-.116,.764,.366,.671)
        w.box(blue,u,4.321,-.116,.826,.113,.725)
      }
      continue
    }
    const x=i===5?16.744:12.117
    for(const k of [-1,1]){
      for(let j=0;j<4;j++)windowArch(w,x+k*(5.238+j*1.853),1.741,.137,.814,2.986)
      for(let j=0;j<2;j++)w.rect(ivory,x+k*(4.072+j*4.18),3.445,.154,.172,5.216)
    }
    face(w,brick,x,6.001,.097,6.437,5.831,0)
    roofArch(w,x,6.829,2.288,3.559,8.697,green)
    for(const k of [-1,1])windowArch(w,x+.946*k,2.219,.168,1.189,4.845)
    trim(w,x,8.361,.137,1.547,1.874,.196)
    mosaic(w,x,8.259,.214,.996)
    for(const y of [1.207,1.482])band(w,y,.174,ivory)
    if(i===5){
      const center=flank(w,x,-3.102,Math.PI/2)
      roofArch(center,0,6.141,1.435,15.924,6.322,green)
      roofArch(flank(w,x,-3.095,-Math.PI/2),0,6.215,1.435,13.095,6.322,green)
      w.cylinder(brick,x,6.244,-3.096,3.098,2.068,3.14,12)
      cap(w,x,-3.096,4.121,8.237,green,0x194927)
      w.cylinder(brick,2.591,.439,-2.671,2.594,4.979,2.478,8)
      cap(w,2.591,-2.671,2.55,5.246,blue,slate)
      pavement(w,-.127,.799,L+.127,.799,1.867,0xd2c1b2,.002)
    }
  }
  g.use('plain').horizontal(blue,b,3.989)
}
