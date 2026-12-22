import {Wall} from './masonry.js'
import {venueWall,caption,steps} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9dc,panel=0xf5f2e9,trim=0x706c64,brown=0x7d4638,rust=0xa25339
const frames=[0xefece0,0xecebe0,0x92745b,0xf1efe4,0xd1cdc3,0x64514a]
const sills=[0x916a4f,0xebe8de,0xd3d2c9,0xeeeae4,0xe3ddcf,0xcfcfc9,0xe1dfd3,0xf5efe4]

// These are inset loggias. A narrow, varied second skin runs just
// outside the panel line, with a distinct sill under each glazed bay.
function loggia(w,v,face,u,y,width,h,seed){
  const color=sills[seed%8],f=frames[seed%6],glass=h-1.11
  const gap=seed%10===1
  const d=gap?.036:.174
  w.rect(color,u,y+.523,.136,width-.053,.985)
  w.rect(0x958e83,u,y+.062,.146,width,.092)
  face(v,20+seed%10,gap?0x68554d:0xf8f8ef,u,y+1.01+glass*.5,d,width-.145,glass,1,seed)
  if(!w.detail)return
  w.box(0xc3bdb2,u,y+.061,.119,width+.013,.112,.274)
  w.box(0xece8dc,u,y+.982,.133,width+.008,.055,.246)
  if(gap){
    w.rect(0x795442,u,y+.611,.163,width-.17,.597)
    w.rect(0x574f44,u,y+1.124,.197,width,.057)
    return
  }
  for(const k of [-2,-1,0,1,2])
    w.rect(f,u+k*(width-.16)/4,y+1.005+glass*.5,.189,.046,glass+.054)
  if(seed%3===0)w.rect(f,u,y+h-.412,.196,width-.12,.039)
  if(seed%7===1)w.rect(0xb1a59a,u,y+.714,.165,width-.105,.055)
  if(seed%23===9){
    w.box(0xdcd9d0,u+.829,y+.52,.312,.768,.456,.307)
    w.ring(0x838987,u+.733,y+.52,.473,.168,.03,10)
  }
}

function flat(w,v,face,u,y,width,height,seed,depth=.065){
  face(v,20+seed%10,0xebe9dd,u,y,depth,width,height,1,seed)
  if(!w.detail)return
  w.rect(0x7f796e,u,y,depth-.024,width+.208,height+.178)
  w.rect(frames[seed%6],u,y,depth-.01,width+.139,height+.116)
  w.rect(ivory,u+width*.112,y,depth+.017,.056,height)
  w.box(0xb8b3a5,u,y-height*.5-.036,depth+.047,width+.209,.053,.165)
}

const party={23581:[0,1,2],23582:[3],23583:[1,2]}
const above={529:[],23567:[],23576:[],23577:[],23571:[1],23572:[3],23573:[],23578:[2,3,4,5],23579:[1],23580:[2]}
function tower(w,v,face,b,i,L){
  const porches=b.porches.filter(p=>p.i===i)
  const podium=above[b.id].includes(i),blind=i===0&&b.id===23579||b.id===23580&&i===3
  const street5=b.id===23567&&i===2
  const grid=[],base=podium?(b.eshkininaHome76?6.79:5.985):3.665,pitch=(b.h-base-.42)/8
  const fill=(a,z)=>{
    const count=Math.floor((z-a+1.36)/3.128)
    for(let n=0;n<count;n++)grid.push({u:a+(n+.5)*(z-a)/count,width:(z-a)/count})
  }
  let end=0
  for(const p of porches){
    fill(end,p.u-1.463)
    grid.push({u:p.u,width:2.926,stair:true})
    end=p.u+1.463
  }
  fill(end,L)
  // A continuous backing also seals short corners between modules.
  w.rect(0xd0cec6,L/2,b.h*.5,-.016,L,b.h)
  w.rect(street5||b.eshkinina77==='5А'?0x985442:0x746d65,L/2,.424,.012,L,1.036)
  for(const [j,{u,width,stair}]of grid.entries()){
    const mask=b.id===23579&&i===3&&u>57&&u<67
    const glazed=street5?[0,1,4,5,8,9,10,12,13,14].includes(j):
      b.eshkinina76&&b.id===23579&&i===0?j>=2:!mask&&!blind&&!stair&&width>2.65&&(podium?j%5!==0:j%6===2||j%6===3)
    const cap=(u-width*.5)
    if(!podium){
      face(v,2,0xdfdacf,u,base*.5+.435,.006,width-.018,base-.806)
      if(street5&&glazed){
        // The street side has a brick-red base and enclosed balconies
        // down to the ground floor, unlike the courtyard stair bays.
        loggia(w,v,face,u,.886,width,base-.886,residenceSeed(b.id,i,j,0))
        w.box(0xada293,u,.521,.063,width-.09,.354,.165)
      }else if(!stair&&!mask&&!blind&&width>=2.451)
        flat(w,v,face,u,2.184,1.63,1.464,residenceSeed(b.id,i,j,0))
    }
    for(let k=0;k<8;k++){
      const y=base+k*pitch,seed=residenceSeed(b.id,i,j,k+1)
      face(v,2,panel,u,y+pitch*.5,.004,width-.022,pitch-.027)
      if(mask)continue
      if(glazed)loggia(w,v,face,u,y,width,pitch,seed)
      else if(width>1.82&&(!blind||j===1||j===grid.length-2)){
        const height=stair?1.09:1.415
        flat(w,v,face,u,y+pitch*(stair?.385:.535),Math.min(width-.563,stair?1.303:1.741),height,seed)
      }
    }
    if(w.detail){
      w.rect(0x969088,cap,b.h*.5,.014,.032,b.h-.18)
      if(glazed)w.box(0xb8b3a7,cap+.034,(b.h+base)*.5,.117,.086,b.h-base,.262)
      if(stair){
        w.cylinder(0x8e8a82,cap+.085,.08,.173,.047,b.h-.237,.047,6)
        for(let level=0;level<9;level++)w.rect(trim,cap+.081,level*pitch+2.361,.224,.117,.059)
      }
    }
  }
  w.rect(0xc6c0b3,L*.5,b.h-.214,.014,L,.446)
  w.box(0x757777,L*.5,b.h-.036,.052,L+.054,.103,.176)
  if(w.detail)for(let k=0;k<8;k++)
    w.rect(0x857f77,L*.5,base+k*pitch,.024,L,.043)
}

