import {plane} from './retail-base.js'
import {caption,steps,doors,glint} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const both=[-1,1],rose=0x9c5e4d,sand=0xd8bd89,white=0xf5f2e7,taupe=0xb3a38e,
  marble=0xe7dfd1,dark=0x423e38,stone=0x887e77,iron=0x585856,steel=0x979fa1
function glass(w,x,y,d,width,h,count,color,split=.68,frame=white){
  const pitch=width/count
  w.rect(iron,x,y,d,width,h)
  if(!w.detail)return
  for(let i=0;i<count;i++){
    const u=x+pitch*(i+.5-count*.5)
    glint(w,u,y,d+.016,pitch-.069,h-.061,color)
    w.rect(frame,u-pitch*.5,y,d+.037,.063,h+.035)
    if(split)w.rect(frame,u,y+h*(split-.5),d+.035,pitch,.052)
  }
  w.rect(frame,x+width*.5,y,d+.039,.063,h+.035)
  for(const s of both)w.rect(frame,x,y+s*h*.5,d+.037,width,.063)
}
function cladding(w,stoneBase,tile,large=false){
  const l=w.width,h=w.b.h,n=Math.round(l/(large?.777:.543))
  w.rect(tile,0,h*.5,.002,l+.017,h)
  w.rect(stoneBase,0,.196,.035,l,.395)
  w.box(iron,0,h-.039,.024,l+.031,.079,.173)
  if(w.detail){
    const ny=Math.round(h/(large?.913:.275))
    for(let i=1;i<ny;i++)w.rect(stoneBase,0,i*h/ny,.008,l,.014)
    for(let i=1;i<n;i++)w.rect(stoneBase,l*(i/n-.5),h*.5,.009,.012,h-.071)
  }
}
function bookWing(w){
  const l=w.width,x0=-l*.5
  cladding(w,0x927c6a,w.id===3?rose:0xc2b3a5,true)
  if(w.id!==4){
    const n=Math.floor(l/3.021),gap=l/n
    for(let j=0;j<n;j++){
      const x=x0+(j+.5)*gap
      if(w.id===2&&Math.abs(x-x0-6.21)<1.9)continue
      if(w.id===3||j%2)glass(w,x,2.1,.048,2.212,2.208,2,0x8c979d)
    }
    if(w.id===2)doors(w,x0+6.21,.042,.076,1.359,2.443,white,0x59655d)
    return
  }
  w.rect(rose,x0+2.375,2.351,.014,4.747,4.491)
  for(const [a,b] of [[4.75,7.17],[14.663,22.352],[33.057,l]])w.rect(0x794635,x0+(a+b)*.5,4.093,.014,b-a,.974)
  for(const [u,width] of [[3.46,1.756],[8.819,1.643],[10.296,.931],[14.805,1.804],[17.083,1.819],
    [21.783,1.667],[24.368,2.032],[27.428,2.92],[31.361,2.04],[33.629,1.941]]){
    glass(w,x0+u,1.662,.046,width,2.447,width<1.17?1:2,0x878b85,.774)
    w.box(white,x0+u,.426,.093,width+.062,.05,.195)
  }
  for(const u of [1.477,6.884,11.99,19.36,35.752]){
    const x=x0+u
    doors(w,x,.053,.074,1.612,2.301,white,0x89887f,2)
    glass(w,x,2.64,.077,1.626,.542,2,0x889093,0)
    w.box(stone,x,.04,.215,1.733,.119,.486)
  }
  for(const [u,width,label,bg,fg] of [
    [2.523,4.605,'МИР   КНИГИ','#fff3df','#2376a7'],[7.278,4.507,'АПТЕКА   АПРЕЛЬ','#1e3474','#fbfdff'],
    [11.821,3.951,'ЗВЕНИГОВСКИЙ','#ae241b','#fff5dc'],[15.263,2.738,'ТАНДЫР ХАУС','#282320','#f7c86d'],
    [19.977,6.451,'УЛЫБКИ    ВОЗДУШНЫЕ ШАРЫ','#c34f23','#ffedd1']]){
    const x=x0+u
    w.box(0x594635,x,3.639,.09,width+.091,.754,.203)
    caption(w,x,3.644,.213,width,.726,label,bg,fg)
  }
  // The November photographs show a vacant orthopaedic unit at this end.
  caption(w,x0+32.267,1.865,.126,3.341,.534,'АРЕНДА   ПРОДАЖА','#ededdf','#242323')
  for(let j=0;j<20;j++){
    const x=x0+(j+.5)*l/20
    w.bar(iron,[x,4.146,.039],[x,4.357,.566],.021)
    w.box(dark,x,4.346,.572,.224,.098,.142)
  }
}
const marks={
  plus:['АПТЕКА ПЛЮС','#123972','#fffef2'],socks:['НОСКИ','#c8bc9e','#f7dd33'],
  maksavit:['АПТЕКА     МАКСАВИТ','#b82225','#fffdf7'],florist:['Зелёный мир','#fffced','#17785d'],
  kitchen:['ПРОСТАЯ ЕДА','#462e29','#fff3dd'],canteen:['МИНДАЛЬНИЦА','#412422','#fffdf4'],
  allDay:['24 ЧАСА','#f4dd23','#253f76'],yola:['ЙОЛА','#9d2c2d','#ffefde'],seafood:['ХЛЕБ   И   БУЛОЧКА','#77432b','#f4dfb6']
}
function curvedHood(w,x,y,r,tone){
  const n=w.detail?11:5,pt=(j,d)=>[x+r*Math.cos(j*Math.PI/n),y+r*Math.sin(j*Math.PI/n),d]
  for(let j=0;j<n;j++){
    const a=pt(j,.123),b=pt(j+1,.123),c=pt(j+1,1.098),d=pt(j,1.098)
    w.batch.quad(tone,w.point(...a),w.point(...b),w.point(...c),w.point(...d))
    w.batch.quad(tone,w.point(...d),w.point(...c),w.point(...b),w.point(...a))
    if(w.detail){
      w.bar(iron,a,b,.023)
      w.bar(iron,c,d,.023)
      if(j%3===0)w.bar(iron,b,c,.022)
    }
  }
}
function arcade(w){
  const i=w.id,l=w.width,x0=-l*.5
  cladding(w,0xbea987,sand)
  w.rect(0xd3cbbd,0,.268,.019,l,.544)
  w.rect(marble,0,3.534,.011,l,.632)
  if(i<2){
    for(let j=0,n=Math.round(l/4.29);j<n;j++){
      const x=x0+l*(j+.5)/n
      if(j%3)glass(w,x,2.454,.039,1.829,1.232,2,0x929698)
      else{
        w.box(0xc8beb0,x,2.577,.184,.871,.634,.397)
        w.ring(iron,x-.094,2.613,.395,.224,0,11)
      }
    }
    return
  }
  const spans=i===2?[[4.49,1.496],[8.793,1.387],[12.72,1.489],[14.36,1.4],[18.474,1.319],[20.229,1.703],
    [26.262,1.868],[28.254,1.682],[33.476,2.421]]:[[1.91,2.114],[4.592,1.706],[12.628,1.991],[15.353,2.221],[17.816,1.616]]
  for(const [u,width] of spans){
    const h=i===3?1.361:2.331,y=i===3?2.287:1.955,x=x0+u
    w.box(white,x,y,.094,width+.16,h+.191,.173)
    glass(w,x,y,.195,width,h,width>1.91?2:1,0x75837d,.72)
    w.box(white,x,y-h/2,.165,width+.231,.071,.241)
  }
  for(const d of w.b.doors.filter(d=>d.mashin63.i===i)){
    const {key,u}=d.mashin63,x=x0+u,h=d.stairs.height
    const [label,bg,fg]=marks[key]
    const main=key==='canteen',flat=key==='allDay',width=main?3.992:flat?1.661:2.623
    steps(w,x,d.stairs,main,0xaca394)
    w.box(marble,x,2.198,.099,width,4.464,.218)
    doors(w,x,h,.239,main?2.785:1.411,2.371,white,0x848682,2)
    glass(w,x,2.981,.239,main?2.785:1.405,.428,2,0x777e7f,0)
    if(main){
      w.box(0x3f2521,x,3.91,.158,width,1.396,.406)
      caption(w,x,4.118,.39,width-.094,.748,label,bg,fg)
      caption(w,x,3.494,.394,width-.171,.428,'НАРОДНАЯ СТОЛОВАЯ',bg,'#efca31')
    }else{
      const tone=key==='yola'||flat?0xa73b35:0x847b71
      curvedHood(w,x,2.765,.953,tone)
      const length=key==='maksavit'?4.592:width-.095
      caption(w,x,4.038,.232,length,.616,label,bg,fg)
      if(i===2&&['plus','maksavit'].includes(key)){
        for(const s of both)for(const [j,ch] of [...(s>0?'ЭМГУДО':'АПТЕКА')].entries())
          caption(w,x+s*.982,2.566-j*.362,.236,.396,.365,ch,bg,fg)
      }
    }
  }
  if(i===3)caption(w,x0+23.198,3.308,.049,2.843,.689,'РЫБА','#eee8d8','#204a83')
}
function clinicRamp(w,x,d){
  const ramp=d.clinicRamp,h=ramp.height
  const a=x+d.stairs.half,b=a+ramp.depth,p0=.949-ramp.half,p1=.949+ramp.half
  const pt=(u,z)=>w.point(a+u*(b-a),h*(1-u),z)
  w.batch.quad(0x92908c,pt(0,p1),pt(1,p1),pt(1,p0),pt(0,p0))
  w.batch.quad(0x837873,w.point(a,0,p1),w.point(b,0,p1),pt(1,p1),pt(0,p1))
  for(const z of [p0,p1]){
    for(const y of [.497,.889])w.bar(iron,[a,h+y,z],[b,y,z],.032)
    for(let i=0;i<=7;i++)w.cylinder(steel,a+(b-a)*i/7,.435+h*(1-i/7),z,.037,.87,undefined,6)
  }
}
function clinic(w){
  const l=w.width,h=w.b.h,x0=-l*.5,front=w.id===7
  w.rect(0xb9ac9f,0,h*.5,.028,l+.028,h)
  w.rect(0x827a76,0,.292,.043,l,.563)
  const n=front?17:Math.round(l/3.345)
  if(!front&&l<6)return
  const a=l/n
  for(let i=0;i<n;i++){
    const u=x0+a*(i+.5)
    for(let j=0;j<4;j++){
      if(front&&!j&&Math.abs(u)<7.46)continue
      const y=1.931+j*3.082
      glass(w,u,y,.048,Math.min(1.721,a-.27),1.713,2,0x899199,.72)
      w.box(taupe,u,y-.896,.084,1.857,.08,.23)
    }
    if(front){
      w.box(0xcbbfb2,u-a/2,h*.5+.242,.202,.349,h+.464,.656)
      w.box(taupe,u-a/2,h+.459,.148,.421,.094,.711)
      w.box(0x988978,u,h-.944,.086,a+.039,.198,.238)
    }
  }
  if(!front)return
  const d=w.b.doors[0],x=x0+d.mashin63.u,level=d.stairs.height
  steps(w,x,d.stairs,false,0x999389)
  w.box(0x625e58,x,2.001,.328,14.745,3.893,.743)
  for(const s of both){
    doors(w,x+s*2.351,level,.781,2.737,2.627,0x656868,0x5c6363,4)
    glass(w,x+s*4.867,1.867,.779,1.931,2.616,3,0x576568,.76,0x6e7477)
    w.box(0xb7823b,x,level-.241,.256,1.892,.087,.194)
  }
  doors(w,x,level,.778,1.856,2.624,0x66696b,0x63696d)
  w.box(0xb8b8b6,x,3.943,.882,14.923,1.307,2.047)
  w.box(iron,x,4.632,.906,15.144,.112,2.134)
  if(w.detail)for(let i=-40;i<=40;i++)w.rect(steel,x+i*.181,3.947,1.912,.015,1.293)
  caption(w,x+3.098,2.319,1.009,1.022,.579,'МСЧ № 1','#6c2826','#fffdd9')
  clinicRamp(w,x,d)
}
export function mashinExterior63(g,b,detail){
  g.use('plain').horizontal(0x88877b,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail)
    if(b.id===23670)clinic(w)
    else if(b.id===12883)bookWing(w)
    else arcade(w)
  }
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
}
