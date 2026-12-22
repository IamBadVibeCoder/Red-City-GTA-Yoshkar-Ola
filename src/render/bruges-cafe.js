import {entryFrame} from './arrival-parts.js'
import {sash} from './river-front.js'
import {doors,steps,caption,flank,pavement} from './venue-parts.js'
import {cafeTables,terraceRuns} from '../geo/bruges-passages.js'

const iron=0x2d2726,cream=0xffecd4,fawn=0xd6c2aa,stone=0xc6b7a5,white=0xf6f0d7
function ironwork(v,a,b,z,base,finish,h){
  const n=Math.max(2,Math.ceil((b-a)/.304))
  for(const height of [.079,h-.111,h])
    v.bar(iron,[a,base+height,z],[b,finish+height,z],height===h?.032:.019,4)
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n,y=base+(finish-base)*i/n
    v.box(iron,u,y+h*.5,z,.048,h,.048)
    if(i===n||!v.detail)continue
    const x=u+(b-a)*.5/n,d=y+(finish-base)*.5/n
    v.ring(iron,x,d+.364,z,.126,.097,7,0,Math.PI*2,1.58)
    v.rect(iron,x,d+.607,z,.026,.173)
  }
}
function patio(v){
  const green=0x78914b,light=0xebe0cb,brown=0x7d5637
  const fence=(v,a,b,z)=>{
    const n=Math.max(1,Math.floor((b-a)/1.681))
    for(let i=0;i<n;i++){
      const W=(b-a)/n,u=a+W*(i+.5)
      v.rect(i%2?green:0x9ca960,u,.584,z,W,.788)
      for(const h of [.181,.978])v.box(light,u,h,z,W,.071,.044)
      if(!v.detail)continue
      for(const x of [u-W/2,u+W/2]){
        v.box(light,x,.58,z,.068,.973,.072)
        v.box(light,x,1.058,z,.129,.072,.126)
        v.box(cream,x,.571,z+.046,.131,.817,.031)
      }
    }
  }
  for(const [a,b] of terraceRuns){
    v.box(brown,(a+b)*.5,.047,3.051,b-a,.136,3.563)
    fence(v,a,b,4.818)
    fence(flank(v,a,4.818,-Math.PI/2),0,3.465,0)
    fence(flank(v,b,4.818,-Math.PI/2),0,3.465,0)
  }
  for(const x of cafeTables){
    // Leave the central opening clear, with paired seats on either side.
    const z=3.013
    v.cylinder(brown,x,.084,z,.049,2.964,.044,6)
    v.cylinder(light,x,.831,z,.71,.079,.724,9)
    for(const k of [-1,1]){
      const u=x+k*1.058
      v.box(white,u,.577,z,.47,.113,.511)
      v.box(white,u+k*.211,.796,z,.066,.421,.477)
      if(v.detail)for(const d of [-.192,.192])for(const a of [-.144,.171])
        v.box(white,u+a,.335,z+d,.042,.442,.045)
    }
    const n=8
    for(let i=0;i<n;i++){
      const p=(j,r,y)=>v.point(x+Math.cos(Math.PI*2*j/n)*r,y,z+Math.sin(Math.PI*2*j/n)*r)
      const fabric=i%2?0xc68a62:0xd9a579
      v.batch.quad(fabric,p(i,1.786,2.552),p(i+1,1.786,2.552),p(i+1,.18,3.01),p(i,.18,3.01))
      v.batch.quad(0x98664d,p(i,1.786,2.552),p(i,1.786,2.438),p(i+1,1.786,2.438),p(i+1,1.786,2.552))
      if(v.detail)v.batch.quad(brown,p(i-.019,1.786,2.539),p(i+.019,1.786,2.539),p(i+.09,.121,2.947),p(i-.09,.121,2.947))
    }
    v.cylinder(0x935938,x,2.985,z,.229,.101,.072,8)
    if(v.detail){
      v.cylinder(0xa27450,x,0,4.558,.223,.326,.298,8)
      for(let j=0;j<4;j++)v.cylinder(j%2?0x597042:0x818746,x+Math.sin(j)*.119,.299,4.59+.157*Math.cos(j),.197,.34+j*.072,.047,6)
    }
  }
  pavement(v,-25.271,2.586,3.103,2.586,5.273,0xd3c1b2,.014)
}
export function restaurant(g,b,detail){
  const d=b.doors.find(d=>d.id===1963)
  if(!d?.stairs)return
  const v=entryFrame(g,d,detail),s=d.stairs,{height:y}=s
  const a=-4.445,r=3.581,x=(a+r)*.5,L=r-a,H=14.487
  const p=(u,t)=>v.point(u,t,.409)
  v.g.use('brick').quad(0xffe6dc,p(a,0),p(r,0),p(r,H),p(a,H),[0,0,L/1.94,0,L/1.94,H/1.805,0,H/1.805],.78)
  v.box(0x8e6e5c,x,.581,.228,L,1.162,.476)
  for(const q of [-3.519,-2.085])sash(v,q,1.681,.442,1.057,2.25,true,28)
  for(let j=0;j<3;j++)for(const u of [-2.793,0,2.277])
    sash(v,u,5.342+3.095*j,.444,1.386,2.05,false,37+j*3)
  for(const h of [4.57,14.334])v.box(cream,x,h,.457,L,.217,.177)
  v.box(0x7f453f,x,H+.223,-1.774,L,.462,4.611)
  v.batch.quad(0x743c34,v.point(a,H,.59),v.point(r,H,.59),v.point(r,H+1.794,-3.596),v.point(a,H+1.794,-3.596))
  for(const u of [a+.133,r-.19])v.box(cream,u,H*.5,.436,.243,H,.126)
  // High double door, green stone reveals and the projecting black sign.
  v.box(0x677873,0,y+1.538,.453,3.232,3.171,.202)
  v.box(cream,0,y+1.527,.527,2.311,3.144,.228)
  doors(v,0,y,.671,1.992,2.784,0x33231f,0x736356)
  v.box(fawn,0,4.582,.725,4.795,.256,1.779)
  v.box(cream,0,4.717,.786,4.894,.102,1.855)
  if(detail)ironwork(v,-2.377,2.377,1.611,4.769,4.769,.899)
  v.box(iron,0,5.253,1.672,4.241,.712,.073)
  v.ring(cream,-1.732,5.254,1.746,.428,0,17)
  v.ring(0xd87229,-1.715,5.245,1.758,.237,0,10)
  v.ring(cream,-1.632,5.319,1.771,.061,0,7)
  caption(v,-.258,5.267,1.763,2.061,.603,'ПРОСТАЯ','#272526','#fff5df')
  caption(v,1.431,5.267,1.763,1.299,.603,'ЕДА','#272526','#f8c853')
  steps(v,0,s,false,stone)
  for(const k of [-1,1]){
    const f=flank(v,k*s.half,0,Math.PI/2)
    ironwork(f,.406,s.start,0,y,y,.957)
    ironwork(f,s.start,s.depth,0,y,0,.957)
  }
  for(const u of [-.92,-.339]){
    const top=s.start+.279,foot=s.depth+.341
    v.bar(fawn,[u,y+.061,top],[u,.044,foot],.087,6)
    for(const k of [-.079,.079])v.bar(iron,[u+k,y+.086,top],[u+k,.062,foot],.025,5)
  }
  v.box(iron,2.475,.443,4.982,.06,.887,.061)
  v.ring(cream,2.475,.863,4.982,.416,0,14)
  v.ring(iron,2.475,.863,4.998,.393,0,14)
  if(detail)caption(v,2.475,.921,5.013,.632,.318,'Обед','#272323','#ffe6bc')
  patio(v)
}