function ribbed(w,L,h,white=false){
  const c=white?0xe7e3d8:0x777671
  w.rect(c,L*.5,h-.624,.068,L,1.263)
  if(!white&&w.detail)for(let n=0;n<11;n++)
    w.rect(0x9a9891,L*.5,h-1.132+n*.105,.078,L,.043)
  w.box(0x706b64,L*.5,h-.073,.084,L+.03,.122,.241)
  w.box(white?ivory:0x52534e,L*.5,h-1.253,.085,L+.026,.094,.243)
}

// Passage walls are in permanent shade except for the first metre
// under each outer edge. Match the red skirting along the driveway.
function reveal(w,b,i,L){
  const outside=b.levels===1,high=b.id===23579||b.id===23582||
    b.id===23578&&i===1||b.id===23581&&i===3
  const road=!high
  const darkLeft=b.id===23583||b.id===23579||b.id===23578&&i===6||b.id===23581&&i===3
  if(!outside)w.rect(panel,L*.5,b.h*.5,0,L,b.h)
  // Rotate each quad so its two shaded vertices face the deepest part.
  const strip=(color,y0,y1,d)=>{
    const a=w.point(0,y0,d),b=w.point(L,y0,d),c=w.point(L,y1,d),e=w.point(0,y1,d)
    if(darkLeft)w.batch.quad(color,e,a,b,c,undefined,.226)
    else w.batch.quad(color,b,c,e,a,undefined,.226)
  }
  strip(0xd0cdbc,-.006,3.8,.006)
  if(road)strip(0x834739,-.012,1.219,.013)
  strip(0x837b70,3.682,3.798,.011)
  if(w.detail){
    w.rect(0x797267,L*.5,high?1.115:.079,.019,L,.089)
    if(road)w.rect(0xa6a198,L*.5,1.231,.019,L,.036)
  }
}

