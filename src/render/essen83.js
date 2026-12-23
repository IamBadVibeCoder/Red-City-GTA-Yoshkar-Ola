import {Wall} from './masonry.js'
import {plane,glass,panel,label,iron,entranceWalk} from './retail-base.js'

const plum=0x51203d,frame=0x242c38,azure=0x247bb5,orange=0xe47421,silver=0x9da7ad
function essenLetters(w,u,y,d,scale=1){
  // Separate freestanding roof letters and their steel support frame.
  const strokes={
    'Э':[[0,.86,.27,1],[.27,1,.75,1],[.75,1,.96,.77],[.96,.77,.96,.244],
      [.96,.244,.72,0],[.72,0,.23,0],[.23,0,0,.149],[.28,.512,.96,.512]],
    'С':[[.9,.881,.69,1],[.69,1,.262,1],[.262,1,.039,.791],[.039,.791,.039,.213],
      [.039,.213,.248,0],[.248,0,.68,0],[.68,0,.92,.162]],
    'Е':[[.89,0,.046,0],[.046,0,.046,1],[.046,1,.89,1],[.046,.511,.826,.511]],
    'Н':[[.045,0,.045,1],[.89,0,.89,1],[.045,.501,.89,.501]]
  }
  const text='ЭССЕН'
  w.box(iron,u,y-.22,d,12.747*scale,.138,.139)
  for(let i=0;i<text.length;i++){
    const x=u+(i-2.4)*2.517*scale
    w.box(iron,x+.766*scale,y+.714,d-.195,.077,2.216*scale,.069)
    for(const [a,b,c,t] of strokes[text[i]])
      w.bar(0xdc342b,[x+a*1.937*scale,y+2.526*b*scale,d],[x+c*1.937*scale,y+2.526*t*scale,d],.227*scale,5)
  }
}

