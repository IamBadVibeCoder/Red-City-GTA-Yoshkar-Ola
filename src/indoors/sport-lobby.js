import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {plaque} from './hardware-desk.js'
import {chrome,ink,white,pi,sides,medals} from './sport-floor.js'

// Two very different public cloakrooms in the official VDYO and DVVS
// panoramas. The open side facing the pool is a cutaway in both rooms.
function tile(r,z,blue){
  const k=r.kit
  k.box(0xaa9e91,-4,.011,z+4.4,11.02,.015,8.802)
  const floor=surface(r,'Плитка · фойе')
  const base=blue?0xf0e9ce:0xe9e6d9
  const stripe=blue?0x597698:0x84a983
  const accent=blue?0xd9a12a:0xe8c893
  for(let i=0;i<30;i++)for(let j=0;j<24;j++){
    const u=i%10,v=j%12
    const outer=(!blue&&u===8||u===0||u===9||v===0||v===11)
    const inner=u>=3&&u<=6&&v>=3&&v<=8&&(u===3||u===6||v===3||v===8)
    const c=outer?stripe:inner?accent:base
    const x=-9.5+11*(i+.5)/30,t=z+8.8*(j+.5)/24,d=.1805
    floor.quad(floor.point(c,x-d,.023,t-d),floor.point(c,x-d,.023,t+d),
      floor.point(c,x+d,.023,t+d),floor.point(c,x+d,.023,t-d))
  }
  floor.finish()
  k.box(white,-4,3.271,z+4.4,11.05,.094,8.811)
  for(let i=1;i<17;i++)k.box(0xc8bcac,-9.5+11*i/17,3.217,z+4.4,.013,.018,8.81)
  for(let j=1;j<14;j++)k.box(0xc8bcac,-4,3.216,z+8.8*j/14,11,.019,.013)
  for(const x of [3,8,14])for(const v of [3,6,11]){
    const u=-9.5+11*(x+.5)/17,a=z+8.8*(v+.5)/14
    k.box(chrome,u,3.193,a,.657,.057,.642)
    for(let i=0;i<4;i++)k.lamp(0xfffcf1,u+(i-1.5)*.148,3.169,a,.119,.022,.576)
  }
}

function coats(f,color,blue){
  f.block(0,.847,7.23,1.869)
  f.box(color,0,1.614,0,7.23,3.226,.099)
  f.box(0xebe4d9,0,.52,1.53,7.13,.983,.432)
  f.box(blue?0x204aaa:0x7dba4a,0,.214,1.53,7.146,.318,.478)
  for(const x of [-3.23,-1.82,-.4,1.02,2.44])f.box(chrome,x,.648,1.752,.045,.737,.049)
  const top=blue?0xe5ae31:0xf7f4e3
  f.box(top,0,1.043,1.527,7.274,.079,.584)
  if(blue)f.box(top,0,.91,1.743,7.183,.066,.037)
  for(let j=0;j<3;j++){
    const u=(j-1)*2.1
    for(const s of sides)f.box(chrome,u+s,1.056,.597,.033,2.064,.044)
    f.box(chrome,u,2.078,.597,2.031,.034,.044)
    for(let i=0;i<6;i++){
      const x=u+(i-2.5)*.302
      f.box(0xfaf4dd,x,2.031,.592,.197,.16,.069)
      f.box(ink,x,2.03,.638,.064,.043,.012)
      f.box(0x57524b,x,1.87,.588,.019,.204,.023)
      for(const s of sides)f.box(0x726658,x+s*.065,1.751,.592,.16,.021,.022,0,-.624*s)
      if((j*6+i+(blue?1:0))%5===1){
        const c=[0x243841,0x3d4c61,0x914029][j]
        f.box(c,x,1.273,.608,.204,.954,.133)
        f.box(0x131b1e,x,1.289,.681,.017,.899,.018)
        for(const s of sides){
          f.box(c,x+.102*s,1.428,.646,.077,.62,.121,0,.068*s)
          f.box(ink,x+.053*s,1.196,.684,.068,.025,.02,0,.34*s)
        }
      }
    }
  }
  for(const s of sides){
    f.box(color,s*3.403,1.631,1.514,.342,3.244,.472)
    f.box(color,s*3.584,1.607,.759,.104,3.206,1.503)
    f.box(0x4e5b55,s*3.403,.117,1.514,.384,.18,.51)
    if(blue)f.box(color,s*2.821,2.686,1.51,.324,1.632,.459,0,.791*s)
  }
  if(blue)f.box(color,0,3.038,1.514,4.676,.444,.47)
  plaque(f,0,2.862,blue?1.759:.093,1.827,.322,'ГАРДЕРОБ',blue?0x27558d:0x498b41)
  for(const s of sides)f.box(0xe4e1db,1.912+s*.128,1.162,1.614,.223,.149,.21)
}

