import {display} from './retail-fixtures.js'
import {board} from './food-supermarket-front.js'

// The Kooperativnaya branch has a charcoal brick wall and a two-line amber
// neon sign above a wood wainscot. Only the sign and fridges are pictured.
export function ruemPinta66(r,span){
  const k=display(r,0,-r.depth*.5)
  k.label('ruem-neon',576,142,(g,w,h)=>{
    g.fillStyle='#322629';g.fillRect(0,0,w,h)
    for(let i=0;i<7;i++)for(let j=0;j<=7;j++){
      g.fillStyle=['#251c1b','#211c1a','#2e2221'][(i*5+j)%3]
      g.fillRect(j*84-(i%2)*42,i*21,81,18)
    }
    g.shadowColor='#f2690e';g.shadowBlur=15
    g.fillStyle='#45271d';g.lineJoin='round';g.font='italic 900 48px sans-serif';g.textAlign='center'
    for(const [a,x,y] of [['БУДЬ КАК ДОМА,',239,59],['ПУТНИК',386,116]]){
      for(const [c,size] of [['#f17106',7],['#ffdc62',4]]){
        g.strokeStyle=c;g.lineWidth=size;g.strokeText(a,x,y,w*.807)
      }
      g.fillText(a,x,y,w*.807)
    }
  },0,2.528,.239,Math.min(r.width-1.189,3.994),.938,false)
  const c=display(r,0,r.zCounter),dark=0x262021
  for(let i=0;i<19;i++)c.box([0x554843,0x443832,0x624f47][i%3],(i-9)*span/19,.492,.391,span/19-.004,.861,.031)
  c.box(dark,0,.487,.426,1.773,.423,.059)
  board(r,'ПИНТА ХАУС',0,.481,r.zCounter+.459,1.693,.363,dark,0,'#ffb92c',true)
}
