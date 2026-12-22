import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {shade} from './mesh.js'
import {storefronts,retailTile} from './retail.js'
import {tileUV} from './district-textures.js'

// Street elevations only. Edge numbering follows the surveyed footprints.
// In particular, №53 turns twice before the two-storey brick shop and №51
// has a series of short returns. Never stretch a bay across either corner.
// [first vertex x, first vertex z, finish, {edge: stairwell modules}].
// Zero is a plain return, -1 a two-window end wall.
const blocks={
  455:[2976,1236.3,'chevron',{10:0,11:4,0:0,1:1,2:0,3:1,4:-1}],
  218:[3053.2,1262.1,'arcade',{2:0,3:6,0:3}],
  29993:[3081.7,1259.5,'ivory',{14:-1,15:-1,0:-1,1:0,2:2,3:0,4:0,5:0,6:0,7:0,8:2,9:-1}],
  672:[3346.1,1335.9,'paired',{2:-1,3:4,0:-1}],
  677:[3383.8,1341.1,'paired',{3:0,0:3}],
  3086:[2864.6,1168.2,'tower',{9:0,0:1,1:1,2:1,3:0,4:1}],
  13990:[2857,1187.9,'market',{6:5,7:2,0:0,1:3,2:1}],
  373:[3580.5,1369.1,'apricot',{2:-1,3:4,0:-1}],
  369:[3617.4,1372.7,'sand',{3:-1}],
  370:[3665.4,1379.2,'sand',{3:-1}],
  371:[3711,1385.3,'lemon',{3:-1}],
  680:[3752.8,1390.4,'ochre',{3:-1}],
  681:[3800.7,1395.5,'lemon',{3:-1}],
  372:[3944,1416.7,'sand',{2:-1,3:5}]
}

// One cell per apartment or loggia. B is a double-width bay.
const finishes={
  chevron:{tile:2,wall:0xd5cdbc,plinth:0xc39c6c,rail:0xeadaac,bays:'wwwBwww'},
  ivory:{tile:1,wall:0xe2dfd2,plinth:0xc99758,rail:0xe9e5db,bays:'wwBBww'},
  paired:{tile:2,wall:0xdedbcf,plinth:0xa95845,rail:0xbdbcb2,bays:'wwBBww'},
  tower:{tile:2,wall:0xf0f0eb,plinth:0xa4a09a,rail:0xa5aaa7,bays:'BwB'},
  apricot:{tile:3,wall:0xf1d28d,plinth:0x9c5c46,rail:0xd8d5b9,bays:'wBwwBw'},
  sand:{tile:1,wall:0xebe4ce,plinth:0x857867,rail:0xbdbdb2,bays:'wBwwBw'},
  lemon:{tile:3,wall:0xf3db99,plinth:0x975744},
  ochre:{tile:1,wall:0xdba57c,plinth:0x974f40}
}

function panel(w,tile,color,u,y,d,width,height,seed=0,ao=1){
  const l=u-width/2,r=u+width/2,b=y-height/2,t=y+height/2
  w.batch.quad(color,w.point(l,b,d),w.point(r,b,d),w.point(r,t,d),w.point(l,t,d),tileUV(tile,seed),ao)
}

function shopfronts(g,b,e){
  const doors=[]
  for(const d of b.doors){
    if(d.extra||d.nx*e.nx+d.nz*e.nz<.96)continue
    const dx=d.x-e.x,dz=d.z-e.z,u=dx*e.nz-dz*e.nx
    if(Math.abs(dx*e.nx+dz*e.nz)<.22&&u>-.15&&u<e.length+.15)doors.push({u,id:d.id})
  }
  const shops=doors.length&&storefronts(g,b,e)
  return {
    doors,
    blocked:(u,width)=>doors.some(d=>d.id===213
      ?u+width/2>d.u-10.396&&u-width/2<d.u+4.52
      :Math.abs(d.u-u)<width/2+1.15),
    draw:(s,u,width,cap)=>shops&&shops(s,u,width,cap)
  }
}

