import {uraevaThree} from './uraeva53.js'
import {boulevardWall} from './uraeva-grades52.js'
import {bays as strips} from './grade-bands52.js'
import * as T from 'three'
import {mirnyWall,throughMirny} from './mirny.js'
import {edge} from '../geo/blocks.js'
import {DistrictBatch as Batch} from './district-batch.js'
import {canvasTexture,random,shade} from './mesh.js'
import {Wall} from './masonry.js'
import {wallMaterial,projectSurface} from './town-materials.js'
import {ApartmentWindows} from './residential-windows.js'

// Each section follows its surveyed footprint. Dimensions used for the bays
// are in metres. Windows and railings share the same local coordinate frame.
const ochre=0xd69842, coral=0xbc543d, ceramic=0xf5ebd6, ash=0x938e88, rust=0x713a2a,
  slate=0x686966, cream=0xf2ddbb, umber=0x553229, concrete=0xc0b29d

function walls(ctx,e){
  const at=batch=>new Wall(batch,e.x,e.z,e.angle)
  return {brick:at(ctx.brick), stone:at(ctx.stone), solid:at(ctx.solid),
    length:e.length, wnd:ctx.wnd, rnd:ctx.rnd}
}

function face(w,c,lo,hi,y,Y,d=0,ao=1) {
  if(hi-lo<.005||Y-y<.005)return
  w.batch.quad(c,w.point(lo,y,d),w.point(hi,y,d),w.point(hi,Y,d),w.point(lo,Y,d),
    undefined,ao)
}
function windowFrame(f,u,y,d=0,width=1.48,height=1.58,detail=false) {
  const {solid:s,wnd}=f
  const gap=.073
  s.rect(0x513f33,u,y,d+.015,width+.155,height+.183)
  wnd.draw(s,u,y-.02,d+.033,width,height)
  if(detail) {
    s.box(0xdedbcf,u,y-height/2-.078,d+.071,width+.21,.068,.179)
    s.box(0xbfb8ab,u,y+height/2+.065,d+.045,width+.168,.061,.092)
    for(const sign of [-1,1])s.rect(0xb8a996,u+sign*(width+gap)/2,y,d+.022,gap*.78,height+.02)
  }
}

function door(s,u,y,d,intercom=true) {
  s.rect(0x201e1c,u,y+1.09,d,1.49,2.2)
  s.box(0x502f23,u,y+1.025,d+.032,1.36,2.05,.043)
  s.rect(0x39211f,u+.24,y+1.012,d+.058,.016,2.04)
  s.rect(0x674234,u-.24,y+1.02,d+.056,.8,1.85)
  s.box(0xaba091,u+.086,y+1,d+.107,.044,.27,.11)
  s.rect(0x261815,u+.07,y+1.16,d+.061,.056,.075)
  s.box(0xa6a098,u,y+.018,d+.08,1.44,.076,.24)
  for(const yy of [.17,1.85])s.box(0x55362a,u-.64,y+yy,d+.071,.046,.09,.06)
  if(intercom) {
    s.box(0x2b2c2d,u+.86,y+1.29,d+.063,.196,.35,.086)
    s.rect(0x63ac86,u+.86,y+1.383,d+.111,.139,.034)
    for(let i=0;i<12;i++)s.rect(0xb6b8b1,u+.86+(i%3-1)*.039,y+1.323-Math.floor(i/3)*.039,d+.112,.022,.021)
    s.box(0x5c5140,u,y+2.35,d+.095,.36,.172,.12)
    s.rect(0xffdf9e,u,y+2.342,d+.161,.273,.119)
  }
}

