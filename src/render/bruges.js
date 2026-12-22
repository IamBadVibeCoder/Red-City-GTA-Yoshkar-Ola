import {schoolRow} from './school-quay.js'
import {coffeeHall} from './coffee-hall.js'
import {packFacade,restoreFacade} from './facade-data.js'
import * as T from 'three'
import {DistrictBatch as Batch} from './district-batch.js'
import {shade} from './mesh.js'
import {Wall,spire,oval,tube,ivory,stone,green,dark,metal,turn} from './masonry.js'
import {wallMaterial,windowMaterial,projectSurface,castIron,garden} from './town-materials.js'
import {elevations} from '../geo/quay.js'
import {verges,clearEntry,vergeFront,planted,turf} from './quay-grass.js'
export {verges}
import {coverage,approach} from './landmark-distance.js'

// Each elevation is placed on its surveyed edge. Bay widths are derived
// from that length, including the return at the north end of the quay.
const walls=[0xc4613d,0xc17a54,0xba5237,0xa6402b,0xd18d56,0xba452c,0xf0dfbb,0xb64527]
const cap=[0x3c5a4a,0x71463a,0x405e4e,0x532828,0x3d5d4b,0x803e32,0x394b3c,0x515a49]
const chalk=0xf5dfc2, sandstone=0xc6ad8d, iron=0x302a25
function pane(f,x,y,d,w,h,kind,variant,tint=0xfffffa){
  const u=(kind+.005)/4,U=(kind+.995)/4,v=(3-variant+.009)/4,V=(4-variant-.009)/4
  const p=(u,v)=>f.point(x+w*u,y+h*v,d)
  f.batch.quad(tint,p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),[u,v,U,v,U,V,u,V],.91)
}
function slateRoof(f,width,y,c,depth,rise,full=false){
  const l=-width/2-.17,r=width/2+.17
  const a=f.point(l,y,.26),b=f.point(r,y,.26),d=f.point(l,y+rise,-depth),e=f.point(r,y+rise,-depth)
  f.batch.quad(c,a,b,e,d)
  for(const u of [l,r]){
    const p=f.point(u,y,full?-2*depth:-depth)
    f.batch.quad(shade(c,.71),f.point(u,y,.26),p,f.point(u,y+rise,-depth),f.point(u,y+rise,-depth))
  }
  f.box(shade(c,.97),0,y+rise,-depth,width+.3,.18,.18)
  if(full)f.batch.quad(shade(c,.879),d,e,f.point(r,y,-2*depth),f.point(l,y,-2*depth))
  else f.box(c,0,y+.13,-2*depth,width+.07,.27,depth*2)
  const n=Math.ceil(width/.82)
  for(let j=0;j<=n;j++){
    const u=l+(r-l)*j/n
    f.batch.quad(shade(c,.762),f.point(u-.029,y,.29),f.point(u+.03,y,.29),f.point(u+.03,y+rise,-depth+.03),f.point(u-.029,y+rise,-depth+.03))
  }
}

// Planar ambient shading on the masonry beneath projecting trim. Separate
// vertices per quad keep the gradient local to each bay.
function shadow(f,x,y,d,w,h,color,amount=.52,reverse=false){
  const l=x-w*.5,r=x+w*.5,a=reverse?y:y+h,b=reverse?y+h:y
  f.batch.quad(color,f.point(l,a,d),f.point(r,a,d),f.point(r,b,d),f.point(l,b,d),undefined,amount)
}

function balcony(f,x,y,w){
  const d=.91
  f.box(0x443b32,x,y,d*.5,w+.08,.105,d+.08)
  f.box(iron,x,y+.94,d,w,.044,.061)
  f.box(iron,x,y+.19,d,w,.057,.056)
  for(const s of [-1,1]){
    f.box(iron,x+s*w/2,y+.46,d,.061,.936,.061)
    f.box(iron,x+s*w/2,y+.94,d*.5,.052,.044,d)
    f.bar(iron,[x+s*w*.42,y-.42,.067],[x+s*w*.42,y,d-.09],.037)
  }
  const n=Math.ceil(w/.21)
  for(let i=1;i<n;i++)f.rect(iron,x+w*(i/n-.5),y+.548,d,.029,.772)
  for(const j of [-1,0,1])f.ring(iron,x+j*w*.29,y+.56,d+.014,.163,.141,8,0,turn,1.81)
}

