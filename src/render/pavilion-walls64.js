import {edge} from '../geo/blocks.js'
import {venueWall,caption,glint} from './venue-parts.js'

const white=0xf5f3ed,steel=0xc6c7c2,glass=0x46545b,green=0x126c4b,dark=0x17472f,tile=0xc5b6a3
const sign='#106442'
function frame(w,x,y,width,h,color=glass){
  w.rect(0x736e64,x,y,.029,width+.149,h+.159)
  w.rect(white,x,y,.032,width+.092,h+.119)
  w.rect(color,x,y,.034,width,h)
  if(!w.detail)return
  glint(w,x,y,.039,width-.035,h-.027,0x899097)
  for(const s of [-1,1])w.box(white,x+s*(width+.063)/2,y,.082,.054,h+.121,.111)
  w.box(white,x,y-h/2-.039,.108,width+.139,.057,.186)
}
function face(w,L,i){
  const plinth=i===2?2.16:.646
  w.rect(white,L/2,1.764,0,L,3.795)
  w.rect(0x605e58,L/2,.055,.003,L,.245)
  w.rect(tile,L/2,plinth/2+.065,.005,L,plinth-.13)
  w.box(i===2?green:0xe5e4dc,L/2,3.267,.071,L+.222,.855,.228)
  w.box(steel,L/2,3.68,.084,L+.283,.075,.265)
  if(!w.detail)return
  const n=Math.round(L/.634)
  for(let k=1;k<n;k++)w.rect(0x867969,L*k/n,plinth/2+.065,.008,.013,plinth-.13)
  if(i===2)for(let k=1;k<=3;k++)w.rect(0x867969,L/2,.13+(plinth-.13)*k/3,.008,L,.012)
  for(let y=plinth+.02;y<2.86;y+=.162)w.rect(0xc9c9c4,L/2,y,.008,L,.032)
  for(const x of [.03,L-.03])w.box(steel,x,1.46,.017,.065,2.87,.046)
}
function pin(w,x,y,d,r){
  const triangle=(c,k,z)=>{
    w.ring(c,x,y,z,r*k,0,20,0,Math.PI)
    const p=w.point(x,y-r*k*1.53,z)
    w.batch.quad(c,w.point(x-r*k,y,z),p,p,w.point(x+r*k,y,z))
  }
  triangle(0xf6f5eb,1,d)
  triangle(0xefbd32,.61,d+.003)
  w.ring(green,x,y+r*.092,d+.006,r*.26,0,12)
}
function threshold(w,x){
  // Half-oval green step under the wide three-bay storefront.
  const at=(a,h)=>w.point(x+1.655*Math.cos(a),h,.219+1.084*Math.sin(a))
  w.box(dark,x,.063,.11,3.31,.154,.22)
  for(let j=0;j<16;j++){
    const a=j*Math.PI/16,b=(j+1)*Math.PI/16,c=w.point(x,.14,.219)
    w.batch.quad(dark,at(b,-.06),at(a,-.06),at(a,.14),at(b,.14))
    w.batch.quad(0x486153,c,c,at(b,.14),at(a,.14))
  }
}
function front(w,L,x){
  threshold(w,x)
  frame(w,x,1.36,2.72,2.392)
  frame(w,x-2.296,1.627,.705,1.61,0xafac9d)
  frame(w,x+2.296,1.627,.705,1.61,0x739080)
  frame(w,L-2.142,2.451,.739,.306)
  w.rect(0xf8f8ef,x,2.256,.063,2.768,.062)
  for(const xi of [x-.618,x-.292,x+.618])w.box(white,xi,1.352,.076,.065,2.374,.064)
  w.box(steel,x,2.568,.098,2.849,.241,.179)
  w.box(white,x,2.708,.128,3.049,.183,.239)
  w.box(green,L/2,3.27,.383,L+.437,.82,.516)
  w.box(white,L/2,3.692,.381,L+.487,.059,.569)
  pin(w,3.432,3.34,.653,.274)
  caption(w,5.844,3.263,.663,4.049,.708,'ПИВПУНКТ',sign,'#fffdf1')
  if(!w.detail)return
  for(const s of [-1,1]){
    const xi=x+2.296*s
    w.box(white,xi,2.57,.097,.87,.193,.191)
    w.rect(white,xi,2.186,.066,.719,.049)
    w.box(0x444949,x+1.135*s,2.806,.535,.225,.083,.167)
    for(let i=0;i<8;i++)w.rect(steel,x+s*(.728+i*.08),.725,.044,.048,.464)
  }
  for(const k of [-1,0,1])w.rect(0xafb3b0,x,2.535+.051*k,.191,2.77,.018)
  w.box(white,x-.191,1.217,.129,.045,.515,.085)
  caption(w,x+.187,1.708,.079,.53,.224,'10–22','#2d3739','#faf4ea')
  caption(w,x+.995,1.757,.082,.48,.504,'АКЦИЯ','#47803d','#f6f7ee')
  caption(w,.709,2.356,.081,1.163,.278,'Карла Либкнехта 63Б','#183989','#ffffff')
  w.rect(white,x+2.296,1.463,.051,.684,1.301)
  for(let i=-1;i<=1;i++){
    const u=x+2.296,y=1.465+i*.382
    w.batch.quad(green,w.point(u-.338,y-.26,.056),w.point(u-.338,y-.115,.056),
      w.point(u+.338,y+.26,.056),w.point(u+.338,y+.115,.056))
  }
  pin(w,x+2.296,1.612,.061,.196)
  caption(w,x+2.296,1.179,.07,.639,.158,'ПИВПУНКТ','#fafaf2','#122f20')
  // An open-top bin attached to its own floor stand, beside the step.
  const q=x-1.955
  w.box(0x313633,q,.062,.358,.395,.034,.327)
  for(const s of [-1,1])w.box(0x2b3130,q+s*.177,.263,.358,.023,.479,.03)
  w.cylinder(green,q,.372,.358,.139,.429,.173,14)
  w.cylinder(0x262724,q,.589,.358,.152,.007,.152,14)
}
export function pavilionWalls64(g,b,detail){
  const roof=[]
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length
    face(w,L,i)
    roof.push(w.point(0,3.676,0))
    if(i===1){
      for(const delta of [1.046,2.36,3.674,4.988])frame(w,L-delta,2.394,.767,.407)
      w.box(green,L-2.15,3.266,.193,4.566,.814,.073)
      caption(w,L-2.15,3.25,.236,3.393,.534,'ПИВПУНКТ',sign,'#fcfff2')
    }
    if(i===2)front(w,L,b.doors[0].tap63.u)
    if(i===3){
      // A shuttered service entrance, separate from the public glass door.
      for(const u of [3.8,5.472])frame(w,u,1.572,.785,1.59,0x938f85)
      w.rect(tile,1.441,1.322,.011,2.712,1.638)
      frame(w,1.49,1.232,.975,2.115,steel)
      w.rect(0xd5d4ce,1.49,1.232,.057,.96,2.09)
      w.box(0x676863,1.816,1.189,.122,.152,.034,.133)
      w.box(white,1.512,2.852,.738,3.035,.13,1.536)
      w.box(green,1.512,3.253,1.428,3.035,.803,.184)
      w.box(0xaaa79a,1.487,.052,.615,2.12,.148,1.283)
      caption(w,1.506,3.268,1.531,2.861,.497,'ПИВПУНКТ',sign,'#ffffff')
      for(const u of [.535,2.51])w.bar(steel,[u,.103,.974],[u,2.857,.974],.038)
    }
  }
  g.use('venue').quad(0x898c86,...roof)
}
