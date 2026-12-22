import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {bays} from './grade-bands52.js'

const ivory=0xefeade,iron=0x404950,glass=0x49677b,blue=0x1d55aa
const fronts={
  // image tile, wall, plinth, metal roof, roof rise
  1251:[5,0xd1ae75,0x776b5e,0x635d55,1.76],
  811:[1,0xe6ddc8,0x874737,0x796961,1.45],
  729:[1,0xf5eddf,0xad6d62,0x8c8275,0],
  821:[1,0xead8a8,0x864238,0xa35f4f,1.44],
  5733:[2,0xcac1b6,0x85786d,0x696761,1.04],
  29778:[3,0xe6e5dc,0x686663,iron,0],
  29779:[3,0xc7c5bd,0x6a6561,0x696869,1.27]
}
export function pressStyle(b,p){
  const [tile,tint,,cap,peak]=fronts[b.id]
  return {...p,tile,tint,hip:peak>0,peak,cap,roofTile:10,panel:tile===2,timber:b.id===1251}
}

function homeWindow(w,s,face,u,y,width,height,seed,near,timber){
  face(w,width>2.21?30+seed%10:20+seed%10,timber?0xefe4d2:0xecf0ed,u,y,.037,width,height,.996,seed)
  if(!near)return
  s.box(ivory,u,y-height*.5-.048,.068,width+.164,.062,.157)
  if(timber){
    for(const k of [-1,1])s.rect(ivory,u+k*(width*.5+.047),y,.055,.107,height+.214)
    s.box(0xd0c1a8,u,y+height*.5+.076,.071,width+.36,.149,.143)
  }
}
function balcony(w,s,face,u,y,seed,near,strip){
  const open=seed%5===1,wood=seed%7<2,panel=wood?0x9b8162:[0xc0c7ca,0xd4cdc0,0xe3e4de,0x8c9d9b][seed%4]
  const width=strip?2.861:2.552,deep=.942
  s.box(0x9b938b,u,y-1.228,deep*.5,width+.095,.183,deep+.096)
  s.box(panel,u,y-.706,deep*.5,width,.942,deep)
  if(open)homeWindow(w,s,face,u,y-.16,2.073,1.891,seed,near,false)
  else{
    for(const k of [-1,1]){
      face(w,20+(seed+(k+1)/2)%10,wood?0xccb09b:0xe9e9e9,u+k*width*.244,y+.446,deep+.012,width*.469,1.337,.961,seed+k)
      s.box(0x677782,u+k*(width*.5-.05),y+.45,deep*.516,.079,1.426,deep)
    }
    s.box(0x8d8985,u,y+1.166,deep*.52,width+.14,.105,deep+.182)
  }
  if(near){
    s.box(iron,u,y-.231,deep,width,.047,.061)
    if(!strip)for(let k=-3;k<=3;k++)s.rect(0x746e6a,u+k*.343,y-.687,deep+.015,.02,.806)
  }
}
function dwellings(b,e,i,w,s,near,face){
  const [tile,color,ground]=fronts[b.id],L=e.length,H=b.h,n=b.levels
  const timber=b.id===1251,strip=b.id===821,panel=b.id===5733,shop=strip&&i===1
  const base=timber?.65:b.id===811?.745:shop?.524:.61
  bays(L,(u,l)=>{
    face(w,tile,color,u,(H+base)*.5,0,l,H-base+.003)
    face(w,3,ground,u,base*.5,0,l,base+.009)
  })
  s.rect(0x645951,L*.5,.087,.013,L,.176)
  s.box(strip?0xb05f48:0xd9d3c4,L*.5,H-.148,.058,L,.2,.16)
  const side=L<15,m=H/n
  if(strip){
    for(let k=1;k<n;k++){
      const y=m*(k+.55)
      for(let j=0;j<4;j++)s.rect(0xab684c,L*.5,y+(j-1.5)*.406,.013,L,.229)
    }
    if(shop)s.rect(0xeecf97,L*.5,1.727,.015,L,2.34)
  }else if(panel){
    for(let k=1;k<n;k++)s.rect(0x72685f,L*.5,k*m,.017,L,.043)
    if(near)for(let j=1;j<Math.round(L/3.633);j++)
      s.rect(0x847b71,j*L/Math.round(L/3.633),H*.5,.021,.036,H-.26)
  }
  if(side&&!timber&&!panel||L<5)return
  const rows=b.doors.map(d=>({u:(d.x-e.x)*e.nz-(d.z-e.z)*e.nx,d:(d.x-e.x)*e.nx+(d.z-e.z)*e.nz}))
    .filter(p=>Math.abs(p.d)<1.17&&p.u>=0&&p.u<=L)
  const cols=side?2:Math.round(L/(strip?3.29:timber?3.61:3.817))
  const span=L/cols
  for(let k=0;k<n;k++)for(let j=0;j<cols;j++){
    const u=(j+.5)*span,seed=residenceSeed(b.id,i,j,k),y=(k+.55)*m
    if(!k&&rows.some(r=>Math.abs(r.u-u)<(shop?2.3:2.116)))continue
    const stair=rows.some(r=>Math.abs(r.u-u)<1.7)
    const glazed=!timber&&!side&&k>0&&!stair&&(
      strip?[1,4,7,9].includes(j):b.id===729?(i%2===0?j===2:j===1||j===cols-2):j%4===1)
    if(glazed)balcony(w,s,face,u,y,seed,near,strip)
    else homeWindow(w,s,face,u,y,shop&&!k?2.426:side?1.477:j%3===2?2.142:1.524,
      timber?1.661:shop&&!k?1.897:1.561,seed,near,timber)
  }
  if(shop){
    s.box(0x646e53,13.314,2.993,.58,11.284,.164,1.211)
    s.box(0x53704f,13.314,2.907,1.135,11.284,.117,.127)
  }
}