function staircase(rock,metalwork,wood,y,w){
  const n=7,depth=.306
  rock.box(0xab9482,0,y/2,.27,w,y,.59)
  for(let i=0;i<n;i++){
    const h=y*(i+1)/n,d=.48+depth*(n-i-.5)
    rock.box(0xa58e7a,0,h*.5,d,w,h,depth+.003)
    rock.box(0xc9b7a5,0,h-.028,d+.016,w+.023,.055,depth+.042)
  }
  for(const side of [-1,1]){
    const x=(w/2-.13)*side
    metalwork.bar(iron,[x,.992,2.532],[x,y+.933,.48],.042,5)
    metalwork.bar(iron,[x,.293,2.532],[x,y+.251,.48],.022,4)
    for(let i=0;i<=7;i++){
      const d=.488+i*.288,h=y*(1-i*.136)
      metalwork.cylinder(iron,x,h,d,.025,.933,.025,4)
      if(i%3===0)metalwork.cylinder(iron,x,h+.458,d,.051,.172,.051,5)
    }
    metalwork.box(iron,x,y+.932,.27,.059,.058,.54)
    metalwork.box(iron,x,y+.46,.078,.049,.933,.049)
    metalwork.cylinder(0x403833,x,.946,2.53,.063,.071,.062,6)
    wood.box(0x493c34,side*1.03,y+1.24,.104,.213,2.48,.19)
    wood.rect(0x252327,side*.466,y+1.17,.179,.9,2.31)
    wood.rect(0x635140,side*.466,y+.331,.19,.735,.429)
    wood.rect(0x644633,side*.466,y+2.108,.19,.838,.131)
    wood.rect(0x424845,side*.466,y+1.321,.192,.772,1.319)
    wood.box(0xb19360,side*.174,y+1.196,.237,.042,.432,.062)
  }
  rock.arch(0xeddabb,0,y,.034,2.69,2.88,.512)
  wood.arch(0x332925,0,y,.042,2.22,2.681,.437)
  rock.box(0x867869,0,y+2.79,.154,2.93,.178,.47)
  rock.box(chalk,0,y+2.91,.197,3.14,.093,.54)
}

