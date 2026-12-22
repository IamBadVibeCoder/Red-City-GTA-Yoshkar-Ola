import {desk,display} from './retail-fixtures.js'
import {text} from './press.js'

const navy=0x142444,blue=0x172b6a,ink=0x142037,white=0xf5eddb,chrome=0xc4c6c6,seat=0x1d3255

// Curved metallic counter, a backlit navy wall, timber planters and
// low lounge chairs. Only the public reception is modelled.
export function travelReception62(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const rear=display(room,0,-d*.5)
  rear.box(navy,0,h*.5,.014,w-.06,h-.035,.013)
  rear.box(ink,0,h*.535,.056,4.573,h*.93,.089)
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const m=[0x888d91,0x93979a,0xacb0b0,0x969da4,0xb7b9b8,0xbac0bf,0x9a9fa1][Math.min(6,Math.round(6*i/10))]
      rear.box(m,s*(2.335+.096*i),h*.5,.071,.097,h-.046,.08)
    }
    rear.box(0x2851ad,1.773*s,1.283,.122,.061,2.489,.054)
    rear.box(white,s*2.166,2.957,.164,.058,.067,.048)
    rear.box(0x343f54,s*3.931,h*.47,.071,.959,h*.94,.092)
    rear.box(chrome,s*3.687,.978,.172,.051,.591,.084)
  }
  rear.box(chrome,0,3.126,.157,6.884,.198,.127)
  rear.box(white,0,3.001,.192,6.532,.052,.054)
  rear.label('travel-r62',720,164,(g,W,H)=>{
    g.fillStyle='#111f45'
    g.fillRect(0,0,W,H)
    g.shadowColor='#4888ff'
    g.shadowBlur=5
    text(g,'TRAVELLINE',W*.5,H*.525,W*.91,'bold 92px Arial','#f7fcff')
  },0,2.306,.136,3.383,.773,false)
  desk(room,0x9fa3a8,chrome,2.832,true)
  for(let i=-16;i<=16;i++)k.box(i%2?0xa9aeb0:0xa2a7a9,i*.081,.536,z+.377,.079,.815,.013)
  for(const side of [-1,1]){
    const f=display(room,side*(w*.5-.124),.145,-side*Math.PI/2)
    f.box(blue,0,h*.52,.028,5.483,h*.96,.074)
    f.box(seat,-.262,.389,.681,2.681,.466,1.028)
    f.box(navy,-.262,.783,.309,2.68,.784,.269)
    for(const a of [-1,1])f.box(seat,-.262+1.291*a,.614,.697,.178,.779,1.044)
    f.block(-.262,.709,2.826,1.098)
    f.rod(chrome,-.654,.25,1.813,.094,.468,.092)
    f.rod(ink,-.654,.063,1.813,.51,.084,.51)
    f.rod(white,-.654,.51,1.813,.779,.043,.773)
    f.block(-.654,1.813,.768,.759)
    const u=1.978
    f.box(0xb1885d,u,.363,.481,1.252,.694,.873)
    f.block(u,.481,1.252,.873)
    for(let j=0;j<7;j++){
      const x=u+Math.sin(j*2.2)*.389,y=1.039+Math.abs(Math.cos(j*2.31))*.497
      f.rod(0x44622b,x,(y+.461)*.5,.462,.03,y-.476,.036)
      f.ball(j%3===0?0x769442:0x446642,x,y,.513+Math.cos(j)*.131,.332,.531,.272)
    }
  }
  // Standing lane down the middle stays clear from the door to the desk.
  for(const s of [-1,1]){
    k.box(navy,s*2.828,h-.107,0,.177,.144,d-.25)
    k.box(white,s*2.828,h-.187,0,.104,.019,d-.377)
  }
}