function lounge(r,blue,x,z,yaw,variant){
  const f=display(r,x,z,yaw)
  const c=blue?0x5790b3:0x85b73a
  const d=blue?0x3f779e:0x70a12b
  f.block(0,.069,2.306,1.015)
  for(const s of [-1,0,1]){
    const a=s*.751
    f.box(d,a,.255,0,.747,.317,.814)
    f.box(c,a,.408,.064,.74,.097,.744)
    f.box(c,a,.731,-.314,.746,.669,.23,0,0,-.126)
    for(const side of sides)f.box(chrome,a,.076,.287*side,.499,.102,.056)
  }
  const [u,,v]=f.point(0,0,.145)
  r.waiting.push({x:u,z:v,variant,yaw:pi-yaw,seated:.488,phase:.51*variant,phone:!!(variant%2),speed:0})
}

export function aquaticLobby(r){
  const blue=r.profile.code==='aqua'
  const z=r.depth*.5-8.8
  const high=r.height-.24
  r.canopy=(x,v)=>v>=z-.31&&x>=-9.83&&x<=1.83?2.99:
    x< -12.16&&x> -25.87&&v>=-9.37&&v<=9.37?3.59:
    x< -12.16&&x> -25.87&&v>=-27.64&&v<=-10.57?2.84:high
  const paint=blue?0x9b9487:0xf2da8a,edge=blue?0x999488:0x83cea5
  tile(r,z,blue)
  const rear=display(r,-5.641,z+.114)
  coats(rear,paint,blue)
  const side=display(r,-9.47,z+4.4,pi/2)
  side.box(paint,0,1.608,0,8.8,3.219,.126)
  side.block(0,.049,8.86,.186)
  side.box(blue?0x345276:0x538252,0,.091,.077,8.802,.15,.06)
  plaque(side,-.187,2.127,.086,1.996,.523,'ПЛАВАНИЕ',blue?0x375692:0x68873c)
  const post=display(r,-2.059,z+6.481)
  post.box(edge,0,1.609,0,.442,3.222,.449)
  post.box(0x596a69,0,.102,0,.478,.176,.481)
  post.block(0,0,.487,.484)
  for(let i=0;i<3;i++){
    post.box(0x356097,0,1.103+.308*i,.233,.361,.294,.014)
    post.box(white,0,1.084+.308*i,.243,.318,.212,.009)
    for(let j=0;j<3;j++)post.box(0x505664,0,1.039+.308*i+.043*j,.252,.232,.013,.007)
  }
  const accent=blue?0x244780:0x5c9833
  const guides=display(r,1.264,z+4.513,-pi/2)
  guides.block(0,0,8.519,.347)
  guides.box(0xe4dcc8,0,.334,0,8.527,.641,.156)
  guides.box(accent,0,.172,.074,8.526,.16,.063)
  for(const u of [-4.127,-.783,3.631])guides.box(edge,u,1.61,0,.264,3.22,.296)
  guides.box(chrome,0,1.09,0,8.495,.056,.076)
  guides.box(chrome,0,2.439,0,8.523,.067,.078)
  plaque(guides,-2.433,1.918,.054,1.564,.352,'ЧАША     ›',accent)
  lounge(r,blue,-4.225,z+2.493,0,7)
  lounge(r,blue,-8.866,z+4.732,pi/2,4)
  // The low setting keeps two seats. Place one by the entrance and
  // one in the stand so there is company at both ends of the room.
  r.waiting.unshift(...r.waiting.splice(-2,1))
  if(blue){
    const trophy=display(r,-4.641,z+8.386,pi)
    medals(trophy,0,.81,.046)
    trophy.block(0,.052,1.113,.51)
  }else{
    const open=display(r,-6.219,z+8.264,pi)
    for(let i=0;i<3;i++){
      const x=(i-1)*.349
      open.box(ink,x,.451,0,.19,.902,.186)
      open.box([0xba3e28,0xecad31,0x3d9b6b][i],x,1.076,0,.265,.368,.236)
      open.box(white,x,1.122,.125,.192,.15,.019)
      open.box(ink,x,1.301,0,.298,.092,.268)
      open.rod(chrome,x,.93,.153,.064,.081,.064,0,0,pi/2)
    }
    open.block(0,.036,1.147,.442)
  }
}