// Stepped, Dutch, pointed and tower-like rooflines alternate in rhythm with
// pilasters on the street below. Returns on the sides remain visible from
// shallow viewing angles, unlike a flat silhouette painted on the roof.
function roofline(f,t,m,g,style,width,H,count,wall,pitch){
  const color=cap[style],w=width-.23
  slateRoof(f,w,H+.16,color,3.32,style===3?2.16:1.55)
  if([1,5,6].includes(style)){
    const size=Math.min(6.6,w-.34),height=style===6?4.12:3.88
    f.gable(0,H,.034,size,height,style===6?4:6,wall,chalk)
    for(const s of [-1,1]){
      t.box(ivory,s*.457,H+.99,.286,.07,1.66,.15)
      t.box(stone,s*.427,H+1.77,.271,.13,.11,.23)
    }
    g.ring(dark,0,H+1.52,.351,.564,0,16)
    g.ring(chalk,0,H+1.52,.357,.491,0,16)
    g.ring(0x302b28,0,H+1.52,.366,.346,0,16)
    if(style===6){
      t.cylinder(chalk,0,H+height-.18,-.21,.66,.29,.71)
      t.cylinder(0x874838,0,H+height+.07,-.21,.483,.92,.479,8)
      m.cylinder(green,0,H+height+.97,-.21,.724,1.57,.013)
      m.cylinder(metal,0,H+height+2.51,-.21,.023,.82)
    }
  }else if(style===7){
    const r=Math.min(w*.34,2.14)
    const [x,,z]=f.point(0,0,-r*.54)
    f.cylinder(wall,0,H,-r*.54,r,2.06,r,8)
    t.cylinder(stone,0,H+1.81,-r*.54,r+.12,.29,r+.13,8)
    t.cylinder(ivory,0,H+1.98,-r*.54,r+.23,.176,r+.23,8)
    spire(m.batch,x,H+2.13,z,r+.27,3.19,f.angle,8)
    g.bay(0,H+.39,r*.485,.681,1.21,ivory,0x312c29)
  }else if(style===2||style===0){
    const r=style===0?1.13:1.78
    const front=.011
    t.ring(ivory,0,H+.051,front,r,0,18,0,Math.PI,1.06)
    t.ring(wall,0,H+.051,front+.024,r-.17,0,16,0,Math.PI,1.06)
    t.ring(0x483a32,0,H+.051,front+.041,r-.47,0,12,0,Math.PI,1.04)
    t.box(chalk,0,H+.079,.109,r*2+.32,.168,.261)
    if(style===2)for(const s of [-1,1]){
      const x=s*(w/2-.317)
      f.box(wall,x,H+.61,-.27,.596,1.74,.61)
      t.box(ivory,x,H+1.41,-.27,.76,.158,.769)
      m.cylinder(color,x,H+1.49,-.27,.503,.981,.06,4)
    }
  }else{
    for(let j=0;j<count;j+=2){
      const x=(j-(count-1)*.5)*pitch
      f.box(wall,x,H+.78,-1.33,1.06,.931,1.21)
      g.bay(x,H+.54,-.669,.613,.68,ivory,metal)
      m.cylinder(0x5e493c,x,H+1.214,-1.31,.86,.625,0,4)
    }
  }
}

// South end of the historic row. Three tall floors and a green roof,
// with pointed paired lancets and a square turret above the middle bay.
function southernGable(f,t,m,g,unit,height,wall,near){
  const mid=!!unit.theme,w=unit.width
  const y=height+.12,u=mid?0:unit.u<10?-.211*w:.211*w
  slateRoof(f,w+.07,y,0x30704f,4.745,4.239,true)
  if(mid){
    // The stone frame projects slightly beyond the plastered brickwork.
    t.box(0xdac6a6,0,y+.34,.139,w+.417,.29,.444)
    f.box(wall,0,y+1.031,-.276,w*.551,1.888,.834)
    t.gable(0,y+.568,.237,w*.614,2.994,5,wall,ivory)
    g.bay(0,y+.433,.471,1.24,2.041,ivory,metal)
    f.box(wall,0,y+5.055,-4.747,2.82,2.28,2.886)
    t.box(sandstone,0,y+6.253,-4.747,3.102,.224,3.241)
    t.box(ivory,0,y+6.438,-4.747,3.347,.199,3.388)
    for(const k of [-1,1]){
      g.bay(k*.581,y+4.317,-3.221,.843,1.687,ivory,green)
      if(near){
        t.box(ivory,k*1.336,y+5.289,-3.315,.153,2.321,.187)
        m.cylinder(green,k*1.281,y+6.429,-3.374,.433,1.78,0,4)
        m.cylinder(green,k*1.278,y+6.43,-6.154,.438,1.76,0,4)
      }
    }
    const [x,,z]=f.point(0,0,-4.742)
    spire(m.batch,x,y+6.473,z,1.546,4.559,f.angle,8,near)
  }else{
    t.box(ivory,u,y-.309,.093,1.573,2.711,.475)
    t.box(ivory,u,y-1.566,.139,1.877,.166,.577)
    t.cylinder(ivory,u,y+.881,.083,.941,.992,.676,4)
    m.cylinder(green,u,y+1.853,.066,.853,3.383,0,4)
    g.bay(u,y-.98,.335,.689,1.936,wall,metal)
  }
}
function grassStrip(f,stonework,u,width,d,entry){
  if(d<.6)return
  const h=.173
  const gap=entry?clearEntry:0
  for(const side of [-1,1]){
    const x=u+side*(width+gap)/4,w=(width-gap)/2
    if(w<.18)continue
    stonework.box(0xab9d87,x,h*.5,d,w,h,.134)
    turf(f,x,w,d)
    if(entry)stonework.box(0xac9f87,u+side*gap*.5,h*.5,d*.5,.15,h,d)
  }
}