function lobbyDoor(f,u,y,steel){
  const {solid:s,stone:t}=f
  t.box(0x856958,u,1.624,.058,3.117,3.253,.138)
  s.box(0x30292b,u,y+1.068,.144,1.695,2.152,.138)
  const a=u-.216
  s.rect(steel?0x585f62:0x4b3b39,a-.295,y+1.048,.221,.576,2.069)
  s.rect(steel?0x686e70:0x443738,a+.506,y+1.048,.223,1.002,2.069)
  s.box(0x76706a,a+.162,y+1.059,.293,.168,.049,.097)
  s.rect(0x514744,a+.144,y+1.158,.23,.076,.031)
  for(const x of [u-.761,u+.754])for(const h of [.172,1.934])s.box(0x1d1b1b,x,y+h,.231,.061,.118,.043)
  // Worn marks and chipped paint toward the kick plate.
  for(let i=0;i<6;i++){
    const z=i*.96,
      x=u+.499+.087*Math.sin(z*1.68),h=y+.282+Math.cos(z*1.04)*.108
    s.rect(i%3===0?0x352822:0x826856,x,h,.227+i*.00017,.015+.018*Math.sin(z)**2,.048)
  }
  const x=a-.21
  s.box(0xc5c1b6,x,y+1.308,.25,.124,.234,.072)
  s.rect(0x434847,x,y+1.366,.29,.085,.059)
  for(let i=0;i<12;i++)s.rect(0x262a25,x+(i%3-1)*.026,y+1.318-Math.floor(i/3)*.026,.295,.015,.014)
  s.rect(0x36466a,u-.391,3.032,.138,.52,.233)
  s.ring(0x89857d,u+.178,3.022,.162,.126,0,12)
  s.ring(0xfff3d9,u+.178,3.022,.171,.098,0,12)
  if(steel)return
  // A projecting canopy with rounded white fascia as viewed from the yard.
  s.box(0x56514a,u,3.335,.813,3.308,.174,1.693)
  t.box(0xeee9da,u,3.393,.879,3.297,.338,1.539)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,b=(i+1)*Math.PI/10
    const l=u+1.649*Math.cos(a),r=u+1.649*Math.cos(b)
    const z=1.644+.437*Math.sin(a),Z=1.644+.437*Math.sin(b)
    const h=3.222,H=3.562
    t.batch.quad(0xeee9da,t.point(l,h,z),t.point(r,h,Z),t.point(r,H,Z),t.point(l,H,z))
    s.batch.quad(0x524c44,s.point(l,h,z),s.point(r,h,Z),s.point(r,h,1.643),s.point(l,h,1.643))
    s.batch.quad(0x818077,s.point(l,H,z),s.point(r,H,Z),s.point(r,H,1.643),s.point(l,H,1.643))
    s.bar(0x504840,[l,3.224,z],[r,3.224,Z],.036,4)
  }
  for(const side of [-1,1])s.bar(0x353330,[u+side*1.38,2.493,.141],[u+side*1.38,3.223,1.811],.041,5)
}
function stair(f,u,main=false,mirny=false){
  const {solid:s,stone:t}=f
  const count=main?6:4, lift=main?1.12:.66, run=main?.295:.269, land=main?.19:.25
  const top=lift/count, end=count*run+land
  t.box(concrete,u, lift/2,land/2,2.1,lift,land+.03)
  for(let i=0;i<count;i++){
    const out=land+(i+.5)*run,h=lift-i*top
    t.box(concrete,u,h*.5,out,2.05,h,run+.009)
    s.box(0xc9c0ad,u,h-.02,out+.028,2.078,.04,run+.025)
  }
  for(const side of [-1,1]){
    const x=u+side*.94
    for(const i of [0,.5,1]){
      const d=land+(end-land)*i
      s.cylinder(rust,x,lift*(1-i),d,.031,.93,.031,5)
    }
    for(const h of [.46,.91])s.bar(rust,[x,lift+h,land],[x,h,end],.028,5)
  }
  if(!main){
    t.box(0xada494,u,lift/2,-.25,2.35,lift,1.09)
    if(mirny)return lobbyDoor(f,u,lift,mirny===2)
    door(s,u,lift,.087)
    s.box(0x394550,u,3.21,.69,3.18,.237,1.53)
    s.box(0x9ca5a6,u,3.341,.71,3.24,.049,1.61)
    for(const side of [-1,1])s.bar(0x313a39,[u+side*1.35,2.54,.07],[u+side*1.35,3.09,1.24],.042,5)
  }
}