// The 1959 street elevations retain three tall window registers. Continuous
// glazing over the cornice belongs to the later roof extension.
function printer(g,b,e,i,w,s,near,face){
  const L=e.length,H=b.h,wing=b.pressWing62,street=!wing&&i>=4&&i<=6,angle=street&&i===5
  const [,main,base]=fronts[b.id],limit=wing?H:13.33
  bays(L,(u,l)=>{
    face(w,3,main,u,(limit+1.021)*.5,0,l,limit-1.017)
    face(w,6,base,u,.511,0,l,1.032)
  })
  if(!wing){
    const panes=Math.max(1,Math.round(L/1.76)),span=L/panes
    s.rect(iron,L*.5,14.894,.017,L,3.187)
    for(let j=0;j<panes;j++){
      const u=(j+.5)*span
      s.rect(j%3===1?0x59748b:glass,u,14.888,.036,span-.071,2.865)
      if(near)for(const y of [14.41,15.46])s.rect(iron,u,y,.054,span,.049)
    }
    s.box(iron,L*.5,16.414,.108,L+.038,.147,.245)
  }
  if(street){
    for(const [h,depth,thick]of [[1,.131,.115],[4.735,.164,.081],[11.711,.17,.117],
      [12.713,.242,.11],[12.974,.286,.22],[13.194,.367,.158]])s.box(ivory,L*.5,h,depth*.5,L,thick,depth)
    if(near)for(let u=.16;u<L;u+=.508)s.rect(0xc9c7bc,u,12.541,.087,.252,.161)
  }
  if(L<3.41)return
  const cols=angle?3:i===4&&!wing?16:i===6&&!wing?14:Math.max(1,Math.round(L/3.281))
  const margin=street?(angle?1.25:1.794):.168,span=(L-2*margin)/cols
  const doors=b.doors.concat(b.porches||[]).filter(d=>Math.abs((d.x-e.x)*e.nx+(d.z-e.z)*e.nz)<.141)
  for(let j=0;j<cols;++j){
    const u=margin+(j+.5)*span,width=Math.min(1.776,span*.63)
    for(let k=0;k<3;++k){
      if(k===0&&(angle&&j===1||doors.some(d=>Math.hypot(d.x-e.point(u).x,d.z-e.point(u).z)<2.06)))continue
      const y=wing?(k+.584)*(H/3):2.686+k*3.926,h=wing?1.862:2.493
      const seed=residenceSeed(b.id,i,j,k)
      face(w,20+seed%10,0xaeb5b7,u,y,.031,width,h,.958,seed)
      if(near){
        s.box(ivory,u,y-h*.5-.036,.079,width+.197,.092,.183)
        for(const z of [-1,1])s.rect(iron,u+z*width*.171,y,.056,.044,h)
        s.rect(iron,u,y+h*.192,.06,width,.057)
      }
    }
    if(!street)continue
    if(j){
      const x=u-span*.5
      s.box(ivory,x,6.12,.074,.57,10.177,.16)
      s.box(0xdad7ca,x,11.312,.133,.756,.294,.259)
      if(near)for(let k=0;k<3;++k)s.box(ivory,x,11.525+.108*k,.17,.93,.062,.319)
    }
    s.rect(0xb7b8b2,u,8.52,.087,.79,.725)
    s.rect(ivory,u,8.535,.1,.567,.526)
    if(near)for(const y of [4.57,4.812])for(let q=-3;q<=3;q++)s.rect(0x979994,u+q*.244,y,.095,.131,.172)
  }
  if(angle)entrance(g,b,e,near)
}