function sash(w,s,u,y,width,height,seed){
  const frame=seed%9===1?0x80614a:seed%4===0?0xc1beb1:0xf3f1e4
  s.rect(0x5d554b,u,y,.044,width+.163,height+.148)
  s.rect(frame,u,y,.056,width+.086,height+.082)
  panel(w,20+seed%10,0xffffff,u,y,.069,width,height,seed)
  if(y<9){
    s.rect(0x786f65,u,y-height/2-.133,.029,width+.132,.152)
    s.rect(0xe4ddca,u,y-height/2-.058,.088,width+.224,.069)
  }
  if(seed%17===2&&y>5&&y<20){
    s.box(0xd0cec5,u+.389,y-height/2-.516,.19,.789,.447,.321)
    s.rect(0x88877b,u+.314,y-height/2-.516,.36,.509,.313)
    for(let i=-1;i<=1;i++)s.rect(0xb7b6ac,u+.314,y-height/2-.516+i*.081,.37,.515,.023)
  }
}

// Side cheeks and the soffit span a stack, rather than a separate box per
// floor. The front is recessed slightly between the slab and the coping.
function cheeks(s,u,bottom,top,width,depth,colour){
  const l=u-width/2,r=u+width/2
  for(const x of [l,r])s.batch.quad(colour,s.point(x,bottom,0),s.point(x,bottom,depth),
    s.point(x,top,depth),s.point(x,top,0),undefined,.69)
  for(const y of [bottom,top])s.batch.quad(y===bottom?0x675e55:0x787675,s.point(l,y,0),
    s.point(r,y,0),s.point(r,y,depth),s.point(l,y,depth))
}

function balcony(w,s,solid,u,y,rise,width,depth,seed,style,detail){
  const tint=finishes[style].rail
  const chevron=style==='chevron'
  const rail=chevron?0xf0ebd7:style==='sand'&&seed%3===0?0xab6962:
    seed%11===5?0xcab789:shade(tint,.777+(seed%6)*.073)
  const h=rise*.379,glass=rise-h
  panel(w,2,rail,u,y+h/2,depth,width,h,0,.86)
  if(chevron){
    const colour=seed%13===0?0xd4c59c:0xe1c269
    // Both halves of the ochre chevron taper to the centre of the sill.
    const d=depth+.018,t=y+h-.096,b=y+.094
    solid.batch.quad(colour,s.point(u-.087*width,b,d),s.point(u+.087*width,b,d),
      s.point(u+.488*width,t,d),s.point(u-.488*width,t,d))
  }
  const tintFrame=seed%8===0?0x6d5144:seed%5===1?0x91887a:0xe5e3d8
  if(detail){
    solid.rect(tintFrame,u,y+h+glass/2,depth,width,glass)
    s.rect(0x7d786d,u,y+.049,depth+.025,width,.098)
    s.rect(0x6d675f,u,y+h,depth+.026,width,.061)
  }
  panel(w,30+seed%10,seed%8===0?0xb7a394:0xffffff,u,y+h+glass/2,depth+.014,
    width-(detail?.132:0),glass-(detail?.13:0),seed)
  if(!detail)return
  for(const q of [-1,0,1])s.rect(tintFrame,u+q*width/4,y+h+glass/2,depth+.03,.064,glass)
  if(seed%3===0)s.rect(tintFrame,u,y+rise-.428,depth+.036,width,.055)
  if(style==='tower'&&y<16)for(let k=-5;k<=5;k++)
    s.rect(0x919493,u+k*width/12,y+h/2,depth+.03,.028,h-.103)
}

function layout(count,style,L){
  if(count===0)return []
  if(count<0)return [.254,.746].map(k=>({u:k*L,width:Math.min(L*.41,3.8),bay:false}))
  const row=finishes[style].bays
  const unit=L/(count*(row.length+row.split('B').length-1))
  const cells=[]
  let x=0
  for(let j=0;j<count;j++)for(const type of row){
    const bay=type==='B',width=unit*(bay?2:1)
    cells.push({u:x+width/2,width,bay})
    x+=width
  }
  return cells
}

