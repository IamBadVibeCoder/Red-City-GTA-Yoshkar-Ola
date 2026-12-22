import {Wall} from './masonry.js'
import {tileUV} from './district-textures.js'

export function notice(w,x,y,d){
  w.box(0x444642,x,y,d,.633,.642,.077)
  w.rect(0x8e7d66,x,y,d+.046,.569,.572)
  for(const [u,v,c] of [[-.149,.103,0xd3cdbf],[.018,.126,0xeee7d2],[.139,-.086,0xc0ad83],[-.094,-.126,0xb5c4ba]]){
    w.rect(c,x+u,y+v,d+.052+u*.002,.161,.223)
    for(let i=0;i<4;i++)w.rect(0x736962,x+u,y+v+.07-.032*i,d+.057,.124-i*.007,.013)
  }
}
export function intercom(w,u,y,d,near){
  w.box(0x171d1e,u,y,d,.139,.328,.068)
  w.rect(0x9a9d97,u,y,d+.036,.119,.306)
  w.rect(0x212c2a,u,y+.088,d+.041,.089,.073)
  w.rect(0x93d9a1,u,y+.09,d+.046,.046,.021)
  if(near){
    for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)w.rect(0x3f4544,u+i*.032,y+.018-j*.031,d+.043,.022,.021)
    w.ring(0x343737,u,y-.111,d+.046,.022,0,9)
  }
}
const tones=[0x343c40,0x355457,0x465043,0x6a4940,0x424e60,0x584e42]
export function residentialDetails(g,w,d,b){
  const key=b.id+Math.floor(d.u||0)
  const metal=tones[key%tones.length]
  for(const side of [-1,1])w.box(metal,.717*side,1.204,.108,.073,2.44,.203)
  w.box(metal,0,2.614,.155,.435,.169,.174)
  w.rect(0xffe6be,0,2.609,.246,.361,.099)
  intercom(w,-.451,1.302,.173,false)
  if(b.levels>=4&&key%3===0)notice(w,-1.022,1.544,.097)
  if(b.levels>=3&&key%2){
    for(const side of [-1,1])w.bar(metal,[side*.723,2.358,.978],[side*.723,2.023,.124],.026,4)
  }
}