function entrance(g,b,e,near){
  const p=venueWall(g,b,near,e),u=e.length*.5,d=b.doors.find(q=>q.id===2124),h=d.stairs.height
  steps(p,u,d.stairs,true,0x989893)
  p.arch(0xafa99e,u,h-.02,.245,4.123,4.07,1.781)
  p.arch(ivory,u,h,.273,3.767,3.918,1.641)
  p.arch(iron,u,h,.303,3.06,3.762,1.402)
  p.arch(glass,u,h,.333,2.821,3.615,1.365)
  doors(p,u,h,.369,2.575,2.29,iron,0x7994a5)
  for(let q=-2;q<=2;q++)p.rect(iron,u+q*.428,h+2.691,.36,.045,q?1.082:1.49)
  p.box(iron,u,4.937,.546,5.696,.086,1.268)
  p.box(0x1a324d,u,5.31,.211,4.18,.659,.462)
  if(near)caption(p,u,5.31,.459,4.014,.612,'TRAVELLINE','#192c45','#f1f3fc')
  // An open book above the centre bay recalls the printing house.
  p.box(0x52616e,u,11.967,.402,4.091,.108,.188)
  const leaf=(side,width,h,depth,tone)=>{
    const point=(x,y)=>p.point(u+side*x,11.987+y,depth)
    const a=point(0,.01),b=point(width,.105),c=point(width,h),d=point(0,.689)
    p.batch.quad(tone,a,...(side>0?[b,c,d]:[d,c,b]))
  }
  for(const sign of [-1,1]){
    leaf(sign,1.888,.514,.418,0x414749)
    leaf(sign,1.681,.657,.433,0xb2b5b1)
    leaf(sign,1.543,.793,.444,0x3a424b)
    leaf(sign,1.328,.967,.457,0x89887e)
    leaf(sign,1.128,1.164,.464,0x373c3f)
    leaf(sign,1.062,1.08,.474,0xadb3af)
  }
  p.box(iron,u,12.333,.486,.054,.795,.057)
}

export function printCourt62(g,b,near){
  for(const [i,t]of b.decks62.entries()){
    const s=venueWall(g,b,near,{x:t.x,z:t.z,angle:Math.atan2(-t.nx,t.nz)})
    steps(s,0,t,false,0xb08d65)
    const inc=(t.depth-t.start)/t.count
    for(let k=0;k<t.count;++k){
      const height=t.height*(1-k/t.count),d=t.start+(k+.5)*inc
      s.box(i?0x9b886d:0xc39c73,0,height-.007,d,t.half*2+.024,.052,inc+.055)
      s.box(blue,0,height-.092,d+inc*.5,t.half*2,.087,.043)
    }
    if(!i){
      s.box(blue,0,.172,.028,t.half*2,.253,.069)
      for(let j=0;j<12;j++)s.box(0xaa7b4e,(j-5.5)*.665,.384,.02,.635,.194,.076)
      continue
    }
    s.box(blue,0,2.347,.138,6.838,4.313,.227)
    s.rect(iron,0,2.506,.265,6.515,3.681)
    s.rect(0x465059,0,2.506,.299,6.245,3.443)
    if(near){
      s.rect(0x254979,0,2.507,.322,5.906,3.228)
      caption(s,0,2.493,.35,4.477,.714,'TRAVELLINE','#254979','#e0ecfc')
    }
  }
}

export function pressWall(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  if(b.travel62||b.pressWing62)printer(g,b,e,i,w,s,near,face)
  else dwellings(b,e,i,w,s,near,face)
}
