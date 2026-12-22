import {face,side,officeGlass} from './academic-base.js'
import {caption,venueWall} from './venue-parts.js'
import {panel} from './retail-base.js'
import {residenceSeed} from './home-lights.js'
import {horizonRoof} from './horizon-roofs.js'
import {edge} from '../geo/blocks.js'

const ivory=0xeee8da,stone=0xbeb9a8,cream=0xffefc7,red=0xae492a,slate=0x554f49
const sashTint=[0xb2aaa0,0x90989b,0xf8f8f6,0xc5c2ae,0xe5e4d7,0x90979b,0xcbbfa6,0xe1e9df]
const railTint=[0xe6e1d5,0xeae3d9,0xc6b79f,0xe3dbcd,0xbfb8ab,0xe5e5de,0xe4e1d3]
const shipBody=0xf5eddb,grey=0xada08b,steel=0x49433e
const levels=b=>b.sombathei==='ship'?9:b.levels
const curved=(b,i)=>b.id===6265?i>=13&&i<=20:i>=10&&i<=17
function doorPositions(w){
  const e=w.edge,positions=[]
  for(const p of w.b.porches){
    if(e.nx*p.nx+e.nz*p.nz<.96)continue
    const u=(p.x-e.x)*e.nz-(p.z-e.z)*e.nx
    if(u<0||u>w.len||Math.abs((p.x-e.x)*e.nx+(p.z-e.z)*e.nz)>.27)continue
    positions.push(u)
  }
  return positions
}
function porch(w,u,body){
  const color=body?0xa64c34:0xbda577
  w.box(color,u,1.31,-.069,4.658,2.638,.347)
  face(w,color,u,1.34,.117,4.62,2.614,3,.841)
  w.box(0x706456,u,2.68,.514,4.882,.144,1.48)
  w.box(0xa6a198,u,2.697,1.251,4.963,.069,.061)
  for(const k of [-1,1])w.rect(0x653f33,u+2.118*k,1.287,.138,.047,2.583)
  w.rect(0xf8e8d2,u,2.467,.187,.325,.094)
  w.box(0x695447,u+1.328,1.366,.155,.552,.724,.045)
  w.rect(0xdacdb1,u+1.328,1.366,.18,.51,.671)
  for(let i=0;i<3;i++)w.rect(i===2?0xa5bcaf:0xfff1d8,u+1.188+i*.133,1.446,.186,.126,.31)
}
// Groups retain the dimensions and rhythms of sections, not a random
// scattering of identical balconies. Slabs are modelled once per stack.
// The irregular tint and the illuminated rooms stay put at both distances.
function loggia(w,i,u,width,offset,first,step,rows,scheme,j,omitBase=false){
  const {detail,b}=w
  const patterned=scheme==='yellow',tower=scheme==='tower'
  const start=omitBase?1:0,cap=first+step*rows
  const bottom=first+step*start
  const arm=offset-.023
  w.box(tower?0x622b23:0x62584b,u,(bottom+cap)*.5,arm*.493,width,cap-bottom,arm)
  const openTone=tower?0x753a20:0x8e816b
  const glazing=step*(tower?.606:scheme==='grey'?.521:.558)
  const parapet=step-glazing
  for(let n=start;n<rows;n++){
    const seed=residenceSeed(b.id,i,j,n),y=first+step*n
    const rail=tower?ivory:scheme==='grey'?0xb3a38b:railTint[seed%7]
    const open=seed%27===4||(tower&&seed%9===1)
    if(open&&detail){
      face(w,openTone,u,y+parapet+glazing*.5,offset-.012,width,glazing,0,.643)
      for(const k of [-1,1]){
        face(w,sashTint[(seed+k)&7],u+k*width*.258,y+parapet+glazing*.392,offset+.006,
          width*.224,glazing*.835,21+((seed+k)%8),.54,seed)
      }
    }else{
      const bias=scheme==='grey'?.792:.883
      face(w,sashTint[seed&7],u,y+parapet+glazing*.5,offset,width-.094,glazing,30+seed%10,bias,seed)
    }
    const tone=tower||patterned?6:3
    face(w,rail,u,y+parapet*.5,offset+.037,width-.023,parapet,tone,.932)
    if(patterned){
      // Alternating relief panels carry a split triangle at each module.
      const l=u-width*.483,r=u+width*.483,d=offset+.058
      const y0=y+.042,y1=y+parapet-.054
      const up=((j+n)&1)===1
      const point=w.point(u,up?y1:y0,d)
      w.batch.quad(seed%4===0?0xc99c42:0xe9ae2f,
        w.point(l,up?y0:y1,d),w.point(r,up?y0:y1,d),point,point)
    }
    if(!detail)continue
    w.rect(0x635749,u,y+parapet,offset+.062,width,.059)
    if(tower||width>5.768)w.rect(0x928571,u,y+parapet*.498,offset+.065,.039,parapet*.96)
    if(open||seed%21===0){
      const a=u+width*(seed%3-1)*.243
      w.box(open?0x6d4229:0xcfcebd,a,y+parapet+.198,offset+.117,open?1.045:.784,open?.38:.501,.272)
      if(!open)w.ring(0x6d756d,a+.101,y+parapet+.211,offset+.257,.175,0,9)
      else for(const z of [-.333,.074,.318])w.ring(0x536242,a+z,y+parapet+.45,offset+.139,.155,0,7)
    }
  }
  // Returns on the two sides cast a physical shadow over the lower slab.
  for(const k of [-1,1]){
    w.box(tower?red:stone,u+k*(width*.5-.056),(cap+bottom)*.5,(offset+.105)*.5,
      tower?.212:.102,cap-bottom,offset+.134)
  }
  if(detail)w.box(slate,u,cap+.034,offset*.581,width+.103,.091,offset+.261)
}
function sashColumn(w,i,j,u,width,base,step,n,body=false){
  for(let k=0;k<n;k++){
    const seed=residenceSeed(w.b.id,i,j,k)
    face(w,sashTint[seed&7],u,base+(k+.567)*step,.048,width,step*.51,20+seed%10,.863,seed)
    if(w.detail&&k<4){
      w.rect(body?0x8b8170:0x675441,u,base+(k+.31)*step,.073,width+.183,.077)
      if(seed%8===1){
        w.box(0xc8c3ad,u,base+(k+.192)*step,.196,.864,.513,.351)
        w.ring(0x6d716c,u+.129,base+(k+.192)*step,.376,.189,0,8)
      }
    }
  }
}
function cornice(w,i,panel){
  const {b,detail,len}=w,h=b.h
  const top=panel?h-1.752:h-.94
  w.rect(panel?0x615549:0xa8a092,len*.5,top-.076,.065,len,.17)
  if(panel){
    const count=Math.max(1,Math.round(len/3.129))
    for(let j=0;j<count;j++){
      const u=len*(j+.5)/count,width=len/count
      face(w,j%6===0?0xb7a58d:0xc2b59f,u,top+.866,.116,width-.036,1.752,2,.847)
      if(detail)w.rect(0x675a50,u,top+.726,.146,.114,.118)
    }
  }else{
    w.box(stone,len*.5,h+.614,0,len,.39,.148)
    const count=Math.max(1,Math.round(len/3.36))
    for(let j=0;j<count;j++){
      const u=len*j/count
      if(detail)w.box(j%5===1?0x746e5f:0xb6b0a1,u,h+.408,0,.115,1.077,.753)
      else w.rect(0xa79e8a,u,h+.408,0,.143,1.067)
    }
    if(i===3&&len>21&&detail){
      const a=len*.82
      w.cylinder(steel,a,h,-1.47,.038,3.719,.03,5)
      w.box(slate,a,h+3.517,-1.47,1.893,.044,.051)
      for(const k of [-.65,-.43,-.11,.45])w.box(slate,a+k,h+3.528,-1.47,.034,.033,.554)
    }
  }
  w.box(0x625d54,len*.5,h+.032,0,len+.012,.064,.352)
}
function housing(w,i){
  const {b,len,detail}=w
  const ship=b.sombathei==='ship',h=b.h,base=ship?.429:.583,stories=levels(b)
  const cap=ship?h-.997:h-1.79,step=(cap-base)/stories
  const wall=ship?shipBody:grey,entries=doorPositions(w)
  const blank=(!ship&&len<18),rear=entries.length>0
  face(w,wall,len*.5,h*.5-.089,0,len+.015,h+.179,3,.935)
  face(w,ship?0xb46a56:0x915c43,len*.5,base*.483,.029,len,base+.233,0,.872)
  if(len<.38)return
  cornice(w,i,!ship)
  if(len<6.35)return
  for(let j=1;j<=stories;j++){
    w.rect(ship?0xaea697:0x8d7f6d,len*.5,base+j*step,.026,len,.047)
  }
  if(detail){
    const grid=Math.max(1,Math.round(len/(ship?5.84:3.24)))
    for(let j=1;j<grid;j++)w.rect(ship?0xbfb5a0:0x95836b,j*len/grid,cap*.49,.026,.046,cap*.97)
  }
  if(blank){
    for(let j=0;j<stories;j++){
      w.rect(0x877862,len*.5,base+step*(j+.5),.041,1.9,step*.8)
    }
    return
  }
  if(ship&&len<15.2){
    for(let j=0;j<2;j++)loggia(w,i,len*(.25+.5*j),len*.45,.366,base,step,stories,'side',j)
    return
  }
  const modules=entries.length||Math.max(1,Math.round(len/24.58))
  const pitch=len/modules
  const three=b.id===550||b.id===551
  const striped=!ship&&!rear&&!three
  const scheme=ship?'white':striped||rear&&(three||b.id===48||b.id===49)?'yellow':'grey'
  for(let j=0;j<modules;j++){
    const start=j*pitch,mid=start+pitch*.5
    if(rear&&scheme==='grey'){
      const width=pitch*.281
      for(let k=-1;k<=1;k++)loggia(w,i,mid+width*k,width,.456,base,step,stories,scheme,3*j+k+1,k===0)
      sashColumn(w,i,j*5,mid+pitch*.459,1.188,base,step,stories)
    }else if(rear){
      const width=pitch*(ship?.269:three?.301:.264)
      for(const k of [-1,1]){
        const u=mid+pitch*k*(ship?.351:.348)
        loggia(w,i,u,width,.392,base,step,stories,scheme,2*j+(k>0?1:0))
      }
      if(ship){
        for(const k of [-1,1]){
          const u=mid+k*pitch*.129
          for(let floor=1;floor<stories;floor++){
            const seed=residenceSeed(b.id,i,j*2+(k>0?1:0),floor)
            face(w,sashTint[seed&7],u,base+step*floor+(k<0?.12:.555)*step,.063,
              Math.min(1.37,pitch*.061),.813,24,.84,seed)
          }
          sashColumn(w,i,j*7+(k>0?1:0),mid+k*pitch*.05,pitch*.057,base+step,step,stories-1,true)
        }
      }else{
        for(const k of [-1,1]){
          sashColumn(w,i,j*7+(k>0?1:0),mid+k*pitch*.123,pitch*.057,base+step,step,stories-1)
        }
      }
    }else if(ship){
      for(const k of [-1,1]){
        loggia(w,i,mid+pitch*k*.28,pitch*.299,.363,base,step,stories,scheme,2*j+(k>0?1:0))
        for(const q of [.061,.468]){
          sashColumn(w,i,j*8+(k>0?2:0)+(q>.1?1:0),mid+k*pitch*q,Math.min(pitch*.076,1.801),base,step,stories,true)
        }
      }
    }else{
      const width=pitch*(striped?.236:.283)
      for(let k=-1;k<=1;k++)loggia(w,i,mid+width*k,width,.491,base,step,stories,scheme,3*j+k+1)
      if(striped){
        for(let k=-1;k<=1;k+=2)sashColumn(w,i,j*4+k,mid+k*pitch*.429,1.171,base,step,stories)
      }else sashColumn(w,i,j*4,mid+pitch*.463,1.126,base,step,stories)
    }
    if(detail&&ship){
      w.cylinder(0x834e3a,start+.1,0,.302,.073,h-.21,.073,6)
      w.box(0x856353,start+.1,h-.217,.148,.166,.177,.339)
    }
  }
  if(!detail)return
  for(const u of entries)porch(w,u,ship)
  if(i===3&&b.id===527){
    caption(w,len-3.764,3.006,.095,6.014,.365,'ЛЕНИНСКИЙ  ПР-Т 22','#ded5c0','#393433')
  }
}
function passage(g,b,s,detail){
  const {p,base,h}=s
  g.use('plain').horizontal(0x615d56,s,base)
  g.use('plain').horizontal(0x696159,s,h)
  for(let i=0;i<p.length/2;i++){
    const w=side(g,b,detail,p,i),len=w.len
    face(w,grey,len*.5,(base+h)*.5,.008,len,h-base,2,.881)
    if(len>5){
      if(detail)w.box(0x65594e,len*.5,base+.056,0,len,.157,.207)
    }else{
      const baseTrim=Math.max(.083,len-.105)
      w.box(0x807665,len*.5,base+.079,.006,len,.226,.399)
      for(let j=0;j<b.levels-1;j++){
        w.rect(0x93806a,len*.5,base+2.87*j+.049,.035,baseTrim,.045)
      }
      if(detail&&len>1.3)w.rect(0xffecc8,len*.5,base+.264,.09,.38,.137)
    }
  }
}
function commercial(w,base,corner){
  const {len}=w
  face(w,corner?0x8a624c:0xa99c86,len*.5,base*.5-.089,0,len,base+.178,6,.808)
  if(len<1.46)return
  const count=Math.max(1,Math.round(len/2.278)),span=len/count
  for(let j=0;j<count;j++){
    const u=(j+.5)*span,shade=(w.b.id+j)&1?0x9aaca9:0x817e70
    const pickUp=w.b.id===6265||w.b.id===6264||w.b.id===3222||w.b.id===20088
    panel(w,(pickUp?8:16)+(j*3+w.b.id)%8,u,1.696,.044,span-.076,2.683,shade,.838)
    w.rect(steel,u,3.374,.073,span,.097)
    w.rect(steel,u-span*.5,1.912,.073,.106,3.514)
    if(w.detail){
      w.rect(steel,u+.117,1.631,.065,.044,2.668)
      w.rect(0x48322a,u,2.478,.083,span,.065)
    }
  }
  w.box(0x49332a,len*.5,.204,.014,len,.444,.196)
  w.box(corner?0xb49b77:0x726f61,len*.5,base-.17,.003,len,.348,.283)
}
function stores(w,i){
  const {len,b,detail}=w
  const front=i>=1&&i<=11
  if(!front){
    face(w,0xb1a490,len*.5,b.h*.5-.083,0,len,b.h+.166,2,.872)
    return
  }
  commercial(w,4.28,true)
  const top=8.343,count=Math.max(1,Math.round(len/2.019))
  face(w,0x4c403b,len*.5,(top+4.28)*.5,0,len,top-4.28,5,.64)
  for(let j=0;j<count;j++){
    const u=(j+.5)*len/count
    officeGlass(w,8+(i+j)%8,u,6.234,.053,len/count-.068,4.128,0x829698,.821)
    if(detail)w.rect(steel,u,6.246,.077,.046,3.999)
  }
  w.rect(steel,len*.5,6.272,.088,len,.065)
  w.box(cream,len*.5,9.122,0,len,1.551,.443)
  face(w,0xffebc3,len*.5,9.12,.226,len,1.498,3,.923)
  w.box(ivory,len*.5,4.006,.029,len,.405,.38)
  w.box(0x645441,len*.5,9.886,.033,len,.089,.455)
  if(i>=4&&i<=7){
    const c=0xffedd2
    w.box(c,len*.5,4.073,.164,len,.517,.462)
    w.box(c,len*.5,9.246,.163,len,1.291,.454)
    if(i===6&&detail){
      caption(w,len*.501,4.114,.401,4.286,.47,'ШОКТА','#f3e7d4','#1f468e')
    }
    for(const k of [.25,.5,.75])w.rect(0x413c37,len*k,6.335,.099,.063,3.98)
  }
  if(detail){
    w.box(i===2?0x674137:0xe0c49d,.067,4.24,.058,.176,8.36,.281)
    if(i===7)caption(w,len*.509,4.027,.255,3.643,.447,'ЛЕНИНСКИЙ • 16А','#fff2dd','#4c3227')
  }
}

