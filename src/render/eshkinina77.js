import {Wall} from './masonry.js'
import {entryFrame} from './arrival-parts.js'
import {venueWall,caption,steps} from './venue-parts.js'

const ivory=0xefe9dd,ochre=0xf2bc36,blue=0x36539c,plum=0xc34991
const orange=0xe8682c,slate=0x707078,frame=0xf4f4eb

// Exterior only. Local press photographs show the projecting masonry
// entrance canopy and the replacement insulated metal cassette facades.
// Colour changes on the less visible faces follow the nearest wing.
export function nurseryWall77(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  if(b.id===3674)return zolaWall(w,v,b,e.length,i,face)
  if(b.id===526)return mainWall(w,v,b,e.length,i,face)
  const L=e.length,front=i===11,west=i>=14&&i<=18
  const paint=front?ivory:west?plum:ochre
  const accent=front?orange:west?0x572e88:blue
  w.rect(slate,L*.5,b.h*.5-.035,0,L,b.h+.15)
  const modules=Math.max(1,Math.round(L/1.055)),unit=L/modules
  const rows=detail?6:1,step=(b.h-.52)/rows
  for(let n=0;n<modules;n++){
    const shift=front?Math.abs((n+.5)*unit-6.75)<2.06:
      n===1||n===modules-2||n===Math.floor(modules*.54)
    for(let k=0;k<rows;k++){
      const tone=shift?accent:k===5&&(n+3*i)%9===3?ivory:paint
      w.rect(tone,(n+.5)*unit,.46+step*(k+.5),.016,unit-.017,step-.021)
    }
  }
  w.box(0x736f6a,L*.5,b.h-.037,.04,L+.069,.101,.207)
  if(L<3.96||i===5||i===15)return
  const count=Math.max(1,Math.round(L/3.36)),pitch=L/count
  for(let k=0;k<2;k++)for(let n=0;n<count;n++){
    const u=pitch*(n+.5),y=1.865+k*3.085
    if(front&&!k&&Math.abs(u-6.75)<2.92)continue
    const width=Math.min(pitch-.429,3.051),seed=b.id+i*97+k*11+n
    face(v,20+seed%10,0xdddfe2,u,y,.064,width,1.644,1,seed)
    if(!detail)continue
    w.rect(0x555351,u,y,.036,width+.24,1.811)
    w.rect(frame,u,y,.047,width+.139,1.767)
    const leaves=width>2.43?4:3
    for(let j=1;j<leaves;j++)
      w.rect(frame,u+width*(j/leaves-.5),y,.081,.05,1.679)
    w.box(0xd2d0c8,u,y-.898,.108,width+.196,.062,.243)
    w.rect(frame,u,y+.409,.089,width,.042)
  }
}

export function nurseryEntry77(g,d){
  const w=entryFrame(g,d,true)
  if(d.id===794)return zolaEntry(w,d)
  if(d.nurseryRamp77)return mainEntry(w,d)
  w.rect(frame,0,1.229,.097,2.038,2.513)
  w.rect(0x8a948f,0,1.131,.123,1.826,2.208)
  for(const s of [-1,1]){
    w.rect(0x53626b,s*.47,1.4,.15,.729,1.459)
    w.box(frame,s*.936,1.182,.196,.114,2.364,.086)
    w.rect(frame,s*.473,.383,.169,.77,.454)
    w.box(0xb9b7ac,.13*s,1.01,.213,.053,.31,.11)
  }
  w.box(frame,0,1.122,.179,.096,2.246,.086)
  w.rect(0x817467,0,2.347,.151,1.788,.158)
  // The door is at grade. Two flush masonry pilasters flank the opening
  // without clipping the approach or adding obstacles beside the canopy.
  for(const side of [-1,1]){
    const x=side*1.619
    w.box(0xa06649,x,1.388,.135,.407,2.78,.297)
    for(let k=1;k<23;k++)w.rect(0xc19579,x,k*.117,.292,.406,.011)
  }
  w.box(0xd6caba,0,2.878,.89,4.261,.268,1.892)
  w.box(0x858585,0,3.061,.912,4.362,.113,1.94)
  caption(w,0,2.868,1.844,3.28,.268,'КРАСНАЯ ШАПОЧКА','#a43431','#fff9ec')
  caption(w,-1.62,1.649,.31,.391,.377,'37','#315890','#fff9ec')
}

// Main site on Eshkinina 12. A deep court between two wings frames the
// white entrance, a red mosaic parapet and yellow returns on the sides.
function mainWall(w,v,b,L,i,face){
  const center=i===16,side=i===15||i===17
  const cells=Math.max(2,Math.round(L/1.065)),width=L/cells
  const n=w.detail?6:3,step=(b.h-.414)/n
  w.rect(0x736a67,L*.5,b.h*.5-.056,.002,L,b.h+.124)
  for(let j=0;j<cells;j++)for(let k=0;k<n;k++){
    const seed=13*j+7*i+11*k
    const stripe=side&&(i===15?j<cells*.58:j>cells*.42)
    const c=k===n-1?[0xba3e39,0xa82d30,0xc64e37,0xad3930,0x972d2b][seed%5]:
      stripe||!center&&!side&&j%9<3?[0xf4c320,0xf6cb3d,0xe89e26,0xdb5434][seed%4]:0xf2eee6
    w.rect(c,(j+.5)*width,.368+(k+.5)*step,.018,width-.014,step-.015)
  }
  w.box(0x686460,L*.5,b.h-.031,.043,L+.044,.082,.141)
  const count=Math.max(1,Math.round(L/3.198)),pitch=L/count
  for(let k=0;k<2;k++)for(let j=0;j<count;j++){
    const u=pitch*(j+.5),y=k?4.697:1.877
    if(!k&&center&&Math.abs(u-10.14)<3.89)continue
    const seed=i*23+j+11*k
    const width=pitch-.308
    face(v,20+seed%10,0xdddde4,u,y,.064,width,1.688,1,seed)
    if(!w.detail)continue
    w.rect(0x544e49,u,y,.038,width+.189,1.936)
    w.rect(frame,u,y,.055,width+.14,1.843)
    const panes=width>2.42?4:3
    for(let n=1;n<panes;n++)w.rect(frame,u+width*(n/panes-.5),y,.077,.066,1.69)
    w.rect(frame,u,y+.471,.077,width,.062)
    w.box(0xccc8c2,u,y-.944,.108,width+.201,.045,.244)
  }
}

