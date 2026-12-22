import {display,desk} from './retail-fixtures.js'
import {bottle} from './food-display.js'
import {brick} from './restaurant-decor.js'
import {surface} from './retail-surface.js'
import {eating} from './night-furniture.js'
import {text} from './press.js'

const iron=0x251d1e,wood=0x704022,gold=0xfebf65,red=0xe2453a,pi=Math.PI

function mural(c,w,h){
  c.fillStyle='#452821'
  c.fillRect(0,0,w,h)
  for(let i=0;i<37;i++){
    c.strokeStyle=['#a03c32','#f3c977','#aeb37c','#291c1b','#a1bfbf'][i%5]
    c.lineWidth=2+(i*19)%12
    c.beginPath()
    for(let j=0;j<4;j++){
      const x=w*(.5+.472*Math.sin(i*j+7*i)),y=h*(.5+.473*Math.cos(i*j+5*i))
      if(j)c.lineTo(x,y)
      else c.moveTo(x,y)
    }
    c.stroke()
  }
}
function letters(c,w,h){
  c.fillStyle='#1f181a'
  c.fillRect(0,0,w,h)
  c.shadowBlur=15
  c.shadowColor='#ff6c17'
  text(c,'ALIBI',w*.5,h*.51,w*.96,'900 126px sans-serif','#ffd35d')
}

// Long left-hand counter, glowing mirrored bottle shelves and a return for
// the register. Use a single bartender and maintain a clear path to them.
export function alibi61(r){
  const {kit:k,width:w,depth:d,height:h}=r
  const side=w*.5,run=8.343,middle=.406
  const left=display(r,-side,middle,pi/2),right=display(r,side,middle,-pi/2),end=display(r,0,-d*.5)
  desk(r,iron,wood,5.3)
  brick(end,0,h*.5,.047,w,h,true)
  end.label('alibi',392,168,letters,0,2.095,.079,2.573,1.147,false)
  for(const s of [-1,1]){
    end.box(iron,s*2.7,1.335,.148,1.78,2.669,.293)
    end.block(s*2.7,.189,1.781,.387)
    for(let j=0;j<3;j++){
      const y=.967+j*.565
      end.box(wood,s*2.7,y,.272,1.697,.047,.293)
      end.lamp(gold,s*2.7,y+.462,.278,1.664,.038,.049)
      for(let i=0;i<6;i++)bottle(end,s*(2.086+i*.238),y+.027,.264,i+j)
    }
  }
  for(const f of [left,right])for(let i=-1;i<=1;i++)brick(f,i*d/3,h*.5,.025,d/3,h,true)
  left.box(iron,0,.517,1.379,run,1.02,.614)
  left.box(wood,0,1.035,1.362,run+.026,.089,.786)
  left.lamp(0xb156bd,0,.944,1.699,run-.071,.036,.038)
  left.box(iron,0,.448,.188,run,.877,.376)
  left.block(0,1.364,run,.772)
  left.block(0,.21,run,.418)
  for(let j=-1;j<=1;j++){
    const u=j*2.536
    left.box(iron,u,1.607,.084,2.218,1.438,.067)
    for(let n=0;n<2;n++){
      const y=.961+n*.552
      left.box(wood,u,y,.241,2.355,.051,.324)
      left.lamp(red,u,y+.471,.196,2.276,.056,.117)
      for(let i=-4;i<=4;i++)bottle(left,u+.24*i,y+.02,.295,j+4+i+n)
    }
    right.label('wall-alibi',285,312,mural,u,1.513,.037,2.228,2.701)
    for(const s of [-1,1]){
      const x=u+s*.55
      left.lamp(gold,x,2.488,1.05,.17,.285,.17)
      left.rod(iron,x,2.937,1.05,.031,.632,.031)
      left.rod(iron,x,.367,2.036,.061,.69,.061)
      left.rod(iron,x,.056,2.036,.414,.096,.414)
      left.rod(0x743c32,x,.747,2.036,.429,.117,.429)
      left.block(x,2.036,.409,.409)
    }
  }
  r.fabric=surface(r,'Сиденья')
  for(let j=-1;j<=1;j++)eating(r,side-1.189,middle+2.533*j,j===0,2)
  r.fabric.finish()
  for(let n=-2;n<=2;n++){
    const z=n*2.445
    k.box(iron,0,h-.107,z,w,.158,.138)
    k.lamp([0x319ba0,0xff8429,0x585def,0xff475e,0x426681][n+2],0,h-.215,z,.143,.071,.138)
  }
}