const brickFeather=0xae4c2b,limestone=0xcebaa0
function tower(w,i){
  const {detail,b,len}=w,h=b.h,base=b.groundWings?.[0].h??4.71
  const front=curved(b,i),ordinaryGround=b.id===6264
  if(ordinaryGround){
    if(front||i===24)commercial(w,base,false)
    else face(w,stone,len*.5,base*.5-.071,0,len,base+.142,6,.884)
  }
  const sill=7.265,top=h-2.43,floors=12,step=(top-sill)/floors
  const runs=front?1:Math.max(1,Math.ceil(len/6.967))
  const portions=detail?Math.max(2,Math.round((h-base)/9.47)):1
  for(let n=0;n<runs;n++)for(let m=0;m<portions;m++){
    const pitch=(h-base)/portions
    face(w,brickFeather,len*(n+.5)/runs,base+(m+.5)*pitch,0,len/runs+.004,pitch+.005,1,.95)
  }
  if(front){
    loggia(w,i,len*.5,len,.438,sill,step,floors,'tower',0)
    if(detail){
      for(const x of [len*.205,len*.795]){
        w.ring(0x592919,x,5.955,.076,.421,0,9)
        w.ring(0x33231b,x,5.955,.089,.34,0,9)
      }
    }else{
      for(const x of [len*.205,len*.795])w.rect(0x592919,x,5.955,.076,.677,.68)
    }
    w.box(0x81402d,0,(h+base)*.5,.161,.351,h-base+.393,.76)
    face(w,0x96432b,0,(h+base)*.5,.549,.337,h-base+.267,1,.84)
    w.box(0x59291d,len*.5,top+.034,.194,len,.185,.644)
    if(detail)w.box(0x5f4b39,len*.5,h+.047,.058,len+.056,.115,.45)
  }else if(len>5.33){
    const blank=b.id===6265?i===12||i===21:i===9||i===18
    if(!blank){
      const windows=Math.max(1,Math.round(len/3.775))
      for(let j=0;j<windows;j++){
        const mid=(j+.5)*len/windows
        if(len>13&&j%4===1)loggia(w,i,mid,len/windows-.149,.37,sill,step,floors,'tower',j)
        else sashColumn(w,i,j,mid,1.562,sill,step,floors)
      }
    }
  }
  w.box(0x675a45,len*.5,base+.127,0,len,.258,.271)
}
function arcade(g,b,detail){
  const p=b.groundWings[0],h=p.h
  const plain=g.use('plain')
  plain.horizontal(0x776b5a,b,h-.007)
  const inset=b.upperVias[0],floor=g.use('paving')
  plain.horizontal(0x776f61,inset,-.011)
  for(const a of b.arcPiers){
    const w=venueWall(g,b,detail,a)
    w.box(0x847b6f,0,h*.5-.041,0,.874,h+.104,.864)
    for(const k of [-1,1])face(w,0xb7b2a1,0,h*.5,k*.439,.876,h,3,.833)
    w.box(0x65594d,0,.286,0,.946,.617,.93)
    w.box(0x776b60,0,h-.265,0,1.209,.562,1.28)
    if(detail)w.rect(0xc8ad6b,0,.858,.452,.396,.125)
  }
  for(let i=0;i<p.p.length/2;i++){
    const w=side(g,b,detail,p.p,i),len=w.len
    if(i===5||i===21||i===22){
      commercial(w,h,false)
      continue
    }
    const inner=i>=14&&i<=20
    const base=inner?0x574e44:0xb8b3a5
    face(w,base,len*.5,h*.5-.084,0,len,h+.167,3,inner?.66:.864)
    if(len<.72)continue
    w.rect(0x595346,len*.5,.402,.031,len,.859)
    if(!inner)w.box(0x6e6354,len*.5,h-.34,.024,len,.636,.297)
    if(i>=15&&i<=19){
      w.rect(0x352e26,len*.5,h-.277,.01,len,.567)
      w.box(0x574c3d,0,h-.315,3.407,.416,.654,6.807)
      if(detail){
        face(w,i%2?0x76604a:0x5b594f,len*.5,1.461,.089,2.411,2.934,14,.638)
        w.box(0x53473b,len*.5,3.064,.266,2.803,.189,.578)
        w.box(0xddcf9c,len*.5,h-.168,3.272,1.205,.072,.149)
      }
    }
  }
  // Fade a repaired concrete apron into the driveway. Deepest parking
  // spaces lie below the open floor, so the top of the roof is unchanged.
  for(let i=14;i<19;i++){
    const e=edge(b.p,i),a=e.point(0,1.1),z=e.point(e.length,1.1)
    floor.strip(0x938a75,a.x,a.z,z.x,z.z,15.47,-.004+(i-14)*.00079,4.2,1.155)
    const w=side(g,b,detail,b.p,i)
    w.box(0x9b9383,e.length*.5,h-.234,-.351,e.length+.098,.462,1.178)
    if(detail)w.rect(0x4c4239,e.length*.5,h-.456,.246,e.length+.08,.074)
  }
}
export function sombatheiBlocks(g,b,detail){
  const plain=g.use('plain')
  plain.horizontal(0x675f51,b,b.h)
  if(b.arcPiers)arcade(g,b,detail)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i)
    if(w.len<=.002)continue
    if(b.sombathei==='annex')mallWing(w,i)
    else if(b.sombathei==='arches')redCaps(w,i)
    else if(b.sombathei==='tower')tower(w,i)
    else if(b.sombathei==='stores')stores(w,i)
    else housing(w,i)
  }
  for(const s of b.spans||[])passage(g,b,s,detail)
}