function wing(w,v,face,b,i,L){
  const light=b.id===23581&&i===5
  const shop=b.id===23582&&i===1,front=b.id===23581&&i===4
  const row=b.doors.map(d=>d.eshkinina76||d.eshkininaShops75).filter(t=>t?.i===i)
  const n=Math.max(1,Math.round(L/2.746)),pitch=L/n
  const h=b.h
  w.rect(brown,L*.5,.8,.007,L,1.808)
  w.rect(light||front?0x6a6056:0x944c39,L*.5,.539,.021,L,1.149)
  w.rect(shop?0xebdfd6:ivory,L*.5,(h+1.565)*.5,.005,L,h-1.564)
  for(let j=0;j<n;j++){
    const u=pitch*(j+.5)
    if(row.some(t=>Math.abs(t.u-u)<(t.key==='south'||t.key==='west'?3.431:1.821))||shop&&Math.abs(u-36.786)<1.78)continue
    if(light&&j>=n-6&&j<n-3||front&&j%6>=2)
      w.rect(rust,u,2.893,.019,pitch+.009,2.718)
    const narrow=j%6===0||light&&j>=n-3||shop&&u>37.4&&j%3===0
    const width=narrow?1.004:1.606
    if(pitch<width+.19)continue
    w.rect(0x716b60,u,3.123,.033,width+.202,2.211)
    w.rect(ivory,u,3.123,.047,width+.108,2.139)
    const seed=residenceSeed(b.id,i,j,0)
    face(v,20+seed%10,0xebedea,u,3.123,.061,width,2.044,1,seed)
    if(w.detail){
      w.rect(0xf5f2ea,u,3.69,.079,width,.058)
      if(!narrow)w.rect(0xf5f2ea,u+.135,3.123,.078,.051,2.053)
      w.box(0xbab9ad,u,2.058,.092,width+.221,.053,.199)
    }
  }
  ribbed(w,L,h,light||front)
  if(shop&&w.detail){
    for(const u of [3.53,12.05,15.92,21.04,31.76,35.37]){
      w.box(0xddd8cc,u,4.291,.216,.773,.449,.393)
      w.rect(0x99978c,u-.071,4.306,.419,.377,.342)
    }
  }
}

function passage(w,site){
  for(const f of site.flights){
    const s=entryFrame(w.g,f,w.detail)
    steps(s,0,f,false,0xbeb9ac)
    const size=f.depth-f.start+.825,mid=f.depth-size*.5
    for(const k of [-1,1]){
      s.box(rust,k*(f.half+.111),.74,mid,.228,1.524,size)
      s.box(0x938a7f,k*(f.half+.111),1.515,mid,.249,.078,size+.06)
      if(w.detail)for(let y=.12;y<1.46;y+=.114)
        s.rect(0xc68a6e,k*(f.half+.111),y,f.depth+.012,.226,.016)
    }
  }
  if(!w.detail)return
  const p=site.flights[0]
  const frame=entryFrame(w.g,p,w.detail),edge=p.start-.825
  caption(frame,0,5.249,edge+.198,2.408,.812,'ВХОД  ↓','#a33522','#ffefc2')
}

export function eshkininaWall75(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length
  const bore=b.id===23576&&i===1||b.id===23577&&i===4||
    b.id===23571&&(i===0||i===4)||b.id===23572&&i===4||b.id===23573&&i===2||
    b.id===23578&&(i===1||i===6)||b.id===23579&&i===2||b.id===23580&&i===1||
    b.id===23581&&(i===3||i===6)||b.id===23582&&i===2||b.id===23583&&i===3
  if(bore)return reveal(w,b,i,L)
  if(party[b.id]?.includes(i)){
    w.rect(0xd2cfc0,L*.5,b.h*.5,0,L,b.h)
    if(b.levels===1)w.rect(brown,L*.5,.674,.009,L,1.423)
    return
  }
  if(b.levels===9)return tower(w,v,face,b,i,L)
  wing(w,v,face,b,i,L)
  if(b.id===23582&&i===1&&g.world.sites.eshkinina75?.stair)westEntrance(g,g.world.sites.eshkinina75,detail)
  if(b.id===23581&&i===4&&g.world.sites.eshkinina75?.flights)passage(w,g.world.sites.eshkinina75)
}