// Small glazed oriels reveal two furnished bays rather than a photograph:
// individual book spines and shelves in one, a counter and plants in another.
function oriel(f,t,m,glass,x,id){
  const base=.981
  const w=2.27,h=2.53,d=.861
  const amber=id===0?0xd89a58:0xb29067
  t.box(0x714e37,x,base-.107,d*.49,w+.158,.269,d+.06)
  f.rect(amber,x,base+h/2,.132,w,h)
  f.rect(0x5c4235,x,base+.281,.164,w,.544)
  const stillLife=(u,y,v)=>{
    f.cylinder(0x69472f,u,y,v,.082,.211,.144)
    for(let i=0;i<7;i++){
      const a=i*turn/7
      f.bar(0x314329,[u,y+.22,v],[u+.21*Math.cos(a),y+.481+(i%3)*.116,v+.09*Math.sin(a)],.056,4)
    }
  }
  if(id===0){
    const colors=[0x4a2d23,0x765034,0xc18951,0x8e482f,0x3f5154,0x56522e,0x374443]
    for(let j=0;j<4;j++){
      const y=base+.5+j*.386
      f.box(0x482f22,x,y,.245,w*.902,.051,.193)
      for(let k=0;k<15;k++){
        const a=x+(k-7)*.122,height=.19+(k*13+j*3)%6*.026
        f.box(colors[(j*27+k*11)%7],a,y+.018+.5*height,.286,.107,height,.173)
        f.rect(0xb48965,a,y+.115,.375,.074,.02)
      }
    }
    stillLife(x+.56,base+.108,.644)
  }else{
    f.box(0x815341,x,base+.39,.296,w*.86,.881,.407)
    f.box(0x493124,x,base+.871,.344,w*.912,.062,.5)
    stillLife(x-.597,base+.906,.327)
    f.box(0x2d2726,x+.261,base+1.108,.311,.551,.412,.101)
    f.rect(0x938874,x+.261,base+1.108,.369,.502,.336)
  }
  for(const s of [-1,1]){
    t.box(0xc08557,x+s*w/2,base+h/2,d*.5,.087,h,d+.06)
    f.box(0x432d24,x+s*w/6,base+h/2,d,.046,h,.069)
    f.box(0x503428,x+s*w/2,base+h/2,d,.119,h,.11)
    const lamp=x+s*.451
    m.cylinder(0x382527,lamp,base+2.138,.513,.013,.441)
    f.cylinder(0x79502e,lamp,base+2.159,.513,.174,.148,.019)
    oval(f,0xffd69a,lamp,base+2.122,.517,.064,.073,.064)
  }
  f.box(0x5c4030,x,base+h-.364,d,w,.079,.087)
  f.box(0x543a2d,x,base+.096,d,w,.122,.092)
  f.box(0x725041,x,base+h+.032,d*.51,w+.21,.16,d+.122)
  glass.rect(0xb7af97,x,base+h/2,d+.031,w-.102,h-.154)
  t.box(0xc6aa88,x,base+h+.138,d*.526,w+.27,.14,d+.28)
  m.batch.quad(0x58372c,m.point(x-w*.56,base+h+.198,d+.223),m.point(x+w*.56,base+h+.198,d+.223),
    m.point(x+w*.56,base+h+.481,.124),m.point(x-w*.56,base+h+.481,.124))
}