// A recessed fire stair shares the entrance level. Two doors stand behind
// the landing. The open balconies above have individual slabs and shadows.
function stairTower(f,m,span){
  const {brick:w,stone:t,solid:s}=f, h=34.6,depth=1.87
  const r=span/2
  for(const sign of [-1,1]){
    const x=m+sign*r
    w.batch.quad(0x9c7658,w.point(x,0,-depth),w.point(x,0,0),w.point(x,h,0),w.point(x,h,-depth),undefined,.53)
    t.batch.quad(slate,t.point(x,0,-depth),t.point(x,0,.026),t.point(x,4.22,.026),t.point(x,4.22,-depth),undefined,.52)
  }
  t.box(0xb7aa95,m,.56,-depth*.5,span,1.12,depth)
  face(w,0xb19a76,m-r,m+r,1.12,4.19,-depth,.54)
  for(const side of [-1,1])door(s,m+side*span*.258,1.12,.021-depth,side<0)
  for(const side of [-1,1]) {
    const x=m+side*.94,z=side*r*.97
    for(const y of [1.58,2.03]){
      s.bar(rust,[x,y,.191],[m+z,y,.191],.026,5)
      s.bar(rust,[m+z,y,.191],[m+z,y,-1.62],.026,5)
    }
    s.cylinder(rust,m+z,1.12,.19,.031,.94,.031,5)
  }
  stair(f,m,true)
  const pitch=2.92
  for(let i=0;i<10;i++){
    const base=4.18+i*pitch
    face(w,0x927c5d,m-r,m+r,base,base+pitch,-depth,.52)
    s.rect(0xab997c,m-.11,base+1.081,-depth+.03,1.12,2.175)
    s.rect(0x4d4640,m-.11,base+1.432,-depth+.045,.926,1.288)
    s.rect(0xd8c9a8,m+.11,base+1.451,-depth+.057,.078,1.38)
    s.rect(0x564f42,m+.9,base+1.46,-depth+.033,.58,.926)
    s.box(0xdacdbb,m,base,-depth*.47,span+.036,.19,depth*1.12)
    s.rect(ceramic,m,base,depth*.09+.005,span+.04,.19)
    w.box(ochre,m,base+.713,.012,span+.008,1.242,.234)
    s.box(cream,m,base+1.343,.018,span+.04,.047,.269)
    if(i===3||i===4||i===9)for(const y of [.37,1.219])
      w.rect(coral,m,base+y,.139,span,.097)
  }
  s.box(cream,m,33.42,-.75,span,.205,2.01)
  face(w,ochre,m-r,m+r,33.45,h)
  w.ring(coral,m,33.6,.02,r*.982,r*.886,18,0,Math.PI,.44)
}

function trimPanel(f,x,r,detail){
  const {brick:w}=f
  // Pale surrounds, squared brick spandrels and a running arch at the crown.
  w.rect(coral,x,8.52,.04,r*2,8.16)
  w.rect(ceramic,x,8.55,.059,r*2-.48,7.56)
  w.rect(ochre,x,23.266,.042,r*2,14.53)
  w.rect(coral,x,23.266,.063,r*2-.427,14.52)
  w.ring(ochre,x,30.52,.052,r,r-.217,16,0,Math.PI,1.994)
  for(let k=0;k<11;k++){
    const y=2.842+2.92*k
    if(k===1||k===2)w.rect(coral,x,y+1.48,.074,1.484,.808)
    if(k>=5&&k<10) {
      w.rect(ceramic,x,y+1.419,.077,1.68,.862)
      w.rect(coral,x,y+1.419,.098,.782,.435)
    }
    windowFrame(f,x,y,.109,1.479,1.59,detail&&k<3)
  }
}