// The skyline shares the exact footprints, heights, parapets, curved bays
// and arch lintels. Only the repetitive window details become texture cells.
export function sombatheiDistance(batch,b){
  const tower=b.sombathei==='tower',ship=b.sombathei==='ship',stores=b.sombathei==='stores'
  const color=tower?brickFeather:ship?shipBody:stores?limestone:grey
  const pieces=[b,...b.spans||[]]
  for(const p of pieces){
    const h=p.h??b.h
    const base=p.base??0
    horizonRoof(batch,p,h,0x695f53)
    for(let i=0;i<p.p.length/2;i++){
      const e=edge(p.p,i),a=e.point(e.length)
      const n=Math.max(1,Math.round(e.length/3.16))
      const uv=[-1.125,.125,-1.125-n/8,.125,-1.125-n/8,.125+levels(b)/8,-1.125,.125+levels(b)/8]
      const band=(c,y,t,tex=undefined,d=0)=>{
        const x=d*e.nx,z=d*e.nz
        batch.quad(c,[e.x+x,y,e.z+z],[a.x+x,y,a.z+z],[a.x+x,t,a.z+z],[e.x+x,t,e.z+z],tex,.825)
      }
      if(b.sombathei==='arches'){
        band(0xe7d9c0,0,h,e.length>5.2?uv:undefined)
        band(0x9d412e,h-(crowns.has(i)?3.337:1.415),h,undefined,.31)
      }else if(tower&&curved(b,i)){
        band(0x706b5b,base,4.71)
        band(red,4.71,7.265)
        band(red,h-2.43,h)
        const step=(h-9.695)/12
        band(0xbeb39b,7.265,h-2.43,uv)
        for(let j=0;j<12;j++){
          const y=7.265+step*j
          band(0xddd7c8,y,y+step*.394,undefined,.424)
        }
      }else if(!tower&&!stores){
        const top=ship?h-.997:h-1.79
        band(color,base,top,e.length>5.38?uv:undefined)
        band(ship?shipBody:stone,top,h)
        if(ship)band(stone,h+.412,h+.804)
        if(!ship&&e.length>18&&(b.id===48||b.id===49||b.id===550||b.id===551?i!==3:i===3||i===4||i===6)){
          const step=(top-.583)/levels(b)
          for(let j=1;j<levels(b);j++)band(0xd0a457,.583+j*step,1.169+j*step,undefined,.316)
        }
      }else band(color,base,h,e.length>5.3?uv:undefined)
    }
  }
}