// Use the existing glass atlas and limit the width of each reflective panel.
// A dark continuous surround behind it keeps the window bands legible at range.
function ribbon(w,u,W,low,high,tint=0x8c9fb7){
  w.rect(azure,u,(low+high)*.5,.083,W+.3,high-low+2.7)
  glass(w,u,.154,W,low,high,Math.ceil(W/3.2),tint)
  w.rect(frame,u,low,.208,W,.125)
}
function cladding(w,colour,h){
  const n=Math.ceil(w.width/6.1),step=w.width/n
  for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*step
    w.rect(colour,u,h/2,0,step,h)
    if(w.detail&&j)w.rect(frame,u-step*.5,h/2,.016,.026,h)
  }
  w.rect(frame,0,.225,.036,w.width,.45)
  w.rect(silver,0,h-.065,.031,w.width,.13)
}
function cinema(w,h){
  const L=w.width
  const signs=[['SUNLIGHT','#b52d29'],['Sinsay','#262430'],['Яхонт','#602742'],['ZENDEN','#2d4641'],
    ["Л’Этуаль",'#234b8c'],["O’STIN",'#222431'],['Детский мир','#146199'],['Zolla','#ac3224']]
  w.box(plum,-6.5,h+.89,-1.06,L-13,1.8,2.1)
  ribbon(w,10.15,L-20.7,6.35,10.16,0x657e9a)
  w.rect(azure,-21.6,8.255,.16,2.5,6.52)
  w.rect(0xf6f1e7,-32.3,6.6,.096,14.4,11.38)
  for(const [j,color] of [0xe8c23e,0xe05735,0x9b3b71,0x58a9ae].entries())
    w.rect(color,-32.3,11.13-j*1.22,.13,12.77,1.28)
  // Two rings and a wordmark at separate depths avoid a stretched sign texture.
  for(const [y,r] of [[10.56,1.68],[8.18,1.87]]){
    w.ring(0xfffaf0,-32.3,y,.18,r,r-.82,20)
  }
  const word=(u,y,W,H,t,bg,ink)=>{const [x,,z]=w.point(u,0,.245)
    w.g.sign(t,x,y,z,-w.sin,w.cos,W,H,bg,ink)}
  word(-32.3,4.9,12.8,2.93,'Super','#f6f1e7','#231e2b')
  word(-32.3,2.86,10.64,.78,'Сеть кинотеатров','#f6f1e7','#282332')
  for(const [j,[text,bg]] of signs.entries()){
    const x=-36.24+j*8.46
    w.rect(0xbab9b6,x,14.045,.076,7.63,3.023)
    label(w,x,14.045,.15,7.308,2.718,text,bg,true)
  }
  for(const [x,W,t,bg] of [[-13,7.8,"Rostic’s",'#a93932'],[-3.4,8.1,'М.Видео','#c53c33'],[6.1,8.6,'DNS Гипер','#b74724'],[13.8,4.4,'GJ','#252637'],[22.59,11.1,'Перекрёсток','#237555']]){
    for(const s of [-1,1])w.box(iron,x+s*W*.39,h+2.47,-.28,.074,1.71,.077)
    label(w,x,h+3.1,-.2,W,1.47,t,bg,true)
  }
}
function mosaic(w,u,y,d,W,H){
  const n=Math.ceil(W/4.7),m=Math.ceil(H/4.7)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    panel(w,32+(i+3*j)%4,u+(i+.5-n/2)*W/n,y+(j+.5-m/2)*H/m,d,W/n,H/m,0xf5ffed)
}
function mainPortal(g,b,detail){
  const w=plane(g,b,19,detail),h=b.h
  // Wall 19 is the blue upper gallery. Bridge the public recess to the
  // outside pier (26) at roof height, keeping all paving below it clear.
  const right=plane(g,b,26,detail),x=(right.x-w.x)*w.cos+(right.z-w.z)*w.sin
  const left=-w.width/2-18.2,end=x+right.width/2
  const width=end-left,center=(left+end)/2
  w.box(0xd8d6c9,center,h-1.42,-7.77,width,3.33,19.65)
  w.box(0x397d5e,center,h-1.35,1.491,width,3.58,1.28)
  mosaic(w,center,h-1.35,2.18,width,3.58)
  w.rect(0x334a45,center,h+.462,2.208,width,.109)
  for(let j=0;j<14;j++){
    const u=left+width*(j+.5)/14
    w.box(iron,u,h+.43,2.194,.09,.19,.68)
    w.rect(0xfff6d4,u,h+.36,2.548,.165,.105)
    if(detail)for(let k=0;k<4;k++)w.box(0xf5edce,u,h-3.13,.97-k*3.86,.24,.14,.24)
  }
  essenLetters(w,2.55,h+1.06,1.99,1.05)
  const p=plane(g,b,17,detail)
  mosaic(p,0,h/2,.094,p.width,h)
  for(const [j,H] of [10.26,12.94,15.92,13.55,11.82].entries()){
    const u=-p.width/2+1.65+j*3.22
    p.box(0x98a4a6,u,H/2,.216,1.137,H,.29)
    p.rect([0x526998,0x9a3946,0xc2833e,0x47968c,0x921b32][j],u,H/2,.41,.776,H-.21)
    p.box(frame,u,.51,.242,1.26,1.02,.424)
    if(detail)for(let k=1;k<6;k++)p.rect(0xf3ebdb,u,k*H/6,.462,.476,.16)
  }
  mosaic(right,0,h*.5,.135,right.width,h)
  w.box(azure,w.width*.5-.451,5.75,.39,.93,11.5,.815)
  w.rect(orange,-w.width*.5+.76,5.71,.287,1.52,11.42)
  for(const i of [19,20,21,22,23,24,25]){
    const f=plane(g,b,i,detail),W=f.width
    ribbon(f,0,W,5.35,11.51,0x556b88)
    glass(f,0,.091,W,.23,4.06,Math.ceil(W/2.5),0x6a7280)
    f.rect(azure,0,4.72,.217,W,1.47)
  }
  label(w,-.75,3.43,.284,8.01,.737,'Мидийное место','#242332')
  // The head strips of the pilasters are lower than the roof. Give their
  // overhanging ends a coloured return instead of exposed grey box faces.
  w.box(orange,left+.17,12.76,-7.76,.42,3.193,19.5)
  w.box(azure,end-.155,12.76,-7.76,.37,3.193,19.5)
  const wing=plane(g,b,28,detail)
  ribbon(wing,0,wing.width-.24,5.66,10.51)
  glass(wing,0,.115,wing.width-.08,.31,4.24,13,0x9396a4)
  for(const [j,t,c] of [[0,'Familia','#593772'],[3,'Kari','#902968'],[5,'Спортмастер','#254a93']]){
    const u=-wing.width*.5+3.27+j*5.87
    label(wing,u,2.334,.221,4.074,2.843,t,c,true)
  }
}
function rear(w,h,i){
  const W=w.width
  if(i===7){
    ribbon(w,0,W,5.31,h-1.33)
    glass(w,0,.111,W,.22,4.14,9,0x8997a7)
    w.box(azure,0,4.729,1.323,W,1.32,2.82)
    label(w,0,4.75,2.781,7.49,.99,'ЭССЕН','#21618a',true)
  }else if(i===3||i===11){
    glass(w,0,.07,W-.45,4.07,h-.664,5,0x61768e)
    for(const k of [-1,1])w.box(orange,k*(W-.67)/2,(h+3.43)/2,.23,.69,h-3.43,.58)
    for(const y of [3.8,h-.34])w.box(orange,0,y,.19,W,.72,.68)
  }else if(i!==0){
    w.rect(0x215fbf,0,5.42,.061,W,1.052)
    if(i===13&&w.detail){
      const x=-5
      for(const s of [-1,1])w.box(silver,x+s*.334,h*.615,.274,.073,h*.81,.095)
      for(let j=0;j<35;j++)w.rect(silver,x,3+j*.32,.358,.74,.042)
    }
  }
}