function wing5(f,i,h,b){
  const {brick:w,stone:t,solid:s,length:l}=f
  const numbered=b.suburbHome==='mira51'
  const porch=numbered&&b.doors.find(d=>d.porch?.i===i)?.porch
  const tower=numbered?!!porch:[25,29,33,42,46,50].includes(i),street=[25,27,29,31,33,35].includes(i)
  const m=porch?porch.u:l*.5,span=i===42?3.77:4.095
  const large=tower&&l>13
  const bays=tower?[[0,m-span/2],[m+span/2,l]]:[[0,l]]
  for(const [a,b] of bays){
    face(t,0x92908e,a,b,0,4.18,0,.55)
    face(t,0xb7aa96,a,b,0,.366,.029,.55)
    face(w,ochre,a,b,4.18,12.925)
    face(w,ceramic,a,b,12.925,15.843)
    face(w,tower?coral:ochre,a,b,15.843,h)
    for(const y of [4.08,4.32,12.837,15.874])face(w,coral,a,b,y,y+.126,.026)
    const dim=b-a
    if(dim>=3.1){
      s.rect(0x3e3730,(a+b)/2,.998,.043,.697,.258)
      s.rect(0x6e6257,(a+b)/2,.966,.051,.618,.193)
    }
  }
  if(tower){
    stairTower(f,m,span)
    if(porch)s.box(0x697077,m,3.892,.015,span,.44,.24)
    for(const sign of [-1,1]){
      const space=sign<0?m:l-m
      const axis=porch?Math.min(4.514,(space+span/2)*.5):large?4.514:(m+span/2)*.5
      const r=porch?Math.min(1.678,space-axis-.22,axis-span/2-.22):Math.min(1.678,l*.139)
      trimPanel(f,m+sign*axis,r,street)
    }
  }else if(l>4.5){
    const margin=i===27||i===31?1.871:0
    const n=Math.max(2,Math.round((l-margin)/3.25)),step=(l-margin)/n
    for(let k=0;k<11;k++){
      const y=2.842+2.92*k
      for(let j=0;j<n;j++){
        const x=margin+(j+.5)*step
        windowFrame(f,x,y,.049,Math.min(step*.608,1.544),1.595,street&&k<3)
        if((2*j+2===n||j===1&&n>=5)&&k!==4)
          w.rect(ceramic,x+step/2,y,.041,Math.min(step*.271,1.11),1.113)
      }
    }
  }
  if(porch&&i===35){
    for(let j=0;j<11;j++){
      const y=2.842+2.92*j
      windowFrame(f,3.2,y,.092,2.218,1.55,j<3)
      w.rect(ochre,7.88,y-.053,.053,3.1,2.82)
      windowFrame(f,7.88,y,.093,2.91,1.55,j<3)
    }
  }
  if(numbered&&i===37)s.rect(0x392b24,l*.5,1.04,.061,1.33,2.085)
  if([25,29,33].includes(i)){
    const width=i===25?3.429:3.281, x=-.422
    // Glazed return at the edge of a forward projection.
    for(let j=0;j<11;j++){
      const y=2.842+2.92*j
      w.box(ochre,x,y-1.482,.24,width,1.437,.793)
      s.box(ceramic,x,y+.884,.251,width+.032,.163,.829)
      windowFrame(f,x,y,.622,width-.138,1.55,j<3)
    }
    w.box(ochre,x,33.93,.241,width,1.338,.79)
    t.box(0x8c8177,x,.327,-.762,width,.658,2.833)
    s.rect(0x433832,x,.421,.674,.73,.208)
    for(const side of [-1,1])w.box(ochre,x+side*(width/2-.083),17.62,-.868,.146,33.60,3.012)
  }
  if([27,31,35].includes(i)){
    const u=i===35?l-.662:.173
    s.cylinder(0x87938c,u,.34,.185,.071,h-.41,.071,7)
    for(let j=0;j<10;j++)s.cylinder(0x666962,u,1+j*3.25,.185,.088,.085,.088,7)
  }
}

