import {display,desk} from './retail-fixtures.js'
const black=0x202126,wood=0x91542b,light=0xca8956,steel=0xa38f81
const pi=Math.PI,sides=[-1,1]
function neon(c,w,h){
  c.fillStyle='#88552f';c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
    c.fillStyle='#653a21';c.fillRect(0,i*h/6,w,2)
  }
  c.translate(w*.5,h*.51)
  c.rotate(-.083)
  c.font='italic 69px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=7;c.strokeStyle='#ec2115';c.shadowColor='#ff180a';c.shadowBlur=15
  c.strokeText('Hookah Place',0,0)
  c.fillStyle='#fcdebe';c.fillText('Hookah Place',0,0)
}

function checker(f){
  f.box(0x261d1e,0,.63,0,.554,.044,.554)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=(i-3.5)*.064,z=(j-3.5)*.064
    if((i+j)%2===0)f.box(0xe4c18b,x,.654,z,.064,.006,.064)
    else if(j<2||j>5)f.rod(j<2?0xa63327:0xd9cbb2,x,.673,z,.049,.045,.049)
  }
}
function tea(f){
  for(const s of sides){
    f.rod(black,.223*s,.674,.145*s,.097,.124,.092)
    f.rod(0x95512e,.223*s,.737,.145*s,.08,.008,.08)
  }
  f.rod(0x5d3529,.159,.701,-.144,.184,.174,.18)
  f.rod(black,.159,.797,-.144,.16,.03,.165)
  f.rod(0x6a462c,.042,.736,-.144,.049,.153,.045,0,.876)
  f.box(0x39211f,.259,.72,-.144,.047,.107,.041)
}
function glassware(f){
  f.rod(0x588483,-.533,.719,.061,.16,.223,.171)
  f.rod(0x435f57,-.533,.814,.061,.215,.059,.212)
  f.rod(steel,-.533,.998,.061,.036,.331,.033)
  f.rod(black,-.533,1.176,.061,.183,.022,.184)
  f.rod(0xce8851,-.533,1.234,.061,.104,.096,.104)
  for(const [x,y,a,l] of [[-.581,.916,1.002,.142],[-.655,.823,.335,.164],[-.656,.698,-.34,.112]])
    f.rod(black,x,y,.067,.017,l,.017,0,-a)
}
function seat(f,z,color){
  const s=Math.sign(z)
  f.box(black,0,.174,z,1.737,.33,.648)
  f.box(color,0,.391,z,1.763,.165,.67)
  f.box(color,0,.613,z+s*.302,1.773,.782,.167,0,0,.11*s)
  for(const t of sides){
    f.box(color,t*.826,.444,z,.14,.481,.674)
    f.box(black,t*.826,.686,z,.149,.042,.692)
  }
  for(const y of [.634,.794,.935]){
    for(let i=0;i<6;i++)f.box(0x17181c,-.581+.238*i,y,z+s*.218,.032,.031,.023)
  }
}
function table(r,x,z,kind,occupied){
  const f=display(r,x,z),leather=kind===2?0x642e30:0x353538
  for(const s of sides){
    seat(f,s*.845,leather)
    if(occupied)r.waiting.push({
      variant:s===1?10:17,x:x+.201,z:z+s*.811,yaw:s===1?0:pi,seated:.471,speed:0,
      phase:s===1?1.82:.733,table:{snack:true,side:s,height:.614,distance:.811}
    })
  }
  f.box(0x292427,0,.57,0,1.453,.082,.761)
  f.rod(black,0,.278,0,.114,.547,.114)
  f.rod(black,0,.034,0,.583,.045,.591)
  if(kind===1)checker(f)
  else{
    tea(f)
    if(!occupied)glassware(f)
  }
  f.block(0,0,1.796,2.497)
}
function booth(f){
  f.box(0xb9afa4,0,1.55,.062,4.876,3.088,.126)
  for(let j=0;j<15;j++){
    const y=.117+j*.21
    f.box(0x8e8477,0,y,.131,4.823,.012,.014)
    for(let i=-5;i<5;i++)f.box(0x8e8477,i*.446+(j%2)*.214,y+.105,.131,.011,.197,.014)
  }
  f.box(0x211d2b,0,1.693,.163,1.972,1.164,.092)
  f.box(0x271c33,0,1.691,.213,1.817,1.009,.013)
  // Two opposing paddles and a score on the small screen.
  f.lamp(0x51c4bf,-.812,1.516,.229,.036,.232,.021)
  f.lamp(0xdf4949,.812,1.899,.229,.035,.23,.021)
  for(let j=0;j<6;j++)f.lamp(0xbfc4b9,0,1.274+.161*j,.233,.014,.078,.016)
  f.lamp(0xe8ecde,-.411,1.737,.229,.052,.052,.017)
  for(const s of sides){
    const u=s*2.319
    f.box(black,u,1.296,.804,.111,2.588,1.56)
    f.block(u,.804,.111,1.56)
  }
}

export function hookah67(r){
  const w=r.width,d=r.depth,h=r.height
  const back=display(r,0,-d/2),right=display(r,w/2,0,-pi/2),left=display(r,-w/2,0,pi/2)
  r.lighting.color.set(0xffc7aa)
  for(const f of [left,back]){
    const len=f===back?w:d
    f.box(wood,0,h*.5,.024,len,h,.052)
    for(let i=0;i<13;i++)f.box(0x704128,0,.124+.271*i,.058,len,.012,.017)
  }
  back.label('hookah67-sign',512,156,neon,0,2.342,.091,3.258,.996,false)
  back.box(0x352323,0,.864,.154,3.672,1.718,.191)
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    const x=(i-6)*.25,y=.749+.271*j
    back.box(i%2?0x63302d:0x3e282d,x,y,.276,.243,.245,.169)
    back.box(i%4?0xdbbca0:0xc67652,x,y,.363,.179,.048,.009)
  }
  back.block(0,.189,3.672,.394)
  desk(r,0xb87a4d,0xc79962,3.831)
  const k=display(r,0,r.zCounter)
  for(let i=-12;i<=12;i++)k.box(0x644333,i*.144,.391,.399,.011,.526,.041)
  for(const z of [-3.234,.112,3.533]){
    table(r,-2.637,z,z<0?2:0,z>2)
    if(z<2)table(r,2.546,z,z<0?1:0,z>0)
    const f=display(r,-2.637,z)
    f.box(0x835337,0,.034,0,2.232,.057,2.852)
    f.lamp(0xff7c39,1.118,.045,0,.013,.028,2.833)
  }
  const screen=display(r,w/2,4.309,-pi/2)
  booth(screen)
  table(r,2.588,4.309,1,false)
  for(let i=0;i<17;i++){
    const u=-5.543+i*.391
    right.box(i%2?wood:light,u,h/2,.137,.134,h,.164)
    if(i%3===0)right.lamp(0xc15f26,u+.118,1.761,.146,.019,2.315,.026)
  }
  for(const s of sides){
    for(let i=0;i<6;i++){
      const z=-5.589+2.271*i
      k.rod(ironColor,s*2.467,h-.431,z-r.zCounter,.028,.851,.028)
      k.rod(ironColor,s*2.467,h-.921,z-r.zCounter,.242,.193,.233)
      k.lamp(0xffce98,s*2.467,h-1.026,z-r.zCounter,.211,.024,.215)
    }
  }
}
const ironColor=0x35343a