// In the view from the rink, Chavayna 8 has a separate brick arch over
// each white glazed bay. This profile continues around the returns.
const crowns=new Set([1,3,7,11,15,17,26,35,37,39,43,47])
const front=i=>i>=1&&i<=19
function redCaps(w,i){
  const {len,b,detail}=w
  const crown=crowns.has(i),h=b.h
  const ground=4.255
  const y=crown?h-3.323:h-2.666
  if(front(i)&&len>4)commercial(w,ground,false)
  else{
    face(w,stone,len*.5,ground*.5-.087,0,len,ground+.174,2,.805)
    w.rect(0x655b51,len*.5,.356,.023,len,.971)
    if(len>5.388)for(const k of [.188,.79]){
      face(w,0xb7aa9c,len*k,2.411,.048,1.22,1.346,23,.81)
    }
  }
  const wallCount=detail?Math.max(1,Math.round(len/6.423)):1
  const splits=detail?6:1
  for(let n=0;n<wallCount;n++)for(let j=0;j<splits;j++){
    const dh=(h-ground)/splits
    face(w,0xe5ddd0,(n+.5)*len/wallCount,ground+(j+.5)*dh,0,len/wallCount,dh,detail?1:3,.927)
  }
  if(len<.56)return
  w.box(0x9d4737,len*.5,h-.72,0,len,1.421,.298)
  w.rect(0x9d4634,len*.5,ground+.185,.041,len,.396)
  w.box(0x62473e,len*.5,h+.032,0,len,.063,.409)
  if(len<4.066)return
  const n=14,step=(y-ground)/n
  if(crown){
    const count=Math.max(1,Math.round(len/6.39))
    for(let j=0;j<count;j++){
      const u=len*(j+.5)/count,width=len/count
      w.rect(0x9d412e,u,h-1.837,.154,width,3.575)
      loggia(w,i,u,width-.531,.218,ground,step,n,'white',j)
      w.arch(0xeee9d9,u,y-.072,.398,width-.565,h-y-.386,Math.min(2.82,width*.444))
      for(const k of [-1,1]){
        w.box(0x9c3e2e,u+k*(width*.5-.151),(ground+h)*.5,.142,.318,h-ground,.551)
      }
    }
  }else if(len>8.65){
    const nCols=Math.max(1,Math.round(len/3.46))
    for(let j=0;j<nCols;j++){
      const u=len*(j+.5)/nCols
      if(nCols>=4&&(j===0||j===nCols-1)&&i!==41)
        loggia(w,i,u,len/nCols-.162,.291,ground,step,n,'grey',j)
      else sashColumn(w,i,18+j,u,1.64,ground,step,n,true)
    }
    if(detail)for(let k=1;k<n;k++)w.rect(stone,len*.5,ground+k*step,.026,len,.049)
  }else if(i===31||i===45||i===5||i===25){
    loggia(w,i,len*.5,len-.435,.27,ground,step,n,'grey',0)
  }
  if(detail)for(const u of doorPositions(w))porch(w,u,true)
}