function residence(g,b,e,i,detail,w,s,solid,style,count){
  const L=e.length,paint=finishes[style],n=b.levels
  const sales=shopfronts(g,b,e),tower=style==='tower',end=count<=0
  const plinth=style==='chevron'?1.056:.566
  const first=tower?6.83:style==='chevron'?plinth:3.64
  const start=tower?2:style==='chevron'?0:1
  const rise=(b.h-first-.159)/(n-start)
  const cells=layout(count,style,L)
  const col=end?shade(paint.wall,.935):paint.wall
  const tile=paint.tile
  const fill=Math.ceil(L/3.5)
  // Keep the plinth and the coping on the same relief as the individual
  // panels. A single 95 m quad can bridge the brow of the hill visibly.
  const pieces=Math.ceil(L/6),span=L/pieces
  const band=(material,c,y,d,h)=>{
    for(let j=0;j<pieces;j++)material.rect(c,(j+.5)*span,y,d,span,h)
  }
  if(!tower){
    for(let j=0;j<pieces;j++)panel(w,7,paint.plinth,(j+.5)*span,plinth/2,0,span,plinth,0,.681)
    if(detail)band(s,shade(paint.plinth,1.176),plinth,.026,.073)
  }
  if(start>0){
    // The first two floors of the west tower are behind the attached market.
    const base=tower?0:plinth,H=first-base
    const red=b.id===672&&i===3,shop=style==='ivory'&&!end
    const ground=red||shop?paint.plinth:col
    const bays=Math.max(1,Math.round(L/3.37))
    for(let j=0;j<bays;j++){
      const step=L/bays,u=(j+.5)*step
      panel(w,tower?2:tile,ground,u,base+H/2,0,step,H,0,.741)
      if(tower||count===0||sales.blocked(u,step))continue
      if(detail&&sales.draw(s,u,step,first-.154))continue
      if(end&&(j!==1&&j!==bays-2||bays<3))continue
      const seed=residenceSeed(b.id,i,j,0)
      const width=Math.min(step*.599,1.86)
      if(detail)sash(w,s,u,1.849,width,1.679,seed)
      else panel(w,20+seed%10,0xffffff,u,1.849,.056,width,1.679,seed)
    }
    if(detail){
      band(s,shade(ground,.568),first-.114,.036,.209)
      if(red)for(const d of sales.doors){
        if(b.doors.find(v=>v.id===d.id)?.shop41)continue
        const colour=d.id===329?0x365778:0x913a2d
        s.box(colour,d.u,2.526,.679,5.08,.145,1.539)
        s.rect(shade(colour,1.496),d.u,2.539,1.46,5.1,.132)
      }
    }
  }
  // Returns receive a complete wall even if a window is intentionally absent.
  if(end){
    for(let j=0;j<fill;j++){
      const step=L/fill,u=(j+.5)*step
      if(!detail)panel(w,tile,col,u,(b.h+first)/2,0,step,b.h-first)
      else for(let k=start;k<n;k++)
        panel(w,tile,col,u,first+(k-start+.5)*rise,0,step,rise,0,.963)
    }
  }
  const panelWall=tile===2
  if(detail&&panelWall){
    for(let k=start;k<n;k++)band(s,0xb9b2a5,first+(k-start)*rise+.029,.019,.052)
    if(end)for(let j=1;j<fill;j++)s.rect(0xb8b3a9,j*L/fill,(b.h+first)/2,.023,.059,b.h-first)
  }
  for(let j=0;j<cells.length;j++){
    const {u,width,bay}=cells[j]
    const painted=style==='apricot'&&!end&&(j%6===0||j%6===5)
    const colour=painted?0xe39c7c:col
    const depth=detail?(style==='chevron'?.717:.859):.064
    const bayWidth=width*(style==='sand'?.736:1)-.149
    if(detail&&bay)cheeks(solid,u,first+(start?0:rise),b.h-.159,bayWidth,depth,shade(colour,.829))
    if(detail&&!end&&panelWall&&j>0)s.rect(0xbab5a9,u-width/2,(b.h+first)/2,.022,.051,b.h-first)
    for(let k=start;k<n;k++){
      const y=first+(k-start)*rise,seed=residenceSeed(b.id,i,j,k)
      if(!detail&&!bay&&!end){
        panel(w,(tile===2?50:40)+seed%10,colour,u,y+rise/2,0,width,rise,seed)
        continue
      }
      if(!end)panel(w,tile,colour,u,y+rise/2,0,width,rise,0,k===0?.85:.964)
      if(bay)balcony(w,s,solid,u,y,rise,bayWidth,k===0?.108:depth,seed,style,detail)
      else if(style==='chevron'&&i===4&&k<2)continue
      else {
        const widthW=Math.min(1.751,width*.556),height=Math.min(1.628,rise*.55)
        if(detail)sash(w,s,u,y+rise*.524,widthW,height,seed)
        else panel(w,20+seed%10,0xffffff,u,y+rise*.524,.07,widthW,height,seed)
      }
    }
  }
  band(solid,0x938c7f,b.h-.08,.018,.164)
  if(!detail)return
  band(s,0xcecbbd,b.h-.121,.091,.081)
  if((n<=5||style==='ivory')&&L>5){
    band(s,0xd2a13f,3.49,.126,.091)
    for(let u=.47;u<L;u+=4.57)s.rect(0x6e6453,u,3.49,.138,.073,.154)
  }
  if(end&&i===3&&L>8&&b.addr&&!sales.doors.length){
    const [x,y,z]=s.point(L-1.11,3.061,.089)
    g.sign(b.addr.split(', ').at(-1),x,y,z,e.nx,e.nz,.62,.406,'#224579')
  }
}