// Mid-1990s prefabricated sections at no. 3 meet a taller red and pale
// brick corner. Nos. 6 and 8 have longer, paired enclosed balconies.
function section(f,b,i) {
  if(b.id===29759&&i===20)return uraevaThree(f,b.h,windowFrame)
  const {brick:w,stone:t,solid:s,length:l,rnd}=f, h=b.h
  const n=b.boulevard,three=n===3,six=n===6,eight=n===8
  const older=three&&[0,20].includes(i), leading=three&&[22,23,25,28].includes(i)
  const wide=three?!older:six||eight
  const south=six&&i===7||eight&&i===5
  const color=older?0xaba9a4:three?0xf3ebe2:six?0xd4674a:0xdfa953
  const base=three?3.12:4.15, floors=three?10:9, pitch=(h-base-1.631)/floors
  const entries=b.doors.filter(d=>d.porch?.i===i)
  const shops=b.doors.filter(d=>!d.extra&&Math.abs((d.x-w.x)*w.sin-(d.z-w.z)*w.cos)<.25)
    .map(d=>(d.x-w.x)*w.cos+(d.z-w.z)*w.sin)
  const stone=six?0xb7896f:eight?0xe9ba6a:0x9b9792
  strips(l,(u,W)=>face(t,stone,u-W*.5,u+W*.5,0,base,0,.62),5.2)
  boulevardWall(w,color,l,base,h)
  if(six){
    strips(l,(u,W)=>{
      for(let j=0;j<4;j++)face(w,0xe4b272,u-W*.5,u+W*.5,j*.79+.443,j*.79+.655,.024)
    },5.2)
    s.box(ceramic,l/2,base-.12,.283,l+.139,.521,.864)
    if(i===6||i===7)s.box(ceramic,l/2,base-.18,.66,l+.09,.643,.77)
  }
  if(l<3.6)return
  const width=leading?4.7:older?3.46:4.19
  const sections=Math.max(1,Math.round(l/width)),step=l/sections
  if(eight||leading)for(let k=0;k<2;k++)
    face(w,ceramic,0,l,base+pitch*(2+5*k),base+pitch*(4+5*k),.025)
  if(six)for(let k=0;k<3;k++)
    face(w,ochre,0,l,base+pitch*(2.28+2.55*k),base+pitch*(2.96+2.55*k),.025)
  for(let j=0;j<sections;j++){
    const u=(j+.5)*step,block=j%3
    const bay=sections>=2&&((wide&&(block!==2||leading&&i===25))||!wide&&j%4===2)
    const depth=bay?(older?.37:leading?.964:.763):.072
    const tint=six?0xd97356:eight?0xb24931:older?0xb9b6aa:0xc96041
    if(bay) {
      w.box(tint,u,(base+h-.85)/2,depth*.416,step-.129,h-base-.869,depth*1.058)
      if(!older){
        s.box(six?0xffe6b6:cream,u-step/2+.058,(base+h-.277)/2,depth*.423,.247,h-base-.325,depth*1.49)
        s.box(0x887568,u,h-.538,depth*.417,step,.114,depth*1.352)
      }
    }
    for(let k=0;k<floors;k++){
      const y=base+(k+.651)*pitch
      if(bay) {
        const color=three?(k%5===1?ceramic:tint):
          six?(k>5||k===1?0xdba158:tint):(k>4||k%3===2?ceramic:tint)
        face(w,color,u-step*.475,u+step*.475,y-pitch*.63,y-pitch*.254,depth+.016)
        if(three||k%3===1)s.rect(0xe4d8c6,u,y+.817,depth+.026,step-.212,.099)
        windowFrame(f,u,y,depth+.028,step-(older?.53:.412),Math.min(1.71,pitch*.536),k===0&&leading)
      }else{
        const ww=older?1.79:1.55
        windowFrame(f,u,y,depth,ww,1.562,k<2&&leading)
        if(older) {
          s.rect(0x8c8a83,u,y-pitch*.46,depth+.012,step,.062)
          s.rect(0x8c8a83,u-step*.49,y-.23,depth+.013,.039,pitch)
        }
        if(rnd()<.062&&step>=3.3) {
          s.box(0xd0cec5,u+.943,y-.987,.276,.653,.421,.45)
          s.ring(0x797978,u+.852,y-.984,.506,.182,.123,7)
        }
      }
    }
    if(!entries.some(d=>Math.abs(u-d.porch.u)<2.33)&&!shops.some(v=>Math.abs(u-v)<2.05)){
      const y=three?1.621:2.182
      if(!eight||j%2)windowFrame(f,u,y,.112,three?1.89:1.81,1.572,leading)
      s.rect(0x524a44,u,.39,.083,.714,.177)
    }
    if(six&&block===0){
      const x=u+step*.497
      s.box(cream,x,h*.549,.439,.496,h*.902,.923)
      for(const side of [-1,1])s.rect(0xffeac3,x+side*.12,h*.547,.916,.027,h*.897)
      s.box(0x776a57,x,h,.426,.686,.108,1.108)
    }
  }
  if(older||south){
    for(let k=0;k<floors;k++)s.rect(0xd3c5a6,l*.5,base+pitch*k,.072,l,.106)
  }
  for(const d of entries)stair(f,d.porch.u)
}

