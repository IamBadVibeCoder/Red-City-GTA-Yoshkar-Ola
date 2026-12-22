import {text} from './press.js'
import {display,desk} from './retail-fixtures.js'
import {dark,keyboard,lcd} from './tech-stock.js'

// A new graphic for the screens and the sign. No photographs, licensed
// characters or art from published games are used on the walls.
function poster(g,u,y,v,w,h,name){
  g.label('cyber',480,212,(c,W,H)=>{
    c.fillStyle='#16171d';c.fillRect(0,0,W,H)
    c.lineWidth=2;c.strokeStyle='#374550'
    for(let i=0;i<18;i++)for(let j=0;j<9;j++){
      c.beginPath()
      for(let k=0;k<7;k++){
        const a=k*Math.PI/3
        c.lineTo(31*i+20*Math.cos(a),35*j+20*Math.sin(a)+(i%2)*17)
      }
      c.stroke()
    }
    const glow=c.createRadialGradient(W/2,H*.36,0,W/2,H*.5,188)
    glow.addColorStop(0,'#ff401e99');glow.addColorStop(1,'#ff3e1a00')
    c.fillStyle=glow;c.fillRect(0,0,W,H)
    c.fillStyle='#e84821'
    for(let i=-4;i<=4;i++)c.fillRect(W/2+i*14-5,H*.4,10,-(63-i*i*3))
    text(c,name.toUpperCase(),W*.5,H*.587,W*.89,'900 61px Arial','#ff692d')
    text(c,'К И Б Е Р А Р Е Н А',W*.5,H*.827,W*.69,'700 20px Arial','#f1f1f1')
  },u,y,v,w,h,false)
}

function station(g,u,i){
  const line=i%3===0?0xf94835:0x688cee
  lcd(g,u,.764,-.147,i,.653,true)
  keyboard(g,u-.03,.764,.161,true,.411)
  g.ball(0x302a31,u+.242,.783,.157,.068,.054,.102)
  g.lamp(line,u+.242,.81,.157,.009,.004,.046)
  // PC underneath the worktop, twin illuminated cooling fans.
  g.box(0x16171f,u+.404,.365,-.081,.206,.513,.433)
  for(const a of [-1,1]){
    g.rod(0xdd2b2c,u+.404,.362+.122*a,.14,.16,.022,.16,0,0,Math.PI/2,false)
    g.rod(dark,u+.404,.362+.122*a,.154,.102,.018,.102,0,0,Math.PI/2)
  }
  // Gaming chair with a raised headrest and separate side bolsters.
  const v=.826+.048*(i%3)
  for(let j=0;j<3;j++)g.box(0x11151d,u,.072,v,.646,.045,.047,j*Math.PI/3)
  g.rod(0x424652,u,.247,v,.09,.395,.09)
  g.box(0x16181d,u,.454,v,.48,.105,.47)
  g.box(dark,u,.883,v+.213,.406,.783,.12,0,0,.125)
  g.box(0x1e202b,u,1.321,v+.26,.308,.181,.105,0,0,.125)
  g.box(0x91a6b0,u,1.338,v+.326,.135,.021,.015)
  for(const s of [-1,1]){
    g.box(0x292d37,u+s*.148,1.215,v+.241,.121,.319,.136,0,s*.381,.12)
    g.box(0x383c46,u+s*.217,.957,v+.169,.07,.372,.16,0,s*.054,.118)
    g.box(0x16181d,u+s*.226,.657,v-.068,.047,.061,.254)
    g.box(0x292c36,u+s*.226,.544,v-.068,.033,.208,.052)
  }
}

export function arena(room){
  const {width:w,depth:d,height:h,zCounter:z,kit:k}=room
  const name=room.scene.name,club=room.profile.code==='hardmode'
  const back=display(room,0,-d/2)
  poster(back,0,2.351,.061,4.417,1.967,name)
  desk(room,0x15181f,0x3b4146,2.64)
  for(const side of [-1,1]){
    const wall=display(room,side*w/2,0,-side*Math.PI/2)
    poster(wall,0,1.986,.067,3.737,1.776,name)
    // Closely spaced light strips cross the walls and the ceiling.
    for(const mid of [-d*.339,d*.319])for(let i=-1;i<=1;i++){
      const Z=mid+i*.685
      k.lamp(0xd7e9ff,side*(w*.5-.087),h*.5,Z,.049,h-.059,.055)
      k.lamp(0xd7e9ff,side*w*.25,h-.046,Z,w*.5-.062,.031,.053)
    }
    k.lamp(0xaddefa,side*(w/2-.078),.227,0,.03,.046,d-.14)
  }
  const span=w*.5-2.03,n=Math.max(1,Math.min(club?6:5,Math.floor(span/1.055)))
  const depth=d-6.73
  const rows=Math.max(1,Math.min(club?4:3,Math.floor(depth/2.827)))
  for(let row=0;row<rows;row++){
    const Z=z+1.86+row*depth/rows
    for(const s of [-1,1]){
      const seats=row===0&&club?Math.min(n,3):n
      const length=seats*1.056
      const g=display(room,s*(Math.min(1.576,w/2-length-.032)+length/2),Z)
      g.block(0,.419,length,1.856)
      g.box(dark,0,.727,0,length,.074,.865)
      g.lamp(0xa6d7f0,0,.729,.433,length,.033,.015)
      for(let j=0;j<=seats;j++)g.box(0x1d2127,(j-seats*.5)*1.056,.351,.019,.041,.694,.792)
      for(let j=0;j<seats;j++)station(g,(j-(seats-1)*.5)*1.056,j+row)
      if(club&&row===(s===1?2:1)){
        const index=s===1?1:seats-2
        const [x,,z]=g.point((index-(seats-1)*.5)*1.056,0,.849+.048*((index+row)%3))
        ;(room.waiting??=[]).push({x,z,variant:s===1?2:1,seated:.507,speed:0,yaw:0,phase:row*2.7})
      }
    }
  }
  if(club&&rows===4){
    for(const s of [-1,1])lcd(display(room,s*5.56,-d*.5+.131),0,1.374,.129,s+1,2.031)
  }
}
