import {display} from './retail-fixtures.js'
import {billiards} from './night-muller.js'
import {tables66,rack66,lounge66} from './bar-dining66.js'

const sides=[-1,1],pi=Math.PI,black=0x201c1f,green=0x193730,steel=0x9e958a
const red=0xc92529,chestnut=0xa85835,cream=0xf5ebd7

function name(c,w,h){
  c.fillStyle='#efe6d3';c.fillRect(0,0,w,h)
  c.translate(w*.495,h*.509)
  c.rotate(-.116)
  c.shadowBlur=10;c.shadowColor='#f76630'
  c.textAlign='center';c.textBaseline='middle'
  c.font='italic 900 111px serif'
  c.fillStyle='#bf2623'
  c.fillText('Смена',0,0,w*.86)
  c.beginPath();c.moveTo(-.407*w,52);c.quadraticCurveTo(-.162*w,39,w*.436,41)
  c.lineWidth=7;c.strokeStyle='#c42821';c.stroke()
}
function carpet(c,w,h){
  c.fillStyle='#8f3227';c.fillRect(0,0,w,h)
  for(const inset of [5,11,33,38]){
    c.strokeStyle='#ecc170';c.lineWidth=3;c.strokeRect(inset,inset,w-2*inset,h-2*inset)
  }
  for(let i=0;i<15;i++)for(let j=0;j<9;j++){
    const x=22+26*i,y=22+26*j
    c.fillStyle=i*j%2?'#4c3237':'#dfa055'
    c.beginPath();c.moveTo(x,y-9);c.lineTo(x+8,y);c.lineTo(x,y+9);c.lineTo(x-8,y);c.fill()
  }
}
function lampArray(r){
  const k=display(r,r.width*.5,2.267,-pi/2)
  k.box(black,0,1.941,.07,2.564,2.422,.125)
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const x=i*.434,y=1.927+j*.413
    k.rod(steel,x,y+.09,.194,.081,.101,.078)
    k.rod(red,x,y+.025,.194,.143,.128,.148)
    k.lamp(0xe23132,x,y-.038,.234,.127,.106,.107)
    k.lamp(0xff9e8d,x+.036,y-.019,.292,.027,.039,.025)
  }
}
function lamps(r){
  const k=r.kit,w=r.width,d=r.depth,h=r.height
  for(const s of sides){
    const x=s*(w/2-.56)
    k.box(0x7d7774,x,h-.312,-.439,.388,.369,d-.914)
    for(let i=-2;i<=2;i++){
      k.box(steel,x,h-.314,i*2.35,.416,.39,.066)
      const z=2.183*i
      k.rod(0x3e322d,x,h-1.071,z,.021,1.178,.021)
      k.rod(0xb07d4f,x,h-1.683,z,.064,.125,.061)
      k.lamp(0xffc984,x,h-1.839,z,.184,.198,.192)
    }
  }
}
function mirror(f,u){
  f.box(black,u,1.888,.082,.923,1.622,.117)
  f.box(0x849898,u,1.889,.14,.886,1.561,.039)
  f.box(0xb99f82,u,2.371,.17,.885,.158,.016)
  f.box(0x43545a,u+.189,1.83,.166,.081,1.431,.022)
  f.box(0xb6b8ad,u-.189,1.876,.166,.142,1.497,.015)
  f.box(steel,u,2.778,.21,.92,.35,.038,0,0,.49)
}
export function smena66(r){
  const {kit:k,width:w,depth:d,height:h}=r
  r.lighting.color.set(0xffdfb9)
  // Two-tone walls, mirrors and the red cursive sign between the café
  // tables and the billiard area. Furniture follows the independent aisles.
  const back=display(r,0,-d*.5),far=display(r,0,d*.5,pi)
  const left=display(r,-w*.5,0,pi/2),right=display(r,w*.5,0,-pi/2)
  for(const f of [back,far,left,right]){
    const len=f===back||f===far?w:d
    f.box(green,0,.973,.036,len,1.947,.071)
  }
  back.box(0x26252c,0,h*.5,.109,5.688,h,.121)
  back.box(0xebe4db,0,2.641,.194,5.491,.426,.11)
  const bar=lounge66(r,0,r.zCounter,5.367,chestnut,black)
  for(let i=-9;i<=9;i++)bar.box(0x743c26,.278*i,.509,.39,.017,.826,.027)
  for(const s of sides){
    rack66(back,1.512*s,2.347,black,0xf6d8a4,.85)
    bar.box(black,2.684*s,1.711,-.306,.107,3.396,.118)
    bar.box(black,2.684*s,3.368,-1.052,.117,.146,1.522)
    if(s<0)bar.box(0xc7834f,s*2.511,.521,-.996,.364,1.046,1.143)
    if(s<0)bar.block(2.511*s,-.998,.362,1.153)
    for(let i=0;i<3;i++){
      const u=(1.354+i*.32)*s
      bar.rod(0xc9a466,u,1.269,-.241,.047,.516,.046)
      bar.box(cream,u,1.569,-.241,.112,.187,.135)
    }
  }
  bar.box(black,0,3.363,-.304,5.451,.131,.14)
  bar.lamp(0xffd5a7,0,3.264,-.261,5.316,.068,.216)
  mirror(back,4.189)
  right.label('smena-script',456,168,name,-2.576,2.658,.129,4.776,1.932,false)
  for(let j=0;j<4;j++)mirror(left,-3.891+2.626*j)
  lampArray(r)
  lamps(r)
  for(const [x,z,busy] of [[-4.324,-3.528,true],[-4.324,-.588,false],[-4.324,2.381,true],
    [-2.121,4.606,false],[3.528,4.442,false]])tables66(r,x,z,1,busy)
  // Red patterned rug, American pool table and suspended conical lamps.
  const x=3.032,z=-.318
  const couch=display(r,-w/2,0,pi/2)
  couch.box(chestnut,.199,.386,.216,8.981,.72,.432)
  couch.box(0x824123,.199,.859,.094,8.975,.533,.186)
  couch.block(.199,.219,8.983,.443)
  k.box(0x912e23,x,.018,z,4.308,.034,2.873)
  const rug=display(r,x,z)
  rug.label('smena-rug',408,252,carpet,0,.037,0,4.212,2.791,true,-pi/2)
  billiards(r,x,z,false)
  const wall=display(r,w/2,-4.358,-pi/2)
  for(let i=0;i<4;i++){
    const u=i*.274
    wall.rod(0xd2a562,u,1.128,.124,.033,1.811,.031)
    wall.rod(black,u,.489,.124,.037,.498,.038)
  }
  for(const y of [.222,1.731])wall.box(0x512d25,.397,y,.144,1.109,.061,.19)
}