// Long-distance detail is bounded to the coloured front faces of mouldings.
// Full pilasters, sills, steps and ironwork are restored before the nearest
// corner reaches the player, with the same window and roof profile.
class Relief extends Wall{
  box(c,u,y,d,w,h,depth){
    if(w<.13&&h<.21)return
    this.rect(c,u,y,d+depth*.5,w,h)
  }
  cylinder(c,u,y,d,r,h,t=r){this.rect(c,u,y+h*.5,d+Math.min(r,t),2*r,h)}
}

function elevationDistance(e,player){
  const x=player.x-e.x,z=player.z-e.z
  const t=Math.max(0,Math.min(e.length,x*e.dx+z*e.dz))
  return (x-t*e.dx)**2+(z-t*e.dz)**2
}

// №4 is a three-storey apartment building. The five storefront-width
// sections actually have slate-grey or cream brick and three roof colours.
// Keep the original two game doors and four entrances around the back.
function flats(e,beds,all,near){
  const front=.408,H=9.877,length=e.length
  const origin=e.point(0,front)
  const frame=(name,relief=true)=>{
    const Type=!near&&relief?Relief:Wall
    return new Type(all[name],origin.x,origin.z,e.angle)
  }
  const f=frame('brick',false),t=frame('stonework'),m=frame('metalwork'),g=frame('glass'),a=frame('amber')
  const doors=e.units.filter(v=>v.theme)
  let l=0
  for(const [i,[end,n,grey]] of [[15.816,4,true],[27.113,3,false],[45.843,4,true],[65.13,4,false],[length,4,true]].entries()){
    const W=end-l,C=(l+end)*.5,pitch=W/n,hue=grey?0x91939a:0xdfd2bf
    const glaze=grey?0x74757b:0xc9baa1,roof=i===2?0x337350:0x9b443d
    const {x,z}=e.point(C,front)
    const w=new Wall(all.plain,x,z,e.angle)
    // Render a real ridge over the full depth, including the back slope.
    slateRoof(w,W-.23,H+.152,roof,7.143,i===2?3.264:3.039,true)
    f.box(hue,C,H*.5,-front*.5,W+.022,H,front)
    t.box(0x986955,C,.296,-.043,W,.632,.316)
    t.box(ivory,C,.598,.034,W,.127,.234)
    t.box(ivory,C,H-.117,.063,W,.222,.229)
    const top=grey?.976:1.886
    if(grey){
      w.gable(0,H-.042,.103,5.547,1.42,3,glaze,ivory)
      w.ring(ivory,0,H+top*.423,.323,.187,0,9)
    }else{
      w.arch(hue,0,H-.064,.044,4.173,2.079,1.436,9)
      w.ring(ivory,0,H+.595,.093,2.093,1.934,12,0,Math.PI,.784)
      w.bay(0,H-.133,.128,1.876,1.324,ivory,glaze)
    }
    for(const k of [-1,1]){
      const u=C+k*(W*.5-.209)
      t.box(ivory,u,H*.5,.018,.349,H,.226)
      if(near){
        m.cylinder(0x72594d,u,H*.012,.192,.058,H-.1,.059,6)
        for(let j=1.2;j<H;j+=2.56)m.cylinder(0x503b38,u,j,.192,.082,.062,.088,6)
      }
    }
    if(i===2)for(const k of [-1,1]){
      w.box(0x817264,k*5.091,H+2.012,-3.331,1.36,2.089,1.013)
      w.box(0x373d36,k*5.091,H+3.073,-3.331,1.606,.134,1.251)
    }
    for(let j=0;j<n;j++){
      const u=l+pitch*(j+.5)
      const balconyBay=n===4&&(j===1||j===2)
      if(balconyBay)t.rect(ivory,u,H*.552,.023,1.876,H*.859)
      for(let row=0;row<3;row++){
        if(!row&&doors.some(d=>Math.abs(d.u-u)<2.211))continue
        const base=1.131+row*2.932-(balconyBay&&row?.224:0)
        const lit=(i*17+j*26+row*11)%7===0
        pane(lit?a:g,u,base,.077,1.522,balconyBay&&row?2.151:1.919,0,lit?2:(i+j+row)%2)
        if(!near)continue
        t.box(0xdac6a7,u,base-.036,.123,1.668,.147,.253)
        t.rect(0x8e8477,u,base-.153,.039,1.685,.099)
        if(balconyBay&&row){
          m.box(iron,u,base+.433,.318,1.643,.044,.055)
          m.box(iron,u,base+.082,.318,1.642,.044,.055)
          for(let k=-5;k<=5;k++)m.rect(iron,u+k*.146,base+.261,.314,.03,.379)
        }
      }
    }
    l=end
  }
  // Existing access points retain their world coordinates and IDs.
  const rock=frame('stonework',false),metalwork=frame('metalwork',false),wood=frame('plain',false)
  for(const d of doors){
    const u=d.u,offset=d.front-front
    t.rect(0x7d6554,u,2.093,.025,2.986,3.994)
    if(!near)t.bay(u,.796,.132,2.49,2.993,ivory,0x443336)
    if(!near)continue
    for(const item of [rock,metalwork,wood]){
      const o=e.point(u,d.front)
      item.x=o.x;item.z=o.z
    }
    staircase(rock,metalwork,wood,.93,4.21)
    const bed=beds[e.index][e.units.indexOf(d)]
    const rest=Math.max(0,bed-2.53)
    if(rest>.003)rock.box(0xa99c88,0,.011,bed-rest*.5,4.76,.054,rest)
    if(offset>0)t.box(0xb9a998,u,3.776,offset*.492,2.901,.211,offset+.186)
  }
}

