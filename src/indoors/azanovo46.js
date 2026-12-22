import {print,text} from './press.js'
import {sign} from './finish.js'

// The small collection point shares a building with a much larger stock
// room. The desk is stepped down on the left. The fitting booth faces the
// checking table. See the four address photographs in city46-north.md.
export function azanovoCounter(room,booth){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const rear=-d/2,side=w/2,x=side-.51
  const panel=0xe6e1d8,oak=0xc9a677
  room.block(0,z,1.763,.671)
  for(const [u,b,ht]of [[-.619,.52,.79],[.257,1.22,1.077]]){
    k.box(panel,u,ht*.5,z,b,ht,.662)
    k.box(oak,u,ht,z,b+.013,.034,.683)
  }
  k.box(0xebe8e3,.14,1.266,z-.075,.553,.372,.03)
  k.box(0x174cb4,.679,1.346,z+.195,.205,.512,.075)
  k.box(0x2d5a99,.679,1.09,z+.194,.272,.032,.123)
  const screen=-side+.727
  k.box(0x3e3a38,screen,1.187,rear+.135,1.16,2.369,.097)
  for(let i=0;i<18;i++)k.box(i%2?0x2b2a2a:0x393638,screen+(i-8.5)*.064,1.16,
    rear+.217+(i%2)*.027,.073,2.284,.044)
  print(room,'ozon-az',253,419,(ctx,W,H)=>{
    ctx.fillStyle='#1353aa'
    ctx.fillRect(0,0,W,H)
    ctx.lineWidth=17
    ctx.strokeStyle='#ac145b'
    for(let i=-1;i<15;i++){
      const y=25+i*35
      ctx.beginPath()
      ctx.moveTo(-2,y)
      ctx.bezierCurveTo(95,y+12,108,y-83,W+12,y-48)
      ctx.stroke()
    }
    text(ctx,'OZON',W*.5,H*.395,W*.98,'900 75px Arial','#ffffff')
  },.161,h/2,rear+.128,1.682,h-.06)
  booth(room,-1,z+1.86,true,0)
  // Low wall radiator with exposed fins beside the booth.
  for(let i=0;i<12;i++)
    k.box(0xf6f1dc,-side+.174,.453,z+2.993+i*.082,.182,.615,.058)
  const centre=z+.46
  room.block(x,centre,.902,1.36)
  k.box(oak,x,.828,centre,.867,.047,1.36)
  for(const a of [-1,1])k.box(panel,x,.41,centre+a*.653,.855,.815,.027)
  k.box(panel,x,.35,centre+.361,.687,.64,.501)
  k.box(0x33302a,x,.042,centre+.361,.582,.08,.428)
  sign(room,side-.165,1.208,centre,1.207,.539,-Math.PI/2,0x1450ac,'ОТКРОЙ','НОВОЕ')
  k.box(panel,side-.11,1.106,centre+1.5,.105,2.212,.932)
  k.box(0xd0cdc4,side-.211,.947,centre+1.23,.063,.364,.051)
}
