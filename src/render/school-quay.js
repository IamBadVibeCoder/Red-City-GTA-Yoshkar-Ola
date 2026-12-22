import {Wall} from './masonry.js'
import {turf} from './quay-grass.js'

// The tower at the west corner is square. The long wing is three storeys,
// the return four. Keep their outlines separate so the corner has depth
// from the river as well as from the side of the theatre.
const clay=0xc55d3c,brick=0xad462d,stone=0xe6d6bc,trim=0xfff3dd
const shadow=0x663b2a,slate=0x41413c,plinth=0x9c765e,iron=0x2a2524,green=0x276049
const eastWidth=58.568
const schoolHeights=[11.64,14.611]
const west=[1228.7,-360.1,1208.3,-305]
const arcade=[73.04,28.58]

function wallSet(all,x,z,a,pane,near){
  const at=k=>new Wall(all[k],x,z,a)
  return {r:at('brick'),s:at('stonework'),m:at('metalwork'),v:at('glass'),w:at('amber'),l:at('lawn'),near,pane}
}
function cap(w,length,h,depth=7.38){
  const a=-.28,b=length+.28,y=h+2.357
  w.batch.quad(green,w.point(a,h,.659),w.point(b,h,.659),w.point(b,y,-depth),w.point(a,y,-depth))
  w.batch.quad(0x1b5b40,w.point(a,y,-depth),w.point(b,y,-depth),
    w.point(b,h,-2*depth),w.point(a,h,-2*depth))
  for(const x of [a,b])w.batch.quad(0x703124,w.point(x,h,.659),w.point(x,h,-2*depth),
    w.point(x,y,-depth),w.point(x,y,-depth))
  w.box(0x254338,length*.5,y,-depth,length+.648,.174,.256)
}
function painted(hall,x,y,width,h,kind,j,d=.421){
  const {s,m,v,w,pane,near}=hall
  if(near){
    s.rect(stone,x,y+h*.463,d,width+.153,h*.931)
    s.rect(trim,x,y-.059,d+.042,width+.248,.116)
  }
  pane(j%7===1?w:v,x,y,d+.046,width,h,kind,(j+4)%4,0xbec5c8)
  if(near&&kind!==2)m.rect(iron,x,y+h*.394,d+.073,.049,h*.746)
}
function banner(w,u,y,base,h,width,count,pale=true){
  if(pale)w.rect(stone,u,y+.105,base-.023,width+.294,.327)
  for(let i=0;i<count;i++){
    const dx=width*(1-i/count),z=h/count
    w.box(pale?clay:brick,u,y+(i+.5)*z,base,dx,z+.009,.284)
    for(const k of [-1,1])w.rect(trim,u+k*(dx-width*.52/count)*.5,y+(i+1)*z,base+.161,width*.554/count,.154)
  }
}
function tower(hall){
  const {r,s,m,near}=hall
  const p=r.point(2.532,0,-2.678)
  r.box(clay,2.532,13.332,-2.678,5.797,3.988,5.811)
  r.box(brick,2.532,15.843,-2.678,3.853,2.587,3.853)
  m.batch.cylinder(green,p[0],17.119,p[2],2.96,2.765,0,4,r.angle+Math.PI*.25)
  for(const [h,size,n] of [[15.187,5.938,7],[17.114,4.049,5]]){
    s.box(stone,2.532,h,-2.678,size+.276,.612,size+.276)
    for(let k=0;k<4;k++){
      const f=new Wall(s.batch,p[0],p[2],r.angle+k*Math.PI*.5,size*.5+.059)
      f.rect(trim,0,h-.367,.044,size+.211,.105)
      if(!near&&k>=2)continue
      for(let j=0;j<n;j++){
        const x=size*((j+.5)/n-.5)
        f.box(trim,x,h+.477,.034,.398,.502,.297)
        if(near)f.rect(shadow,x,h-.115,.138,.143,.299)
      }
      if(h<16)for(let j=-1.5;j<=1.5;j++){
        const x=j*.914
        f.rect(trim,x,13.197,.024,.611,1.654)
        f.rect(iron,x,13.181,.044,.424,1.561)
      }
    }
  }
  for(const f of [s,new Wall(s.batch,p[0],p[2],r.angle+Math.PI*.5,2.944)]){
    const u=f===s?2.54:0,d=f===s?.41:.194
    f.rect(trim,u,9.296,d,4.791,3.466)
    for(const k of [-1,1]){
      const x=u+1.061*k
      f.batch.quad(0x71675d,f.point(x-.67,8.323,d+.02),f.point(x+.67,8.323,d+.02),
        f.point(x+.64,9.485,d+.02),f.point(x-.611,9.485,d+.02))
      f.rect(stone,x,8.888,d+.037,.946,.801)
    }
    f.rect(0x766962,u,9.107,d+.025,.246,2.219)
    if(near)for(const dxy of [-.89,.89]){
      f.bar(0x665d54,[u,9.991,d+.071],[u+dxy*.543,10.597,d+.071],.041,4)
      f.bar(stone,[u+dxy*.541,10.579,d+.071],[u,10.846,d+.071],.036,4)
    }
  }
}
function arcades(hall,u,gallery){
  const {r,s,m,w,pane,near}=hall,count=gallery?5:3,pitch=gallery?2.82:2.86
  const span=count*pitch,h=gallery?11.8:14.5
  const edge=span*.5
  r.box(brick,u,h*.5,.252,span,h,.338)
  s.rect(trim,u,h*.643,.438,span*.756,h*.638)
  s.box(stone,u,3.982,.357,span+.174,.21,.516)
  for(let i=0;i<count;i++){
    const x=u+(i-(count-1)*.5)*pitch
    s.arch(trim,x,.763,.483,2.793,3.146,1.292,5)
    s.arch(0x46312a,x,.811,.511,2.569,2.926,1.224,5)
    for(const k of [-1,1]){
      const dx=x+k*.51
      pane(w,dx,.937,.539,.886,1.769,0,2,0xa9a098)
      if(near)m.box(0xd3be84,x+k*.114,1.881,.588,.043,.384,.054)
    }
    if(i===count-1)continue
    s.box(stone,x+pitch*.5,1.805,.512,.272,2.221,.58)
  }
  const mCount=gallery?5:4,windowPitch=gallery?1.566:1.474
  for(let j=0;j<mCount;j++){
    const x=u+(j-(mCount-1)*.5)*windowPitch
    painted(hall,x,4.372,1.265,2.516,gallery?1:0,j,.456)
    painted(hall,x,7.781,1.379,gallery?3.311:2.518,2,j,.456)
    if(!gallery)painted(hall,x,11.234,1.227,2.626,2,j,.456)
  }
  for(const k of [-1,1]){
    s.box(stone,u+k*edge,7.486,.45,.154,7.133,.188)
    if(gallery)for(const h of [4.526,7.874])painted(hall,u+5.849*k,h,.978,2.553,2,3,.449)
  }
  if(gallery){
    s.box(trim,u,12.453,.284,8.95,2.679,.533)
    r.rect(0xc26343,u,12.518,.57,8.745,.803)
    s.box(trim,u,13.926,.249,9.449,.331,.881)
    r.box(clay,u,13.362,-2.473,8.611,2.641,5.694)
    m.batch.cylinder(green,...m.point(u,14.684,-2.476),5.725,1.825,0,4,m.angle+Math.PI*.25)
    if(near)for(let j=-5;j<=5;j++){
      s.rect(stone,u+j*.714,12.522,.59,.425,.069)
      s.rect(stone,u+j*.714,12.522,.59,.069,.555)
    }
  }else banner(s,u,h-.271,.487,2.394,7.451,5)
  const half=gallery?7.017:4.553
  s.box(plinth,u,.431,1.319,half*2,.877,1.938)
  const t=(3.713-1.934)/6
  for(let j=0;j<6;j++){
    const h=(6-j)*.1445,z=.337+1.934+t*(j+.5)
    s.box(j%2?0xa2978b:0xc2b1a2,u,h*.5,z,half*2,h,t+.008)
  }
  for(const k of [-1,1]){
    s.box(0x815e52,u+k*half,.456,2.234,.184,.917,3.726)
    if(!near)continue
    for(const d of [1.761,2.451,3.394,3.961]){
      const t=d<=2.271?0:(d-2.271)/1.779
      m.cylinder(iron,u+k*half,.867*(1-t),d,.035,.92,.035,5)
    }
    m.bar(iron,[u+k*half,1.778,1.502],[u+k*half,1.778,2.271],.034,5)
    m.bar(iron,[u+k*half,1.778,2.271],[u+k*half,.929,4.05],.034,5)
  }
}
function band(hall,unit,i,h,three){
  const {s,r,m,near}=hall
  const {u,width}=unit
  const count=width<6.038?2:width<9.5?3:4
  const pitch=(width-1.208)/count
  const pale=i%3!==0||i===0
  const left=u-width*.5
  s.rect(pale?trim:stone,u,h*.633,.229,width-.821,h*.664)
  if(three){
    if(i%3!==0)s.rect(trim,u,2.241,.218,width-.861,3.566)
    else s.rect(brick,u,2.234,.229,width-.821,3.513)
  }else{
    for(let j=-1;j<2;j++)r.rect(brick,u,6.392+j*3.149,.233,.42,3.243)
  }
  r.box(i%3===0?brick:clay,left,h*.5,.273,.838,h,.271)
  for(const y of [4.068,7.429,h-.492])s.rect(trim,u,y,.277,width+.076,.122)
  s.rect(plinth,u,.444,.273,width,.958)
  if(near&&three)for(let j=0;j<12;j++)s.rect(stone,left,1.738+j*.765,.422,.722,.067)
  for(let j=0;j<count;j++){
    const x=left+.604+pitch*(j+.5),n=i*3+j
    const width=Math.min(1.562,pitch*.637)
    painted(hall,x,1.273,width,2.544,three&&i%3===0?1:0,n)
    painted(hall,x,4.58,width,2.491,three&&i%2===0?2:0,n+3)
    if(!three||i)painted(hall,x,7.907,width,2.733,three?(i%3===2?2:1):0,n+2)
    if(!three)painted(hall,x,11.21,width,2.433,2,n+1)
    if(three&&near&&i%3===2){
      s.ring(0x8c8275,x,7.495,.443,.261,.169,8)
      s.rect(0x8c8275,x,7.495,.449,.062,.36)
    }
  }
  if(near&&three&&i!==0&&i%2===0){
    // Raised covers on the basement light wells.
    r.box(0x945f49,u,.429,.793,1.598,.85,.77)
    m.box(0x59423d,u,.906,.781,1.759,.119,.884)
    s.rect(0x786052,u,.511,1.182,1.271,.579)
  }
  if((three&&(i===3||i===13))||!three&&(i===2||i===8)){
    banner(s,u,h-.045,.363,three?2.99:1.667,width+.181,6)
    if(three){
      s.arch(trim,u,h+.186,.549,1.103,1.53,.511)
      s.arch(0x33262b,u,h+.226,.577,.914,1.217,.429)
    }
  }else if(i>0&&i%2===0){
    r.box(brick,u,h+.663,-1.722,2.043,1.426,2.794)
    m.batch.cylinder(green,...m.point(u,h+1.376,-1.722),1.904,1.055,0,4,m.angle+Math.PI*.25)
    s.rect(stone,u,h+.592,-.287,.863,1.034)
  }
}
function westEnd(e,all,near,pane){
  const [x,z,c,d]=west,len=Math.hypot(x-c,z-d)
  const f=wallSet(all,x,z,Math.atan2(d-z,c-x),pane,near)
  shell(f,len,11.648)
  for(let i=0;i<8;i++)band(f,{u:(i+.5)*len/8,width:len/8},i,11.65,true)
}
function shell(hall,len,h){
  const {r,s,m}=hall
  r.box(clay,len*.5,h*.5,-.043,len,h,.468)
  r.box(clay,len*.5,(h+9.49)*.5,-7.227,len,h-9.49,14.417)
  s.box(trim,len*.5,h-.226,.197,len+.301,.297,.462)
  s.box(stone,len*.5,h-.086,.196,len+.296,.136,.728)
  cap(m,len,h)
}