function facade(e,unit,bed,all,near){
  // The mapped paths pass under the adjoining façades. Stop the solid
  // bays at their visible jambs. The café and openings use a separate mesh.
  unit=vergeFront(e,unit)
  if(!unit)return

  const {count,style,theme,u,width,front}=unit
  const {x,z}=e.point(u,front),H=e.index===0?10.04:e.index===1?14.34:e.index===2||e.index>=10?13.72:14.11
  const frames=Object.fromEntries(Object.entries(all).map(([id,b])=>{
    const Type=!near&&id!=='brick'?Relief:Wall
    return [id,new Type(b,x,z,e.angle)]
  }))
  const {brick:f,stonework:t,glass:g,metalwork:m,plain:p,lawn:l}=frames
  const wall=walls[style],trim=style===4?0xf8e2c6:chalk
  const south=e.index===10
  const floors=e.index===0||south?3:4,pitch=e.pitch,left=-width*.5
  const height=south?13.526:H+[.14,.31,.11,.52,.06,.37,.45,.68][style]
  const doorWidth=4.21
  const baseHeight=.93
  // Main volume, shadow of the pitched roof, raised stone base.
  f.box(wall,0,height*.5,-front*.5,width+.013,height,front)
  f.box(wall,0,(height+9.4)/2,-2.61,width,height-9.4,5.111)
  t.box(0x987e68,0,.454,-.038,width,.934,.269)
  t.box(0xc3ac91,0,.914,.016,width+.03,.128,.241)
  t.box(trim,0,height-.083,.087,width+.089,.27,.46)
  t.box(0x80624b,0,height+.075,.058,width+.093,.119,.497)
  t.box(chalk,0,height+.172,.11,width+.17,.171,.577)
  shadow(f,0,height-.817,.014,width,.637,wall,.29)
  shadow(f,0,.967,.01,width,.529,wall,.53,true)
  for(const s of [-1,1]){
    const side=s*(width*.5-.203)
    t.box(style===5?wall:trim,side,height*.5,.074,.294,height,.271)
    t.box(chalk,side,height-.271,.144,.51,.29,.386)
    t.box(sandstone,side,.664,.187,.412,.764,.239)
    if(near){
      const a=s*(width*.5-.315),b=a-s*.316
      f.batch.quad(wall,f.point(a,1,.028),f.point(a,height-.301,.028),f.point(b,height-.301,.028),f.point(b,1,.028),undefined,.52)
    }
    if(near&&(style===0||style===3||style===7)){
      for(let j=1.19;j<height-.4;j+=.62)t.rect(0xecd4b4,side,j,.222,.457,.172)
    }
  }
  const pitchY=(height-.874)/floors
  for(let row=0;row<floors;row++){
    const y=.87+row*pitchY
    if(row===1||row===floors-1||style===0||style===4){
      t.box(trim,0,y-.078,.056,width+.03,.167,.203)
      shadow(f,0,y-.494,.013,width,.31,wall,.62)
    }
    for(let j=0;j<count;j++){
      const a=left+pitch*(j+.5)
      const mid=j===(count-1)/2
      if(row===0&&theme&&mid)continue
      const top=row===floors-1
      const kind=south?(top?2:row===0?1:0):top?(style===2||style===5?2:style===3?0:1):row===0&&style!==0?3:style===6&&mid?1:0
      const w=pitch*.614,h=pitchY*(top?.794:.717)
      const sy=y+(top?.346:.451)
      if(south||style===1||style===5||style===6)t.rect(trim,a,y+pitchY*.5,.025,w+.109,pitchY)
      if(near&&!row&&mid&&((e.index===6&&style===4)||(e.index===5&&style===3)||(e.index===7&&style===3))){
        oriel(p,t,m,frames.reflection,a,e.index%2)
        continue
      }
      const variant=Math.abs(Math.sin(27.5*(u+j)+row*8.46+style*2.9))
      const lit=variant<.181
      if(south&&(top||!row)){
        t.arch(ivory,a,sy-.269,.054,w+.63,h+.484,w*.656,7)
        if(!row)t.box(chalk,a,sy+h+.086,.134,w+.628,.317,.352)
        if(top){
          for(const k of [-1,1])pane(lit?frames.amber:g,a+k*w*.261,sy,.116,w*.475,h*.948,kind,lit?2:0)
        }else pane(lit?frames.amber:g,a,sy,.116,w,h,kind,lit?2:1)
      }else pane(lit?frames.amber:g,a,sy,.116,w,h,kind,lit?2:variant<.46?0:variant<.827?1:3)
      if(!near)continue
      shadow(f,a,sy-.39,.055,w+.21,.34,wall,.32)
      if(row===1&&mid&&theme)shadow(f,a,sy-.692,.047,w+.79,.629,wall,.39)
      t.box(0xdac6a7,a,sy+.004,.14,w+.1,.146,.271)
      if(e.index!==1&&row>0&&(style===1||style===7||style===3)){
        for(const s of [-1,1]){
          t.box(0xf1dfc2,a+s*(w*.5-.081),sy+h*.47,.103,.097,h*.884,.116)
        }
      }
      if(kind===0)t.box(stone,a,sy+h,.088,w+.054,.111,.21)
      if(row===1&&!theme&&((style===0&&mid)||(style===2&&mid)||(style===4&&j%2===0)))balcony(m,a,sy+.061,w+.48)
      if(row===1&&theme&&mid)balcony(m,a,sy-.113,w+.76)
    }
  }
  if(south)southernGable(f,t,m,p,unit,height,wall,near)
  else roofline(f,t,m,p,style,width,height,count,wall,pitch)
  if(!near){
    if(theme)t.bay(0,.18,.237,2.38,3.54,stone,0x412d22)
    return
  }
  if(e.index===0)return
  if(planted(e,unit))grassStrip(l,t,0,width,bed,!!theme)
  if(theme){
    staircase(t,m,p,baseHeight,doorWidth)
    const rest=Math.max(0,bed-2.53)
    if(rest>.005)t.box(0xa99c88,0,.011,bed-rest*.5,4.76,.054,rest)
  }
  if(theme||style===6){
    for(const s of [-1,1]){
      const v=s*(width*.5-.419)
      m.cylinder(0x5d493c,v,.283,.24,.062,height-.23,.061,6)
      for(let j=1.4;j<height-.1;j+=2.76)m.cylinder(0x5a4130,v,j,.24,.079,.062,.079,6)
    }
  }
}