function stripGlass(glass,s,u,y,width,height,panes,detail,shade){
  const l=u-width/2,r=u+width/2,b=y-height/2,t=y+height/2
  s.rect(0x424845,u,y,.056,width+.186,height+.171)
  glass.batch.quad(shade,glass.point(l,b,.078),glass.point(r,b,.078),
    glass.point(r,t,.078),glass.point(l,t,.078),retailTile(10),.764)
  if(!detail)return
  for(let k=0;k<=panes;k++)s.rect(0xdcd6c8,l+k*width/panes,y,.102,.069,height+.087)
  for(const z of [b,t-.361,t])s.rect(0xd6d2c8,u,z,.115,width+.097,.06)
  s.box(0xd0c8b3,u,b-.071,.091,width+.207,.09,.159)
}

// Two-storey brick extension at №53. The west end abuts the apartments.
// On the exposed return the narrow grille band sits high above the plinth.
function arcade(g,b,e,i,detail,w,s,solid,n,glass){
  const L=e.length,front=i===3,sales=shopfronts(g,b,e)
  const step=L/(n||4),brick=0xc36846
  for(let j=0;j<(n||4);j++){
    const u=(j+.5)*step
    for(let k=0;k<2;k++)panel(w,0,brick,u,(k+.5)*b.h/2,0,step,b.h/2,0,k?.975:.691)
    if(n===0)continue
    stripGlass(glass,s,u,4.876,step-.809,1.793,5,detail,j%3===0?0xb7d2c9:0xe6e1d3)
    if(sales.blocked(u,step))continue
    if(front){
      stripGlass(glass,s,u,1.88,step-1.026,1.187,4,detail,j===1?0xede1bc:0xb4ccc5)
    }else{
      stripGlass(glass,s,u,2.077,step-1.077,.726,4,detail,0xb7b6a4)
      if(detail)for(let k=-8;k<=8;k++){
        const x=u+(step-1.146)*k/18
        s.rect(0x544e42,x,2.073,.121,.023,.752)
      }
    }
  }
  if(n===0)return
  for(const [y,h] of [[2.98,.959],[3.658,.224],[6.346,.671]])for(let j=0;j<n;j++)
    panel(w,2,0xd8c9ac,(j+.5)*step,y,.037,step,h)
  for(let j=0;j<=n;j++){
    const p=front&&j===n-1
    const u=Math.min(L-.244,Math.max(.244,j*step-(p?.58:0)))
    if(sales.blocked(u,.41))continue
    if(detail){
      solid.box(p?0xaba091:brick,u,3.407,.121,p?1.363:.474,6.821,.288)
      s.box(p?0xb3a99b:0xaf533a,u,6.82,.153,p?1.393:.536,.202,.361)
      if(p)for(let k=-1;k<=1;k++){
        const h=7.389-Math.abs(k)*.186
        s.box(0xb9ae9d,u+k*.38,h/2,.247,.346,h,.147)
      }
    }else s.rect(p?0xaba091:brick,u,3.407,.126,p?1.363:.474,6.821)
  }
  if(!detail)return
  for(const y of [2.623,3.422,3.694,6.064,6.584,6.713])s.rect(0x786254,L/2,y,.067,L,.039)
  s.box(0x73675e,L/2,6.787,.091,L+.021,.119,.308)
  s.box(0xb6ada1,L/2,3.565,.123,L+.024,.108,.389)
  for(let x=1.5;x<L;x+=1.2)s.rect(0xaa9b88,x,6.394,.074,.028,.532)
}