export function schoolRow(e,all,beds,near,pane){
  const f=wallSet(all,e.x,e.z,e.angle,pane,near)
  const three=e.index===1,h=schoolHeights[e.index-1]
  shell(f,e.length,h)
  const {s,l}=f
  for(const [i,unit] of e.units.entries()){
    if(!unit.theme)band(f,unit,i,h,three)
    else continue
    const depth=beds[i]+.391
    if(i===0&&three)continue
    turf(l,unit.u,unit.width,depth)
    s.box(0x998674,unit.u,.101,depth,unit.width,.171,.218)
  }
  arcades(f,arcade[e.index-1],three)
  if(three){
    westEnd(e,all,near,pane)
    tower(f)
  }
}
export function schoolDistance(b,e){
  const w=new Wall(b,e.x,e.z,e.angle)
  const h=schoolHeights[e.index-1]
  for(const unit of e.units){
    const {u,width}=unit
    w.box(brick,u,h*.5,-.54,width,h,1.478)
    w.rect(stone,u,h*.608,.244,width-1.232,h*.664)
    for(let j=0;j<3;j++)for(const k of [-1,1])
      w.rect(iron,u+k,1.973+3.478*j,.279,1.319,2.193)
  }
  cap(w,e.index===1?e.length:eastWidth,h)
  if(e.index===1){
    const [x,z,c,d]=west,len=Math.hypot(x-c,z-d)
    const v=new Wall(b,x,z,Math.atan2(d-z,c-x))
    v.box(clay,len*.5,h*.5,-.67,len,h,1.608)
    cap(v,len,h)
    w.box(brick,2.532,13.332,-2.678,5.797,3.988,5.811)
    w.box(trim,2.532,15.176,-2.678,6.151,.617,6.151)
    w.box(clay,2.532,15.843,-2.678,3.853,2.587,3.853)
    b.cylinder(green,...w.point(2.532,17.119,-2.678),2.96,2.765,0,4,w.angle+Math.PI*.25)
  }
}