const allRows=[[0,1],[2,3,4],[5,6,7,8],[9,10]].map(indices=>indices.map(i=>elevations[i]))
const surfaceNames=['brick','stonework','glass','amber','reflection','metalwork','plain','lawn']
function createRows(rows,beds,near){
  const batches=Object.fromEntries(surfaceNames.map(k=>[k,new Batch()]))
  if(!near)batches.metalwork=batches.plain=batches.stonework
  for(const e of rows){
    if(e.index===1||e.index===2){schoolRow(e,batches,beds[e.index],near,pane);continue}
    if(e.index===0){coffeeHall(e,batches,near,pane);continue}
    if(e.index===9){flats(e,beds,batches,near);continue}
    for(let i=0;i<e.units.length;i++)facade(e,e.units[i],beds[e.index][i],batches,near)
  }
  const chunks={}
  for(const [id,b] of Object.entries(batches)){
    if(!near&&(id==='metalwork'||id==='plain'))continue
    if(!b.pos.length)continue
    const geometry=b.geometry()
    if(id==='brick')projectSurface({geometry},4.05)
    if(id==='stonework')projectSurface({geometry},3.26)
    if(id==='lawn')projectSurface({geometry},3.72)
    chunks[id]=geometry
  }
  return chunks
}
export function prepareQuay(beds){
  return allRows.map(rows=>Object.fromEntries(Object.entries(createRows(rows,beds,false)).map(([k,g])=>[k,packFacade(g)])))
}
export function bruges(_,world,group,clocks,prepared){
  if(!world.sites.square)return
  const glass=windowMaterial()
  const amber=glass.clone()
  amber.emissiveMap=glass.map
  const mats={brick:wallMaterial('brick'),stonework:wallMaterial('stone'),glass,amber,reflection:
    new T.MeshPhongMaterial({transparent:true,opacity:.21,depthWrite:false,vertexColors:true,
      specular:0x696662,shininess:21,side:T.DoubleSide}),
    metalwork:castIron(),plain:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),lawn:garden()}
  const glowing=[]
  const beds=verges(world)
  const sections=allRows.map((rows,i)=>({rows,cached:prepared?.[i]}))
  function build(section,near){
    const target=new T.Group()
    const amount=target.userData.coverage={value:1}
    group.add(target)
    const baked=!near&&section.cached
    const chunks=baked||createRows(section.rows,beds,near)
    for(const [id,g] of Object.entries(chunks)){
      const mat=coverage(mats[id].clone(),amount,!near)
      if(id==='amber')glowing.push(mat)
      const mesh=baked?restoreFacade(g,mat,false):new T.Mesh(g,mat)
      mesh.castShadow=near&&(id==='brick'||id==='metalwork'||id==='stonework')
      mesh.receiveShadow=true
      target.add(mesh)
      mesh.userData.ownMaterial=true
    }
    if(!near)section.cached=null
    return target
  }
  return (minutes,t,player,coverage=1)=>{
    const glow=Math.min(1,Math.max(0,(minutes-850)/128,(481-minutes)/101))
    for(const section of sections){
      let nearest=Infinity
      for(const row of section.rows)nearest=Math.min(nearest,elevationDistance(row,player))
      const mix=approach(Math.sqrt(nearest),47,73)
      if(mix<1&&!section.high)section.high=build(section,true)
      if(mix>0&&!section.low)section.low=build(section,false)
      if(section.low){
        section.low.visible=mix>0
        section.low.userData.coverage.value=mix*coverage
      }
      if(section.high){
        section.high.visible=mix<1
        section.high.userData.coverage.value=(1-mix)*coverage
      }
    }
    for(const mat of glowing)mat.emissive.setRGB(.91*glow,.596*glow,.35*glow)
  }
}
