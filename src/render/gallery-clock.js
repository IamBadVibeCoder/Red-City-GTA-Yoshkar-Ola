import * as T from 'three'
import {Wall,lathe,oval,tube} from './masonry.js'
import {DistrictBatch} from './district-batch.js'
import {art,artDial,donkeyPhase} from '../geo/venues.js'

const stone=0xe7d9c2,white=0xf5ebd8,flesh=0xad7d55,dark=0x342d2a,blue=0x253f6b,
  cobalt=0x192f56,metal=0xa4803c,gold=0xe1b554,wine=0x8c2228
const center=1.047,floor=11.048,track=2.394,left=center-track,right=center+track,r=.697,
  face=1.695,low=floor-.019,high=floor+2.013

function star(w,u,y,d,size){
  const at=(x,z)=>w.point(u+x*size,y+z*size,d)
  w.batch.quad(gold,at(-1,0),at(0,-.213),at(1,0),at(0,.213))
  w.batch.quad(gold,at(0,-1),at(.203,0),at(0,1),at(-.203,0))
}
function doorway(w,u,church){
  const h=high-r
  // Real apertures, with the masonry extending to the back of each alcove.
  const at=(i,d,H)=>w.point(u+r*Math.cos(i*Math.PI/12),H??h+r*Math.sin(i*Math.PI/12),d)
  for(let i=0;i<12;i++){
    w.batch.quad(blue,at(i,face),at(i+1,face),at(i+1,face,high+.022),at(i,face,high+.022))
    w.batch.quad(cobalt,at(i,face),at(i+1,face),at(i+1,-.42),at(i,-.42))
  }
  for(const k of [-1,1]){
    w.box(cobalt,u+k*(r+.069),low+.671,.629,.131,1.355,2.127)
    w.rect(church?0x823f35:0xc49144,u+k*(r+.278),low+.656,face+.033,.53,1.329)
    w.rect(metal,u+k*(r+.026),low+.656,face+.077,.059,1.335)
    w.rect(gold,u+k*(r+.476),low+.701,face+.066,.056,1.423)
    w.arch(cobalt,u+k*(r+.267),low+.139,face+.068,.155,.782)
  }
  w.ring(church?0x9c5e41:0xbd8d40,u,h,face+.026,1.109,r,19,0,Math.PI)
  w.ring(gold,u,h,face+.061,1.109,1.061,17,0,Math.PI)
  w.ring(metal,u,h,face+.072,r+.058,r,15,0,Math.PI)
  if(church){
    w.arch(metal,u,13.269,face+.075,1.006,1.139)
    w.arch(blue,u,13.371,face+.097,.873,.958)
    w.rect(gold,u,14.515,face+.103,.058,.515)
    w.rect(gold,u,14.588,face+.103,.326,.047)
    w.arch(white,u,13.319,face+.109,.313,.504)
    w.arch(cobalt,u,13.349,face+.122,.213,.398)
    for(const a of [-.21,0,.21])star(w,u+a,14.069-.416*Math.abs(a),face+.129,.058)
  }else{
    w.rect(metal,u,13.526,face+.041,1.352,.442)
    w.rect(gold,u,13.812,face+.051,.795,.649)
    for(let i=0;i<5;i++)w.rect(cobalt,u+(i-2)*.212,13.528,face+.069,.102,.193)
    for(let i=0;i<4;i++)w.rect(metal,u+(i-1.5)*.212,14.183,face+.067,.114,.138)
  }
}
function mosaic(w){
  const a=-2.482,b=4.585
  function strip(l,h,y,Y,tint){
    w.rect(tint,(l+h)*.5,(y+Y)*.5,face,h-l,Y-y)
  }
  strip(a,b,high,19.386,cobalt)
  strip(a,left-r,low,high,cobalt)
  strip(left+r,right-r,low,high,cobalt)
  strip(right+r,b,low,high,cobalt)
  strip(a,b,10.345,low,blue)
  w.rect(0x1e1a20,center,12.113,-.422,7.48,2.882)
  for(let j=0;j<20;j++)for(let i=0;i<14;i++){
    const u=a+.311+i*.49+.156*(j%2),y=13.22+j*.303
    const l=Math.hypot(u-center,y-artDial.y)
    if(l<2.22||y<14.356&&Math.abs(u-center)>1.85||y>17.31&&Math.abs(u-center)>2.04)continue
    if((i*37+j*49)%9===0)star(w,u,y,face+.024,.154)
    else w.rect((j*37+i*7)%3?blue:0x394566,u,y,face+.015,.411,.254)
  }
  for(let i=0;i<6;i++)star(w,center+(i-2.5)*.564,12.524+.231*(i%2),face+.052,.122)
  doorway(w,left,false)
  doorway(w,right,true)
  for(const u of [left,right]){
    w.arch(white,u,17.274,face+.038,1.298,1.679)
    w.arch(0x554539,u,17.331,face+.062,1.043,1.457)
    w.arch(0xc69655,u,17.376,face+.076,.886,1.317)
    w.rect(metal,u,17.983,face+.092,.056,1.273)
  }
  w.ring(stone,center,artDial.y,face+.053,2.193,1.748,56)
  w.ring(white,center,artDial.y,face+.084,2.164,2.087,56)
  w.ring(0x9e845c,center,artDial.y,face+.106,2.019,1.988,56)
  for(let j=0;j<54;j++){
    const a=2*Math.PI*j/54
    w.rect(gold,center+Math.cos(a)*2.049,artDial.y+Math.sin(a)*2.049,face+.115,.049,.051)
  }
}
function platform(w){
  const X=center,Y=floor-.025,D=1.463
  const p=(a,r,y)=>w.point(X+Math.cos(a)*r,y,D+Math.sin(a)*r)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/24,b=(i+1)*Math.PI/24
    w.batch.quad(dark,p(a,2.789,Y),p(b,2.789,Y),p(b,.62,Y-.477),p(a,.62,Y-.477))
    w.batch.quad(metal,p(a,2.79,Y-.077),p(b,2.79,Y-.077),p(b,2.79,Y+.011),p(a,2.79,Y+.011))
    w.batch.quad(i%2?0xb7924d:0xcaa565,p(a,2.793,Y),p(b,2.793,Y),p(b,0,Y),p(a,0,Y))
    for(const delta of [-.141,.141]){
      const r=track+delta,h=Y+.016
      w.batch.quad(dark,p(a,r-.031,h),p(b,r-.031,h),p(b,r+.031,h),p(a,r+.031,h))
    }
  }
}

