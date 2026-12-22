import {display} from './retail-fixtures.js'
import {clockFace} from './station-board.js'
import {text} from './press.js'

const iron=0x241d19,bronze=0xad7a35,fur=0x6a4328,red=0xb62220

// Small sports memorabilia display beside the bar. The bear wears a
// fictional home-team shirt and is built entirely of batched room props.
function mascot(f){
  f.box(0x453531,0,1.386,.052,2.064,2.771,.104)
  f.box(0x464e30,0,1.411,.109,1.876,2.561,.03)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const y=.469+i*.452,x=s*(.721+.046*Math.sin(i))
      f.ball(i===3?red:0xffe6c6,x,y,.169,.149,.153,.151)
      f.box(i===3?0xffe6c6:red,x,y,.239,.084,.013,.012,0,.316*s)
    }
    const y=s===1?2.459:.842
    f.rod(0xc89155,.17*s,y,.191,.062,1.058,.062,0,1.571)
    f.rod(0x946335,.466*s,y,.197,.107,.606,.107,0,1.571)
    f.rod(0xdeb27f,-.351*s,y,.191,.097,.027,.097,0,1.571)
  }
  f.rod(iron,0,.063,.713,1.12,.126,1.063)
  f.rod(bronze,0,.141,.713,1.094,.04,1.045)
  f.ball(fur,0,.679,.716,.808,1.195,.701)
  f.ball(red,0,1.217,.711,.919,.852,.772)
  for(const s of [-1,1]){
    f.ball(fur,s*.219,.383,.781,.327,.556,.459)
    f.ball(fur,s*.241,.229,.963,.316,.171,.39)
    f.ball(red,s*.387,1.336,.806,.262,.376,.303,0,.283*s)
    f.ball(fur,s*.409,1.196,.981,.238,.257,.479,0,0,.341)
    f.ball(fur,s*.387,1.134,1.151,.215,.158,.17)
    f.ball(fur,s*.214,2.017,.811,.136,.169,.13)
    f.ball(iron,s*.214,2.017,.846,.097,.108,.103)
  }
  f.ball(fur,0,1.659,.757,.612,.655,.602)
  f.ball(fur,0,1.914,.814,.574,.502,.59)
  f.ball(0xa77852,0,1.855,1.078,.368,.262,.343)
  f.ball(iron,0,1.907,1.209,.181,.113,.096)
  for(const s of [-1,1])f.ball(iron,s*.131,1.988,1.043,.044,.052,.044)
  f.label('home-team',136,104,(ctx,w,h)=>{
    ctx.fillStyle='#b62220';ctx.fillRect(0,0,w,h)
    text(ctx,'ЙОШКА',w/2,24,124,'bold 28px sans-serif')
    text(ctx,'12',w/2,73,114,'bold 59px sans-serif')
  },0,1.269,1.087,.314,.241)
  f.block(0,.638,1.136,1.287)
}
export function bulldog(r){
  const k=r.kit,x=r.width*.5-2.243,y=r.height-.73,z=1.893
  mascot(display(r,-r.width*.5+1.184,-r.depth*.5))
  r.lighting.color.set(0xffc28b)
  // The pendant hangs off the same brick pier which bounds the aisle.
  k.box(iron,x-.603,y,z,.957,.059,.069)
  k.box(iron,x-.396,y-.153,z,.486,.057,.046,0,.653)
  k.rod(iron,x-.978,y-.099,z,.071,.18,.071)
  const clock=r.clock={minute:0,tick(t){
    const minute=Math.floor(t)%1440
    if(minute===clock.minute)return false
    clock.minute=minute
    return true
  }}
  clockFace(r,clock,x-.978,y-.564,z+.08,.787,true)
  // A canopy of warm lights, emitted by the existing unlit box batch.
  for(let i=-6;i<=6;i++){
    const u=i*.282
    k.box(iron,u,r.height-.118,0,.009,.011,9.74)
    for(let j=-12;j<=12;j++){
      const h=r.height-.138-.006*Math.cos(j*.513+i)
      k.lamp((i+j)%3?0xffb352:0xffebc3,u,h,j*.388,.038,.049,.038)
    }
  }
}
