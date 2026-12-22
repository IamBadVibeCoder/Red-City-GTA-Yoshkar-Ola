import {desk,display} from './retail-fixtures.js'
import {snackTray} from './taprooms62.js'
import {closeGlass} from './food-cases.js'
import {text,css} from './press.js'

const tin=0xbcbeb6,ivory=0xfff5dc,grey=0x312f2d,brown=0x66402a
const oak=0xa2693f,coal=0x211c19,gold=0xf5c53f,navy=0x253041
const white=0xf3f3eb,green=0x135736,water=0x204578

export function draughtDecor64(p,t){
  if(!p.tap)return
  if(/^хмель (?:и )?солод$/iu.test(t.name)){
    Object.assign(p,{fit64:'malt',accent:green,color:0xdfcbad,trim:brown,tiles:0xe6e5d7,
      evidence:t.saturn64==='hop'?'hall':'chain',cans:t.saturn64==='hop'})
  }else if(/^пивной\s*(?:№|N)\s*1$/iu.test(t.name)){
    Object.assign(p,{fit64:'first',accent:navy,color:0xdac6a6,trim:gold,tiles:0xcfbeb0,evidence:'part'})
  }else if(t.name==='Волна'&&t.saturn64==='wave'){
    Object.assign(p,{fit64:'wave',accent:water,color:0xe2e4dd,trim:tin,tiles:0xb9c6c6,evidence:'analogue'})
  }
}

// The label palette and individual taps follow the wooden counter at
// Zapadnaya 21. A tap can repeat a product. Use only items sold in this room.
function tapBoard(r,stock){
  const {width:w,depth:d,profile:p}=r
  const malt=p.fit64==='malt',ship=p.fit64==='first'
  const f=display(r,0,-d/2),length=w-1.736,span=length-.12
  const available=stock.filter(item=>item.section==='Разливное пиво'||item.section==='Сидр')
  const rows=malt?2:1,columns=Math.min(malt?19:14,Math.floor(span/(malt?.331:.423)))
  const dx=span/columns,background=malt?oak:ship?navy:0x6199c1
  f.box(background,0,1.375,.093,length,2.732,.16)
  for(let i=0;i<rows;i++){
    const y=malt?1.09+i*.627:1.428
    for(let j=0;j<columns;j++){
      const x=(j+.5-columns*.5)*dx,item=available[(i*columns+j)%available.length]
      const tint=malt?green:ship?0x9c6941:water
      f.box((i+j)%3===1?background:malt?0x965c37:ship?0x384356:0x437695,x,y+.064,.191,dx-.013,.592,.038)
      f.rod(tin,x,y,.285,.092,.183,.092,0,0,Math.PI*.5)
      f.rod(coal,x,y+.044,.371,.082,.201,.082)
      f.rod(tin,x,y-.088,.383,.033,.077,.033)
      f.rod(malt?coal:ship?gold:white,x,y+.09,.382,.074,.144,.074)
      f.label('craft-ticket-'+item.id,132,107,(g,W,H)=>{
        g.fillStyle=css(tint);g.fillRect(0,0,W,H)
        g.fillStyle=css(ivory);g.fillRect(3,62,W-6,H-65)
        text(g,item.title,W*.5,23,W-7,'bold 21px Arial',white)
        text(g,item.unit+'   •   18+',W*.5,44,W-5,'16px Arial',white)
        text(g,item.price+' ₽',W*.5,85,W-6,'bold 33px Arial',grey)
      },x,y+.208,.415,Math.min(.287,dx-.034),.212)
    }
    f.box(tin,0,y-.188,.293,length-.012,.048,.329)
  }
  f.box(p.accent,0,2.539,.21,length+.024,.522,.092)
  f.label('tap64-title',541,72,(g,W,H)=>{
    g.fillStyle=css(p.accent);g.fillRect(0,0,W,H)
    text(g,p.brand.toLocaleUpperCase('ru-RU'),W*.5,38,W-19,'bold 35px Georgia',ship?gold:ivory)
  },0,2.54,.259,length-.125,.488,false)
  f.lamp(0xffecc9,0,2.268,.252,length-.084,.023,.091)
  r.block(0,-d*.5+.208,length,.436)
  if(malt){
    for(let i=0;i<Math.floor(length/.148);i++){
      const x=(i+.5)*.148-length/2
      const color=[0xe9c44a,0x38694b,0x8e4633,0x222325][i%4]
      f.rod(0x4e301e,x,2.179,.261,.079,.151,.079)
      f.rod(color,x,2.172,.261,.087,.089,.087)
      f.rod(0x382317,x,2.282,.261,.044,.091,.044)
    }
    f.box(brown,0,2.093,.261,length,.036,.196)
  }
}