function block(ctx,b){
  const {p,h}=b
  ctx.solid.horizontal(0x69625a,b,h+.01)
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i)
    const f=walls(ctx,e)
    if(b.boulevard===5)wing5(f,i,h,b)
    else if(b.boulevard===4)mirnyWall(f,b,i,windowFrame,stair)
    else section(f,b,i)
    const s=f.solid
    s.box(0x6a645b,e.length*.5,h+.015,0,e.length+.059,.15,.248)
    if(e.length>13.7) {
      const n=Math.floor(e.length/18.5)+1
      for(let j=0;j<n;j++){
        const u=(j+.456)*e.length/n
        s.box(0x948677,u,h+.498,-3.15,1.23,.99,.852)
        s.box(0x655b4e,u,h+1.017,-3.15,1.45,.102,1.015)
      }
    }
  }
}

function treeCards(){
  if(typeof document==='undefined')return null
  const rnd=random(14044)
  return canvasTexture(376,376,c=>{
    c.lineCap='round'
    const leaves=['#6c812c','#979131','#655f26','#84953f','#5b712d','#d6ae47','#a29b3b','#616f29']
    function twig(x,y,angle,l,r){
      const X=x+Math.sin(angle)*l,Y=y-Math.cos(angle)*l
      c.strokeStyle=r>2?'#605243':'#63502b';c.lineWidth=r
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
      if(r>1.3) {
        for(let i=-1;i<=1;i++)twig(X,Y,angle+i*(.29+rnd()*.74)+rnd()*.45-.23,l*(.52+rnd()*.28),r*.681)
      }else for(let i=0;i<38;i++){
        c.fillStyle=leaves[Math.floor(rnd()*8)]
        c.beginPath();c.ellipse(X+rnd()*28-14,Y+rnd()*31-15,2+rnd()*1.75,2+rnd()*4.23,6*rnd(),0,Math.PI*2);c.fill()
      }
    }
    for(let i=-1;i<=1;i++)twig(191,372,i*.514,88,7.77)
  },false)
}
function greenery(ctx,world) {
  const cards=new Batch()
  const rnd=random(69343)
  const bush=(x,z,h)=>{
    for(let i=0;i<3;i++){
      const f=new Wall(cards,x,z,Math.PI*i/3+.227)
      f.rect(0xffffff,0,h*.5,0,h*.94,h)
    }
  }
  for(const b of world.sites.boulevard){
    const courtyard=b.boulevard===5
    for(const d of b.doors) {
      if(!d.porch)continue
      const {x,z,nx,nz}=d.porch,a=Math.atan2(-nx,nz)
      const w=new Wall(ctx.solid,x,z,a)
      const garden=courtyard&&d.porch.i<40
      const len=garden?5.314:4.72
      const end=courtyard?2:1.34
      const paving=new Wall(ctx.stone,x,z,a)
      if(!d.porch.mirny&&!d.porch.uraeva48)paving.box(0x887d73,0,.042,(end+len)*.5,2.1,.048,len-end)
      for(let i=0;i<(garden?5:3);i++){
        const sign=i%2?-1:1
        const u=(2.79+rnd()*5.38)*sign
        const [px,,pz]=w.point(u,0,2.364+rnd()*.98)
        if(world.blocked(px,pz,.9)||world.nearest(px,pz,4.2))continue
        if((b.boulevard===4||b.boulevard===6)&&world.courtSurface(px,pz,.84))continue
        const h=i===3&&courtyard?4.81:rnd()*1.128+.758
        bush(px,pz,h)
        const r=h*.21
        for(let j=0;j<10;j++){
          const [sx,,sz]=w.point(u+(rnd()-.5)*r*3,0,2.02+rnd()*1.82)
          const width=.028+rnd()*.07
          ctx.solid.strip(j%5?0x947233:0xbc8848,sx,sz,sx+width,sz+width*(rnd()- .5),width*.491,.077)
        }
      }
    }
  }
  for(const {a,b} of world.sites.garden){
    const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),n=Math.ceil(l/.82)
    const w=new Wall(ctx.solid,a.x,a.z,Math.atan2(dz,dx))
    for(const h of [.196,.757])w.box(0x777e7f,l/2,h,0,l,.044,.058)
    for(let i=0;i<=n;i++){
      const u=i*l/n
      w.cylinder(0x828580,u,.041,0,.019,.881,.019,4)
      if(i%4===0)w.cylinder(0x888576,u,.032,0,.059,1.148,.059,5)
      if(i===n)continue
      w.ring(0x8b9088,u+l/n*.5,.917,0,l/n*.5,l/n*.5-.041,6,0,Math.PI,.681)
      w.cylinder(0x848786,u+l/n*.5,.204,0,.021,.65,.021,4)
    }
  }
  if(!cards.pos.length)return
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:treeCards(),alphaTest:.38})
  const mesh=cards.build(mat,ctx.group,false)
  mesh.userData.ownMaterial=true
}