// Four stairwells with independent steel doors, cast concrete canopies,
// inset panels and shallow treads. Dimensions are shared with collision.
export function polevayaPorch(g,d){
  const {x,z,nx,nz,stairNo:n}=d
  const w=new Wall(g.use('details'),x,z,Math.atan2(-nx,nz))
  const step=g.world.steps(x+.95*nx,z+.95*nz)
  const steel=[0,0x39464d,0x305653,0x464747,0x3e504b][n],rail=0x3c4748,stone=0xaaa18f
  const {half,height:h,start,depth,count}=step
  const label=(title,u,y,v,width,height,bg,ink)=>{
    const [a,,b]=w.point(u,y,v)
    g.sign(title,a,y,b,nx,nz,width,height,bg,ink)
  }
  const grain=(u,y,v,width,height,c)=>{
    const a=width*.5,b=height*.5
    g.use('district').quad(c,w.point(u-a,y-b,v),w.point(u+a,y-b,v),w.point(u+a,y+b,v),w.point(u-a,y+b,v),tileUV(7),.87)
  }
  for(let i=0;i<count;i++){
    const t=h*(i+1)/count,l=depth-i*(depth-start)/count
    w.box(0x80776d,0,t*.5,l*.5,2*half+.203,t,l)
    grain(0,t-h/count*.5,l+.008,2*half+.209,h/count,0xc6bfb4)
    w.box(stone,0,t-.021,l*.5,2*half+.234,.043,l+.034)
  }
  w.box(0x55514b,0,h+.022,.698,1.39,.041,.623)
  for(let i=-5;i<=5;i++)w.rect(0x262b29,i*.108,h+.021,1.011,.016,.034)
  w.box(0x544d42,0,h+1.231,.076,1.787,2.462,.224)
  w.box(0x1e2728,0,h+1.191,.191,1.516,2.365,.037)
  for(const side of [-1,1]){
    w.box(0x9f907b,side*.848,h+1.215,.186,.202,2.482,.421)
    grain(side*.848,h+1.215,.398,.201,2.457,0xddcbae)
    const u=side*half
    for(const v of [.232,start,depth-.103]){
      const hh=v>start?.144:h
      w.box(rail,u,hh+.421,v,.051,.906,.051)
    }
    for(const rise of [.397,.865]){
      w.bar(rail,[u,h+rise,.232],[u,h+rise,start],.029)
      w.bar(rail,[u,h+rise,start],[u,.144+rise,depth-.103],.031)
    }
    w.bar(steel,[u,2.221,.152],[u,2.827,1.498],.037)
    w.box(rail,u,2.534,.137,.076,.658,.101)
  }
  for(const [u,width] of [[-.493,.417],[.218,.964]]){
    w.box(steel,u,h+1.118,.211,width,2.188,.056)
    for(const y of [.264,1.118,1.983])w.rect(0x222f32,u,h+y,.244,width-.093,.032)
    w.rect(0x192728,u,h+.041,.251,width-.035,.095)
  }
  w.box(0x374443,-.16,h+1.064,.273,.127,.461,.066)
  w.box(0xb2b1a2,-.164,h+1.064,.327,.039,.249,.056)
  for(const y of [.318,1.069,1.973])w.cylinder(rail,.694,h+y,.271,.028,.102)
  intercom(w,-.51,1.573,.269,true)
  w.box(0x484739,0,2.735,.292,.583,.161,.172)
  w.rect(0xffe9ba,0,2.73,.387,.5,.102)
  w.box(0x878174,0,2.941,.762,2.647,.206,1.694)
  grain(0,2.941,1.612,2.638,.197,0xc4b49f)
  w.box(0x454947,0,3.073,.749,2.735,.076,1.798)
  w.box(0x5c635e,0,3.013,1.647,2.744,.119,.058)
  for(const u of [-.934,.934])w.box(0x696b64,u,2.829,.817,.092,.146,1.417)
  notice(w,-1.299,1.782,.111)
  label('ПОДЪЕЗД '+n,.005,2.376,.267,.808,.205,'#243744','#f0efdc')
  label('ДОМОФОН',.152,2.158,.261,.52,.123,'#31444a','#d7dace')
  if(n===1||n===4)label('ПОЛЕВАЯ',1.49,2.488,.115,.913,.281,'#294f7d','#eae8db')
  label('3',1.666,2.102,.115,.497,.424,'#294f7d','#eae8db')
  // High service pipe and brackets leave the door and landing clear.
  w.bar(0x867969,[-1.786,2.882,.194],[-1.28,2.882,.194],.043)
  w.bar(0x867969,[-1.786,.521,.194],[-1.786,2.882,.194],.043)
  for(const h of [.88,2.491])w.box(rail,-1.786,h,.109,.126,.046,.222)
}

// Pavlenko. The lower entrance sits between the two glazed first-floor
// loggias. Treads and handrail anchors come from the physical staircase.
function roundedHood(w,h){
  const y=h+2.641
  const side=(i,d)=>w.point(1.43*Math.cos(Math.PI*i/10),y+.51*Math.sin(Math.PI*i/10),d)
  for(let i=0;i<10;i++){
    const a=side(i,.099),b=side(i+1,.099),c=side(i+1,1.426),d=side(i,1.426)
    w.batch.quad(0x9c4931,a,b,c,d)
  }
  for(const d of [.201,.739,1.454])w.ring(0x5c3022,0,y,d,1.467,1.39,10,0,Math.PI,.362)
  for(const side of [-1,1]){
    w.bar(0x673b2c,[side*1.38,h+1.723,.12],[side*1.38,y,1.335],.027,6)
    w.bar(0x673b2c,[side*1.401,y,.096],[side*1.401,y,1.455],.036,6)
  }
}