function counterArt(f,p,width){
  const malt=p.fit64==='malt',wave=p.fit64==='wave'
  f.label('counter64',519,151,(g,W,H)=>{
    g.fillStyle=css(malt?brown:p.accent);g.fillRect(0,0,W,H)
    if(wave){
      for(let j=0;j<4;j++){
        g.beginPath()
        for(let x=0;x<=W;x+=4)g.lineTo(x,29+j*29+15*Math.sin(j*.5+x*.0314))
        g.strokeStyle=j%2?'#679bcc':'#3c6caa';g.lineWidth=7;g.stroke()
      }
    }else{
      for(let i=1;i<14;i++){
        g.fillStyle=malt?'#50341f':'#333b48'
        g.fillRect(i*W/14,0,3,H)
      }
    }
    text(g,p.brand,W*.5,H/2,W-25,'bold 61px Georgia',p.fit64==='first'?gold:ivory)
  },0,.427,.39,width-.033,.562)
}

// The naval scenes printed on the walls of Пивной №1 are drawn here
// on a small repeating canvas rather than sampled from the photo.
function ships(r){
  const f=display(r,0,-r.depth*.5)
  for(const s of [-1,1]){
    f.label('clipper',155,438,(g,W,H)=>{
      g.fillStyle='#dbcaae';g.fillRect(0,0,W,H);g.lineWidth=1.6
      for(let j=0;j<3;j++){
        const y=55+139*j
        g.strokeStyle='#665746'
        for(let k=0;k<3;k++){
          const x=42+k*35,z=y+Math.abs(k-1)*11
          g.beginPath();g.moveTo(x,z-24);g.lineTo(x,y+54);g.stroke()
          for(let a=0;a<3;a++){
            const l=z-19+a*18
            g.beginPath();g.moveTo(x-13,l);g.lineTo(x+14,l);g.lineTo(x+11,l+14)
            g.quadraticCurveTo(x+2,l+8,x-13,l+14);g.quadraticCurveTo(x-9,l+6,x-13,l);g.stroke()
          }
        }
        g.beginPath();g.moveTo(12,y+50);g.lineTo(137,y+50);g.lineTo(114,y+66);g.lineTo(33,y+66)
        g.closePath();g.fillStyle='#705d4c';g.fill()
        for(let x=15;x<=W-9;x+=17)g.fillRect(x,y+69+(x%5),12,2)
      }
    },s*(r.width*.5-.433),1.536,.047,.813,2.502)
  }
}

function corridor(r){
  const {width:w,depth:d,height:h,profile:p}=r
  for(const dir of [-1,1]){
    const f=display(r,dir*(w/2-.022),0,-dir*Math.PI/2)
    if(dir>0){
      const rows=5
      for(let j=0;j<rows;j++){
        for(let i=0;i<16;i++){
          const x=d*(i-7.5)/16
          f.box([0x974930,0x703125,0x61332a,0x7d4239][(i+j*3)%4],x,h-.08-j*.151,.02,d/16-.013,.138,.034)
        }
      }
    }else{
      for(let i=-1;i<=1;i++)f.box(brown,i*d*.295,h-.39,.048,.081,.732,.069)
      f.box(brown,0,h-.696,.048,d-.121,.057,.06)
      f.box(brown,0,h-.107,.048,d-.121,.073,.06)
    }
  }
  if(!p.cans)return
  // At this branch only, a short strip of cans is also on display by the till.
  const length=Math.min(2.824,w*.4),x=length*.36
  const f=display(r,0,r.zCounter)
  for(let i=0;i<6;i++){
    const u=x-.705+i*.132,c=[green,gold,navy,0xa04028][i%4]
    f.rod(c,u,1.105,.077,.109,.191,.109)
    f.rod(tin,u,1.208,.077,.113,.013,.113)
    f.box(0xf1ebcb,u,1.105,.132,.066,.059,.012)
  }
}

export function counter64(r,stock){
  const {profile:p,width:w,zCounter:z}=r
  const width=Math.min(w*.391,2.824),f=display(r,0,z),malt=p.fit64==='malt'
  desk(r,malt?brown:p.accent,p.fit64==='wave'?ivory:grey,width)
  tapBoard(r,stock)
  counterArt(f,p,width)
  if(malt)corridor(r)
  if(p.fit64==='first')ships(r)
  if(w>6.36&&p.fit64!=='first'){
    const len=Math.min(2.338,(w-width)*.5-.886)
    snackTray(r,-(width+len)*.5-.058,z-.064,len,['fish-dried','squid-rings','sliced','meat-sticks'])
    closeGlass(r)
  }
}