function shutters(w){
  for(const u of [left,right]){
    w.rect(0x655043,u,1,0,r*2-.019,2.072)
    w.arch(stone,u,0,.043,1.252,1.913)
    w.rect(white,u,.449,.074,1.262,.868)
    w.arch(0x596875,u,.034,.087,.83,1.083)
    w.arch(white,u,.044,.094,.681,.917)
    w.rect(0x917d5d,u,.89,.103,.057,1.627)
    for(const k of [-1,1]){
      w.arch(blue,u+k*.333,1.142,.092,.146,.414)
      w.rect(metal,u+k*.452,.339,.122,.075,.476)
    }
  }
}
function animal(w){
  const bone=0xf0dda8,coat=0xe6ca8b,ear=0xcca66c,scarlet=0xb6282b
  const bar=(tone,a,b,r,t)=>tube(w.batch,tone,w.point(...a),w.point(...b),r,t,7)
  lathe(w,metal,0,0,0,[[0,.643,.254],[.05,.645,.255],[.086,.558,.239]],14)
  // Four bronze supports, with one foreleg bent at the carpus.
  for(const k of [-1,1])for(const side of [-1,1]){
    const x=k*.344,z=side*.128,step=side*k>.1?1:-1
    const a=[x,.756,z],b=[x+step*.059,.403,z],c=[x+.109*step,.136+(k>0&&side<0?.081:0),z]
    bar(coat,a,b,.099,.063);bar(bone,b,c,.061,.041)
    oval(w,0x645743,c[0]+.018,c[1]-.047,z,.072,.062,.059,6)
  }
  oval(w,bone,-.028,.821,0,.56,.236,.216,11)
  bar(bone,[.278,.771,0],[.536,1.119,0],.18,.107)
  oval(w,bone,.562,1.119,0,.192,.127,.121,9)
  bar(bone,[.605,1.112,0],[.784,.955,0],.126,.078)
  oval(w,0xc3aa82,.782,.953,0,.078,.082,.097,7)
  for(const k of [-1,1]){
    bar(coat,[.489,1.181,.05*k],[.433,1.41,.108*k],.052,.011)
    bar(ear,[.515,1.208,.063*k],[.444,1.369,.106*k],.021,.009)
    oval(w,dark,.624,1.139,.116*k,.024,.021,.015)
    oval(w,dark,.808,.976,.083*k,.014,.014,.015,5)
    bar(0xa2864d,[.513,1.171,.119*k],[.363,.935,.191*k],.019,.021)
    bar(0xa2864d,[.375,.945,.19*k],[.741,.967,.093*k],.013,.014)
  }
  bar(ear,[-.447,.921,0],[-.627,.742,0],.038,.017)
  bar(ear,[-.627,.742,0],[-.558,.452,.012],.024,.033)
  // Gold-edged cloth and a small stylised icon on both sides.
  lathe(w,scarlet,-.064,0,0,[[.673,.389,.286],[.763,.383,.276],[1.046,.323,.199],[1.129,.25,.135]],14)
  lathe(w,gold,-.064,0,0,[[.673,.393,.293],[.706,.386,.292]],14)
  w.box(wine,-.058,1.241,0,.462,.621,.326)
  for(const k of [-1,1]){
    w.box(gold,-.058,1.241,.178*k,.479,.607,.034)
    w.rect(0x6a2c2d,-.058,1.241,.198*k,.386,.511)
    w.ring(gold,-.115,1.327,.205*k,.111,0,12)
    w.arch(blue,-.088,1.029,.212*k,.231,.313)
    w.ring(flesh,-.098,1.332,.218*k,.059,0,8)
    w.ring(gold,.024,1.233,.224*k,.071,0,9)
    w.rect(scarlet,.019,1.142,.231*k,.113,.099)
    for(let i=0;i<5;i++)w.rect(metal,-.329+.142*i,.781,k*.262,.02,.128)
  }
}
function movable(group,name,draw){
  const batch=new DistrictBatch()
  draw(new Wall(batch,0,0,0))
  const m=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,
    specular:0x543d23,emissive:0x181109,shininess:18})
  const obj=batch.build(m,group,true)
  obj.userData.ownMaterial=true
  obj.name=name
  return obj
}
export function artClock(w,group,clocks){
  if(w.batch){mosaic(w);platform(w)}
  const dial=clocks([[w,center,artDial.y,1.914,1.868]],'blue')
  const doors=movable(group,'Галерея · створки',shutters)
  const animalMesh=movable(group,'Галерея · ослик',animal)
  doors.rotation.y=-art.angle
  let old=Infinity
  return minutes=>{
    dial?.(minutes)
    const phase=donkeyPhase(minutes)
    if(phase===old)return
    old=phase
    const lift=phase<0?0:Math.min(1,phase*9,(1-phase)*9)
    const t=Math.max(0,Math.min(1,(phase-.067)/.866))
    doors.position.set(...w.point(0,floor+lift*2.091,1.429))
    doors.visible=lift<1
    animalMesh.visible=phase>0&&t>0&&t<1
    if(animalMesh.visible){
      // A rotating platform carries the entire figure out of one niche
      // and back through the other. The turn is tangent to the circular rail.
      const a=(Math.PI+.968)*t-.484
      animalMesh.rotation.y=a-Math.PI*.5-art.angle
      animalMesh.position.set(...w.point(center-Math.cos(a)*track,floor,1.463+Math.sin(a)*track))
    }
  }
}