const signs={
  consult:['ЖЕНСКАЯ КОНСУЛЬТАЦИЯ','#7f2827',3.13],
  estate:['САМОЛЕТ ПЛЮС','#1578bb',4.39],
  notary:['НОТАРИУС','#992822',4.944],
  plus:['АПТЕКАПЛЮС','#123971',5.792],
  ozon:['OZON','#2470c3',2.4],
  wb:['WILDBERRIES','#464243',5.379]
}
export function eshkininaEntry75(g,p){
  const w=entryFrame(g,p,true),key=p.eshkininaShops75?.key
  const s=p.stairs||g.world.steps(p.x+.956*p.nx,p.z+.956*p.nz)
  const h=s?.height||0
  if(s)steps(w,0,s,!!key||s.count>=4,0xb1afa6,0x767875)
  if(key){
    const consult=key==='consult',tint=consult?0x9c553e:key==='estate'?0x2676a3:ivory
    w.box(0x595856,0,h+1.148,.111,1.728,2.34,.182)
    w.rect(tint,0,h+1.142,.214,1.624,2.291)
    w.rect(0x46525b,0,h+1.469,.226,1.49,1.376)
    w.rect(tint,.094,h+1.162,.239,.069,2.194)
    w.box(0xd4d0c7,.206,h+1.063,.249,.053,.461,.106)
    const [label,bg,width]=signs[key]
    if(key==='notary'){
      w.rect(0x536166,0,h+1.178,.269,1.354,2.142)
      w.rect(ivory,.471,h+1.119,.281,.067,2.132)
      for(const k of [-1,1])caption(w,k*1.092,h+1.591,.133,.384,.393,'А. В. БУСЫГИН','#7c2524','#f4e3ba')
    }
    if(consult){
      caption(w,0,h+2.592,.143,2.153,.35,label,bg,'#fff0c3')
      caption(w,1.281,h+1.311,.123,.605,.467,'№ 1','#af903f','#fffde8')
      for(const k of [-1,1]){
        w.box(rust,k*(s.half+.092),.78,s.start*.5,.219,1.582,s.start+.013)
        w.box(trim,k*(s.half+.092),1.581,s.start*.5,.241,.077,s.start+.058)
      }
    }else{
      caption(w,0,5.362,.143,width,.851,label,bg,'#fffaf1')
      if(key==='plus'){
        caption(w,1.827,h+1.535,.135,1.529,.412,'WB  МЫ ОТКРЫЛИСЬ','#7d2982','#fff6fa')
        caption(w,-1.34,h+1.208,.133,.547,.71,'8–20','#195184','#fff')
      }
    }
    return
  }
  if(p.number77==='5А'&&p.stairNo===2){
    // Light pink wall panels around the central bay facing the street.
    w.rect(0xcd9888,0,h+1.194,.047,4.259,2.411)
    for(const k of [-1,1])w.rect(0xf1dfce,k*1.829,h+1.195,.078,.152,2.385)
    w.box(0x8e8782,0,h+2.446,.725,4.408,.161,1.547)
  }
  w.box(0x3c3934,0,h+1.047,.106,1.626,2.132,.182)
  w.rect(0x5b625e,0,h+1.042,.214,1.46,2.065)
  w.rect(0x302d28,.293,h+1.041,.228,.029,2.053)
  w.box(0xb4bbb5,.175,h+.971,.244,.055,.345,.069)
  w.rect(0x222321,.491,h+1.295,.244,.18,.343)
  w.rect(0x9ea69f,.49,h+1.379,.25,.115,.089)
  if(p.number77!=='5А'||p.stairNo!==2)w.box(0x908e88,0,h+2.314,.682,2.522,.143,1.472)
  for(const k of [-1,1])w.bar(trim,[1.106*k,h+2.205,1.281],[1.106*k,h+1.819,.068],.055)
  caption(w,-.466,h+1.745,.244,.453,.284,String(p.stairNo),'#234476','#fffef7')
  if(p.stairNo===1||p.stairNo===7)caption(w,-1.116,h+1.488,.1,.521,.364,p.number77||(p.suburb==='eshkininaHome76'?'6':'3'),'#2e4a6b','#fffdf0')
}

function westEntrance(g,{stair,ramp},detail){
  const w=entryFrame(g,stair,detail),r=entryFrame(g,ramp,detail)
  steps(w,0,stair,false,0xb7b2a1)
  w.rect(0x696b66,0,2.128,.128,1.19,2.244)
  w.rect(0x28343b,0,2.516,.134,.33,.673)
  w.rect(ivory,0,3.485,.092,1.217,.423)
  w.rect(0x505857,0,3.487,.11,1.126,.354)
  w.box(0xaaaa9f,.451,2.036,.176,.037,.276,.09)
  const {depth,half,height}=ramp
  const a=r.point(-half,height,.002),b=r.point(half,height,.002)
  const c=r.point(half,0,depth),d=r.point(-half,0,depth)
  r.batch.quad(0xbbb5a8,a,d,c,b)
  r.batch.quad(0x975744,a,r.point(-half,-.018,.002),r.point(-half,-.018,depth),d)
  if(!detail)return
  for(const y of [.501,.917]){
    r.bar(brown,[-half,height+y,.025],[-half,y,depth-.025],.035)
    w.bar(trim,[stair.half,y+height,stair.start],[stair.half,y,stair.depth],.034)
  }
  for(const i of [0,1,2,3,4,5,6]){
    const v=depth*i/6
    r.bar(brown,[-half,height*(1-i/6),v],[-half,height*(1-i/6)+.917,v],.037)
  }
  for(const i of [0,1])w.bar(trim,[stair.half,height*(1-i),i?stair.depth:stair.start],
    [stair.half,height*(1-i)+.917,i?stair.depth:stair.start],.037)
}