export function panelPorch(g,p,b){
  const {x,z,nx,nz,panelCourt:pc}=p
  const w=new Wall(g.use('details'),x,z,Math.atan2(-nx,nz))
  const a=g.world.steps(x+.95*nx,z+.95*nz)
  const {half,height:h,start,depth,count}=a
  const top=.62+.116*count+(b.h-.62-.116*count)/b.levels
  const riser=h/count,grey=0x9d9588,steel=0x4e3a32
  const mint=b.id===13138,arch=b.id===462
  // The fifth and sixth landings at Pavlenko 11 have been
  // repainted separately. Both retain their paired metal doors.
  const paired=b.id===465&&(p.stairNo===6||p.stairNo===5)
  if(paired){
    const paint=p.stairNo===6?0xc4785e:0x9dbcac
    w.rect(paint,0,h+1.246,.067,3.019,2.52)
    for(const side of [-1,1]){
      const x=side*.747
      w.rect(steel,x,h+1.087,.078,1.017,2.194)
      w.rect(side===1?0x585f66:0x493d39,x,h+1.071,.096,.952,2.124)
      w.box(0x82766b,x-side*.331,h+1.02,.134,.032,.222,.073)
      w.cylinder(paint,side*half,h,1.305,.066,2.468,.066,6)
    }
    intercom(w,0,h+1.217,.124,true)
    w.box(0xbab5a8,0,h+2.434,.754,3.16,.135,1.51)
    w.box(0x797265,0,h+2.516,.759,3.236,.047,1.56)
  }else{
    w.rect(mint?0x93aa97:arch?pc.tint:pc.balcony,0,top/2,.055,2.978,top)
    w.rect(0x44332e,0,h+1.09,.076,1.725,2.24)
    for(const [u,width] of [[-.31,.957],[.49,.587]]){
      w.rect(steel,u,h+1.079,.099,width,2.108)
      w.rect(mint?0x5d6862:arch?0x8c4a3b:0x554039,u,h+1.056,.117,width-.1,1.93)
    }
    w.box(0xb3ada1,.024,h+1.021,.151,.041,.271,.093)
    intercom(w,-.993,h+1.318,.165,true)
    if(mint)notice(w,-.447,h+2.694,.128)
    else notice(w,1.093,h+1.473,.127)
    if(arch)roundedHood(w,h)
    else if(mint){
      for(const side of [-1,1])w.box(0xb6c4ac,1.373*side,top/2,.811,.18,top,1.55)
      w.box(0xabb7a8,0,top-.074,.853,3.126,.196,1.735)
      w.box(0x45473c,0,top+.032,.876,3.185,.047,1.789)
    }else{
      const transom=top-h-2.54
      w.rect(0x524335,0,top-.168-transom/2,.074,1.342,transom)
      w.rect(0x313939,0,top-.168-transom/2,.086,1.242,transom-.071)
      w.rect(0xa6a090,0,top-.168-transom/2,.094,.038,transom)
      w.box(0x706b60,0,top-.11,.432,3.012,.164,.911)
    }
  }
  w.rect(0xffe6b9,0,h+2.291,.145,.284,.09)
  for(let i=0;i<count;i++){
    const y=h-i*riser,len=start+(depth-start)*(i+1)/count
    w.box(0x756c61,0,y-riser/2,len/2,2*half,riser,len)
    w.box(grey,0,y-.025,len/2,2*half+.065,.05,len+.037)
  }
  if(count>=3)for(const side of [-1,1]){
    const u=side*half,c=paired?0x914f43:arch?0x874936:mint?0x475a51:0xa59358
    for(const d of [.23,start,depth-.08]){
      const foot=d>start?riser:h
      w.box(c,u,foot+.41,d,.046,.846,.046)
    }
    w.bar(c,[u,h+.82,.23],[u,h+.82,start],.035,5)
    w.bar(c,[u,h+.82,start],[u,riser+.82,depth-.08],.035,5)
  }
  const [aX,,aZ]=mint?w.point(.364,h+2.449,.145):w.point(.968,h+2.305,.146)
  g.sign('№ '+p.stairNo,aX,h+(mint?2.449:2.305),aZ,nx,nz,.509,.254,'#202e41')
}