function mallWing(w,i){
  const {b,detail,len}=w
  const l=b.id===22086
  const market=l&&(i===1||i===3||i===17)
  const lobby=l?i<6||i===17:i<3||i===7
  const color=market?0xb68578:0xc2b7a5
  face(w,color,len*.5,b.h*.5-.087,0,len,b.h+.174,2,.846)
  if(!lobby||len<1.893)return
  const count=Math.max(1,Math.round(len/2.187)),spacing=len/count
  for(let j=0;j<count;j++){
    const u=(j+.5)*spacing
    if(market)panel(w,16+j%6,u,1.627,.048,spacing-.132,2.033,0x939189,.798)
    else officeGlass(w,8+j%8,u,1.627,.048,spacing-.132,2.033,0x879a9a)
    w.rect(0x523b33,u,2.16,.077,spacing,.056)
    w.rect(0x453731,u-.42,1.629,.078,.055,2.071)
  }
  w.box(market?0x9d2820:0x684d41,len*.5,3.046,.029,len,.868,.168)
  w.box(0x695a4a,len*.5,3.563,.061,len,.274,.617)
  w.box(0x67473d,len*.5,.221,.034,len,.583,.202)
  if(detail){
    w.box(0xe4dbd3,len*.5,2.695,.084,len,.127,.128)
    w.box(0xe4dbd3,len*.5,3.432,.089,len,.117,.127)
  }
}