// The grocery and cosmetics building has two separate entrances. Keep
// their existing names and door signs, carrying the red fascia around
// the corner and the rose band just below the top ledge.
function market(g,b,e,i,detail,w,s,solid,n,glass){
  const L=e.length,sales=shopfronts(g,b,e)
  const step=L/(n||1)
  for(let j=0;j<(n||1);j++){
    const u=(j+.5)*step
    panel(w,3,0xe8e8df,u,b.h/2,0,step,b.h,0,.817)
    if(!n)continue
    if(i===6||i===7)stripGlass(glass,s,u,4.571,step*.621,1.823,3,detail,0xb1c3c6)
    if(detail&&!sales.blocked(u,step))sales.draw(s,u,step,2.791)
  }
  for(const [y,h,c] of [[.36,.71,0xbdb6a9],[1.114,.664,0xcc4536],[3.088,.741,0xd5392d],[5.905,.738,0xdc779e],[6.663,.168,0xa9a5a1]])
    solid.rect(c,L/2,y,.042,L,h)
  if(!detail)return
  s.box(0xd3362d,L/2,3.432,.087,L,.156,.284)
  s.box(0xd66697,L/2,6.302,.086,L,.119,.264)
  s.box(0xaaa79c,L/2,6.796,.073,L,.093,.266)
  for(let j=1;j<n;j++){
    const x=step*j
    s.rect(0xb4b3b0,x,4.605,.06,.029,1.887)
    if(!sales.blocked(x,.24))s.rect(0xbcbeba,x,1.72,.061,.036,2.046)
  }
  if(i===7){
    const x=L*.583
    solid.arch(0xf3ebdf,x,6.801,.159,3.761,1.686,1.669)
    solid.arch(0x364654,x,6.801,.188,3.197,1.499,1.477)
    for(const k of [-1,0,1])s.rect(0xf4eee2,x+k*.804,7.372,.201,.068,1.18)
    s.rect(0xf4eee3,x,7.319,.205,3.023,.073)
  }
}

export function lebedevaStreet(g,b,e,i,detail){
  const def=blocks[b.id]
  if(!def||def[3][i]==null||b.p[0]!==def[0]||b.p[1]!==def[1])return false
  const style=def[2],count=def[3][i]
  const wall=name=>new Wall(g.use(name),e.x,e.z,e.angle)
  const w=wall('district'),solid=wall('plain'),s=detail?wall('details'):solid
  if(style==='arcade')arcade(g,b,e,i,detail,w,s,solid,count,wall('retail'))
  else if(style==='market')market(g,b,e,i,detail,w,s,solid,count,wall('retail'))
  else residence(g,b,e,i,detail,w,s,solid,style,count)
  return true
}