function mainEntry(w,d){
  const s=d.stairs,r=d.nurseryRamp77
  steps(w,0,s,false,0xb7aca3)
  rampSlab77(w,r)
  for(const k of [-1,1]){
    w.box(0x9a654a,k*2.868,1.448,.23,.34,2.93,.461)
    w.rect(frame,k*1.651,1.815,.077,1.776,1.602)
    w.rect(0x5d6260,k*1.651,1.815,.084,1.655,1.466)
    for(const x of [1.357,1.948])w.rect(frame,k*x,1.815,.095,.055,1.477)
    w.rect(0x385143,k*.556,1.428,.094,1.062,2.224)
    w.rect(0x456053,k*.568,1.428,.106,.931,2.047)
    w.box(0xa4a69e,k*.13,1.317,.169,.041,.273,.077)
  }
  w.box(0xf1eddc,0,2.89,.832,6.077,.39,1.755)
  caption(w,0,2.889,1.728,5.883,.334,'ДЕТСКИЙ САД №37 КРАСНАЯ ШАПОЧКА','#f4e8cf','#592f27')
  // Simple, original silhouettes of spruces on the canopy.
  for(const x of [-2.49,-1.96,2.08,2.6])for(const h of [.21,.51]){
    const u=w.point(x,3.376+h,1.55)
    w.batch.quad(0x246938,w.point(x-.428,2.841+h,1.55),w.point(x+.428,2.841+h,1.55),u,u)
  }
}

// Sovetskaya 22A has a plaster facade and paired tall window bays.
// Keep the middle of the shallow entrance projection free for its stairs.
function zolaWall(w,v,b,L,i,face){
  const front=i===0
  w.rect(0xf2e5bf,L*.5,b.h*.5,0,L,b.h)
  w.rect(0x877668,L*.5,.249,.01,L,.672)
  w.box(0xdacfb5,L*.5,b.h-.41,.066,L,.143,.174)
  w.box(0xffefd7,L*.5,b.h-.205,.095,L+.068,.191,.296)
  const columns=i%2?[.29,.49,.695]:[.06,.124,.262,.322,.389,.542,.624,.679,.744,.871,.934]
  for(const [j,ratio]of columns.entries()){
    const u=L*ratio
    for(const k of [0,1]){
      if(front&&!k&&Math.abs(u-21.64)<2.57)continue
      const y=1.89+3.015*k
      face(v,20+(i+j+k)%10,0xc3cacc,u,y,.051,1.493,1.916,1,b.id+j*3+k)
      if(!w.detail)continue
      w.rect(0x6a645c,u,y,.026,1.72,2.108)
      w.rect(frame,u,y,.042,1.639,2.063)
      for(const sign of [-1,1])w.rect(frame,u+sign*.254,y,.066,.059,1.919)
      w.rect(frame,u,y+.421,.066,1.5,.065)
      w.box(0xece9de,u,y-1.071,.102,1.747,.064,.224)
    }
  }
}

function zolaEntry(w,d){
  const s=d.stairs,h=s.height
  steps(w,0,s,true,0xb6aea7,0x645e57)
  w.rect(0x5b4b42,0,h+1.12,.132,1.768,2.27)
  for(const k of [-1,1]){
    w.rect(0x644d42,k*.41,h+1.092,.159,.776,2.167)
    w.rect(0x484742,k*.41,h+1.401,.186,.611,1.106)
    w.box(0xc8beac,k*.125,h+.997,.221,.042,.297,.102)
    w.box(0xe5d6b3,k*1.72,1.417,.181,.404,2.889,.353)
  }
  w.box(0x854639,0,2.887,.868,4.758,.231,1.837)
  w.box(0x5f4540,0,3.019,.872,4.84,.075,1.881)
  caption(w,0,3.369,.126,2.24,.386,'ЗОЛУШКА','#a54031','#fff9ec')
  caption(w,-1.723,1.681,.373,.385,.318,'7','#64332a','#fffce9')
}

export function rampSlab77(w,r){
  const q=entryFrame(w.g,r,true)
  const {half,start,depth,height}=r
  q.box(0xafa59f,0,height*.5,start*.5,half*2,height,start)
  const a=q.point(-half,height,start),b=q.point(half,height,start)
  const c=q.point(half,0,depth),f=q.point(-half,0,depth)
  q.batch.quad(0xd0cbc1,a,f,c,b)
  q.batch.quad(0x8b8178,a,q.point(-half,-.018,start),q.point(-half,-.018,depth),f)
  q.batch.quad(0x8b8178,b,c,q.point(half,-.018,depth),q.point(half,-.018,start))
  for(const k of [-1,1]){
    const rail=k*half
    for(const dy of [.55,.891])q.bar(0xa6a7a5,[rail,height+dy,start],[rail,dy,depth],.032)
    for(const t of depth>8?[0,.2,.4,.6,.8,1]:[0,.5,1])q.cylinder(0x78797a,rail,(1-t)*height,start+t*(depth-start),.031,.884,.031,6)
  }
}
