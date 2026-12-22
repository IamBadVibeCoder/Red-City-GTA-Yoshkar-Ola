import {apron} from './retail-base.js'
import {approachPath} from '../geo/walk.js'
import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {tileUV} from './district-textures.js'
import {random} from './mesh.js'

// Kirova 25. The two street elevations have full-height dark bay windows
// between panels of pale brick and ochre. The inner corner has shorter
// strips of glazing. Stock exterior and sign atlases are shared with town.
const coal=0x343135,outline=0x242428,steel=0x899093,flint=0x594a44
const sand=0xf5dfbc,cocoa=0xa98c75,coping=0x746e69
function face(t,id,c,x,y,d,w,h,ao=.92){
  const u=x-w/2,v=x+w/2,l=y-h/2,b=y+h/2
  t.batch.quad(c,t.point(u,l,d),t.point(v,l,d),t.point(v,b,d),t.point(u,b,d),tileUV(id),ao)
}
function entrance(g,s,t,u,p){
  // The door is at grade. No steps project into the approach. Only the
  // roof casts out over the public way.
  const d=g.world.layers.doors.at(p.x,p.z).find(d=>d.porch===p)
  const route=d&&approachPath(g.world,d)
  if(route){
    const to=route.path.at(-1),q=s.point(u,0,.412)
    g.use('paving').strip(0xe4d8c6,q[0],q[2],to.x,to.z,2.261,.00393,3.98,.232)
  }
  const ledge=2.536
  s.box(coal,u,2.844,.941,4.234,.306,1.933)
  s.box(steel,u,3.019,.923,4.288,.057,1.973)
  s.rect(0x1e2025,u,2.794,1.918,4.25,.126)
  s.box(0xffecc9,u,2.684,1.052,.541,.052,.214)
  s.box(0x352d2e,u,1.329,.112,2.066,2.663,.241)
  s.rect(0x41373a,u,1.225,.249,1.912,2.344)
  for(const k of [-1,1]){
    s.rect(outline,u+.414*k,1.252,.264,.798,2.234)
    // Dark glass with a curtain, reflected rectangles and a half-height
    // horizontal platform rail. Avoid using the retail window displays.
    face(t,k<0?25:24,0xa6ada3,u+.414*k,1.264,.278,.69,2.126)
    s.rect(0x584e45,u+.414*k,.501,.284,.695,.586)
    if(k<0){
      s.rect(0xffefd7,u-.483,1.513,.287,.24,.286)
      for(let j=0;j<7;j++)s.rect(0x92877d,u-.483,1.408+j*.034,.289,.219,.009)
    }
    s.box(outline,u+.409*k,1.274,.291,.708,.111,.094)
    s.box(0xbab8a7,u+.115*k,1.116,.387,.045,.528,.041)
    s.box(0x252326,u+k*1.173,1.361,.115,.245,2.72,.24)
  }
  s.box(0x8e8d85,u,.041,.421,2.164,.082,.871)
  for(let i=0;i<5;i++)s.box(0x363536,u,.085,.334+i*.083,1.689,.029,.064)
  s.box(steel,u+1.079,1.304,.293,.177,.434,.136)
  s.rect(outline,u+1.079,1.298,.364,.152,.381)
  s.rect(0x68ba96,u+1.079,1.411,.369,.126,.058)
  for(let n=0;n<12;n++)s.rect(0xafa99c,u+1.079+(n%3-1)*.039,1.334-.06*Math.floor(n/3),.371,.023,.032)
  const [x,,z]=s.point(u-1.566,0,.129)
  g.sign('25',x,2.14,z,p.nx,p.nz,.479,.425,'#234673')
  const [x2,,z2]=s.point(u,0,.249)
  g.sign('Кирова',x2,ledge,z2,p.nx,p.nz,1.051,.193,'#393537')
}
function facade(g,b,i,detail){
  const {x,z,angle,length:L,nx,nz}=edge(b.p,i)
  const s=new Wall(g.use('details'),x,z,angle),t=new Wall(g.use('district'),x,z,angle)
  const inside=i===0||i===5,end=i===1||i===4
  const bays=Math.round(L/(inside?3.381:3.231)),step=L/bays
  const h=b.h,base=3.478,pitch=(h-base-.613)/8
  const stairs=b.porches.filter(p=>p.i===i)
  const cutouts=b.doors.filter(d=>Math.abs((d.x-x)*nx+(d.z-z)*nz)<1.9)
    .map(d=>(d.x-x)*nz-(d.z-z)*nx)
  const rnd=random(52173+i)
  s.box(0x535053,L*.5,base*.5,-.047,L,base,.086)
  s.box(0x4d4643,L*.5,h+.032,0,L+.105,.141,.327)
  s.box(0x6a5546,L*.5,base+.009,.067,L+.115,.139,.194)
  if(detail){
    s.box(0x4c4946,L*.5,.204,.044,L,.388,.133)
    s.bar(0xcb9b4e,[0,base-.181,.208],[L,base-.181,.208],.051,6)
    for(let n=0;n<L-3;n+=11.33){
      const u=n+2.059
      s.box(coping,u,h+.351,-2.445,1.31,.683,.944)
      s.box(0x39383a,u,h+.729,-2.445,1.471,.145,1.099)
    }
  }
  for(let n=0;n<bays;n++){
    const u=(n+.5)*step,band=(n+(inside?0:1))%(inside?7:6)
    const blank=end&&(n===0||n===bays-1)
    const glass=!blank&&(band===0||!inside&&band===1)
    const accent=!blank&&!glass&&(band%3===0||band===4)
    const tint=glass?flint:accent?cocoa:sand
    const skip=cutouts.some(v=>Math.abs(v-u)<2.329)
    const exposure=glass?.731:accent?.017:.033
    face(t,0,coal,u,base*.5,0,step+.003,base,.59)
    if(!skip&&!blank){
      const w=glass?step*.894:1.694
      s.rect(outline,u,1.772,.034,w+.14,1.968)
      face(t,(glass?30:20)+n%10,0xc1b8aa,u,1.777,.051,w,1.847)
      if(detail)s.box(steel,u,.815,.117,w+.228,.071,.241)
    }
    const cap=glass?h+.439:h
    if(glass){
      s.box(coal,u,(base+cap)*.5,.319,step-.012,cap-base,.794)
      s.box(0x514b49,u,cap+.008,.337,step+.056,.138,.897)
    }
    const count=glass?8:detail?8:4
    for(let j=0;j<count;j++){
      const high=base+(cap-base)*(j+.5)/count
      face(t,glass?0:1,tint,u,high,exposure,step+.004,(cap-base)/count+.007,.895)
    }
    if(!glass&&accent){
      for(const sign of [-1,1])s.rect(sand,u+sign*step*.429,base+(h-base)*.5,.024,step*.145,h-base)
      for(let j=2;j<8;j+=3)s.rect(sand,u,base+pitch*j,.027,step,.793)
    }
    if(blank)continue
    for(let j=0;j<8;j++){
      const y=base+pitch*(j+(glass?.521:.531))
      const w=glass?step-.143:1.582,height=glass?pitch-.242:1.737
      const tile=(glass?30:20)+Math.floor(10*rnd())
      const d=exposure+.05
      // Retain every window at medium range to keep curtain and light
      // positions stable when the raised rims switch to the detailed mesh.
      if(detail)s.rect(outline,u,y,d-.019,w+.151,height+.187)
      const tone=glass?0x9ca1aa:0xc2bbb6
      face(t,tile,tone,u,y,d,w,height)
      if(detail&&glass){
        s.rect(coal,u,y-.335,d+.019,w,.102)
        s.rect(coal,u,y,d+.019,.082,height)
      }else if(detail&&j<3){
        s.box(0x807266,u,y-.949,d+.041,w+.194,.081,.259)
        if((n+j)%11===0){
          s.box(0xc8c6ba,u-.725,y-1.243,d+.198,.729,.432,.398)
          s.ring(0x696b6e,u-.836,y-1.241,d+.41,.175,.094,8)
        }
      }
    }
    if(detail&&glass)for(const r of [-1,1]){
      s.box(coal,u+r*(step-.085)*.5,(base+cap)*.5,.767,.086,cap-base,.201)
    }
  }
  if(detail)for(const p of stairs)entrance(g,s,t,p.u,p)
}
export function kirov(g,b,detail){
  for(let i=0;i<b.p.length/2;i++)facade(g,b,i,detail)
  g.use('details').horizontal(0x595557,b,b.h+.017)
  if(b.shopWalks)apron(g,b,detail)
}