export function essenEntrance(g,d){
  if(![2038,2039,2040,2041,2042].includes(d.id)&&!d.retailEntry)return false
  const p=d.retailEntry?.p||d
  const w=new Wall(g.use('details'),p.x,p.z,Math.atan2(-d.nx,d.nz))
  Object.assign(w,{g,retail:g.use('retail'),detail:true})
  const main=!!d.retailEntry||d.id===2042
  // The surveyed point at 2042 lies beside the right jamb. Keep its saved
  // position and centre the drum sufficiently far from the return wall.
  const u=d.id===2042?-1.38:0,W=main?2.54:2.994
  w.box(frame,u,1.477,.19,W+.265,2.99,.179)
  glass(w,u,.319,W,.093,2.874,main?3:2,0xabbcca)
  if(main){
    // Curved head and transom of the revolving door stay over the threshold.
    w.cylinder(silver,u,2.851,.117,1.38,.306,1.38,20)
    w.cylinder(frame,u,2.67,.113,1.356,.081,1.356,20)
    for(const k of [-1,1])w.box(silver,u+k*1.253,1.337,.443,.066,2.674,.107)
    for(const k of [-1,1]){
      const x=u+k*1.81
      w.rect(0x78838b,x,1.5,.51,.93,1.67)
      label(w,x,1.81,.55,.894,.314,'ЭССЕН','#657782')
      label(w,x,1.395,.55,.894,.238,'10 – 22','#657782')
    }
    // Mount the sign on the front lip, clear of the drum from street level.
    for(const k of [-1,1])w.box(frame,u+k*.86,3.134,1.14,.083,.46,.085)
    w.box(frame,u,3.506,1.227,3.13,.643,.37)
    label(w,u,3.506,1.442,3.038,.547,'Вход в галерею','#262f38')
  }else{
    for(const k of [-1,1])w.box(silver,k*.095,1.22,.397,.036,.51,.044)
  }
  w.rect(silver,u,1.025,.379,W,.094)
  w.rect(0xf0bf50,u,1.423,.38,W,.046)
  w.box(iron,u,.023,.684,W+.36,.052,1.234)
  if(d.id===2038||d.id===2039)label(w,u,3.271,.351,4.48,.67,d.id===2038?'Перекрёсток':'Super8',d.id===2038?'#245e42':'#33323b')
  entranceWalk(g,d)
  return true
}

export function essen(g,b,detail){
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail)
    cladding(w,i===16||i===18?orange:i>=27?0xa9a7a5:plum,h)
    if(i<14)rear(w,h,i)
    if(i===14)w.rect(0x215fbf,0,5.42,.057,w.width,1.052)
    if(i===15)cinema(w,h)
  }
  mainPortal(g,b,detail)
  const east=plane(g,b,7,detail)
  east.box(0x6b787b,23.587,h+.733,-41.37,182.664,1.569,57.865)
  if(detail)for(let i=0;i<10;i++)east.box(0xc3c2b9,12.932+i*8.404,h+2.037,-35.829,5.02,1.092,3.188)
}