function complete(batch,material,group,size){
  const mesh=batch.build(material,group,true)
  if(!mesh){material.map?.dispose();material.dispose();return}
  mesh.userData.ownMaterial=true
  projectSurface(mesh,size)
}

export function uraeva(solid,world,group) {
  const ctx={solid,group,brick:new Batch(),stone:new Batch(),rnd:random(95802),wnd:new ApartmentWindows()}
  for(const b of world.sites.boulevard)block(ctx,b)
  const mirny=world.sites.boulevard.find(b=>b.mirny)
  const update=mirny?throughMirny(ctx,mirny):null
  greenery(ctx,world)
  complete(ctx.brick,wallMaterial('brick'),group,3.717)
  complete(ctx.stone,wallMaterial('stone'),group,2.84)
  ctx.wnd.finish(group)
  return update
}

export function distantUraeva(batch,world) {
  for(const b of world.sites.boulevard){
    const {p,h}=b
    batch.horizontal(0x69625a,b,h+.006)
    for(const span of b.spans||[]){
      batch.horizontal(0x69625a,span,h+.006)
      for(let i=0;i<span.p.length/2;i++){
        const e=edge(span.p,i), w=new Wall(batch,e.x,e.z,e.angle)
        face(w,0xb0684d,0,e.length,span.base,h)
      }
    }
    const c=b.boulevard===5?ochre:b.boulevard===3?0xd3c7b9:b.boulevard===6?0xbe7755:b.boulevard===4?0xbb714d:0xcd9955
    for(let i=0;i<p.length/2;i++){
      const e=edge(p,i),w=new Wall(batch,e.x,e.z,e.angle)
      face(w,c,0,e.length,0,h,0,.73)
      if(e.length>4){
        for(let y=2;y<h-(b.boulevard===4?3:1);y+=b.boulevard===4?3.114:2.95)
          face(w,shade(c,.52),0,e.length,y,y+1.54,.12)
        w.box(cream,e.length/2,h-.18,0,e.length,.38,.27)
      }
    }
  }
}
