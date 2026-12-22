import {css,text} from './press.js'
import {display} from './retail-fixtures.js'
const paper=0xf5f2ea,ink=0x30405a,leaf=0x6aaa4d,red=0xcd3c38,gold=0xf1b644
function box(c,x,y,w,h,col){c.fillStyle=css(col);c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){
  c.fillStyle=css(col);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function ribbon(c,col,path){
  c.fillStyle=css(col);c.fill(new Path2D(path))
}

export function header(room){
  const {profile:p,scene:{name},height:h,depth:d,width:w}=room
  const back=display(room,0,-d/2),spot=Math.min(2.443,h-.712)
  const city=['marx','petrov','lobach'].includes(p.code)
  const label=p.code==='medal'?'МЕДалеДЕНТ':name.length>49?(
    p.code==='mtk'?'Микрохирургия глаза':p.station?'Регистратура':'Ветеринарный центр'):name
  const width=Math.min(w*.61,4.52,Math.max(2.24,label.length*.19))
  const wall=p.code==='marx'?0xdac29e:p.code==='petrov'?0xd4eae7:p.color
  const tile=p.code==='belaya'||p.code==='lobach'
  if(p.code==='lobach'){
    for(let i=0;i<18;i++){
      const side=i*.24-w*.31
      back.box(i%2?0xd4b68f:0xd9bf9f,side*.5+w*.13,2.788-i*.092,.045,w*.72-Math.abs(side)*.8,.079,.055)
    }
  }else if(p.code==='belaya'){
    for(let i=0;i<19;i++)back.box(i%3?0xb3835a:0xbb8a66,-1.62+i*.069,h/2,.056,.067,h-.1,.038)
  }else if(city){
    back.box(wall,0,h*.53,.043,w*.57,h*.944,.074)
  }
  const co=tile?0x916b36:p.code==='marx'?0xe9e9df:p.code==='petrov'?0x668986:p.accent
  const face=tile?0xf9f1e4:wall
  const offset=p.code==='belaya'?.88:0
  back.box(face,offset,spot,.111,width+.088,.668,.047)
  back.label('header-care',448,109,(c,W,H)=>{
    box(c,0,0,W,H,face)
    if(p.code==='medal'){
      ribbon(c,p.accent,'M169 11Q232 50 296 11Q246 73 190 44Z')
      ribbon(c,red,'M176 18Q203 49 248 47Q211 77 176 18Z')
    }else if(p.code==='mtk'){
      ribbon(c,p.accent,'M165 29Q221 -21 278 29Q221 82 165 29Z')
      dot(c,222,29,25,paper);dot(c,222,29,15,p.accent);dot(c,217,23,4,paper)
    }
    const sign=p.code==='medal'||p.code==='mtk'
    const y=sign?85:63,font=city?'700 84px Georgia':sign?'bold 36px Arial':'bold 64px Arial'
    text(c,label,W/2+2,y+2,W-16,font,city?0x877363:0xb9b5b1)
    text(c,label,W/2,y,W-16,font,co)
  },offset,spot,.136,width,.641)
}

export function slope(f,width,base){
  f.label('ripple',330,73,(c,W,H)=>{
    box(c,0,0,W,H,base)
    ribbon(c,0xca7330,'M20 0L295 0C135 23 142 101 59 59Q16 32 20 0')
    ribbon(c,0xef900e,'M19 0L291 0C131 20 138 99 58 57Q15 31 19 0')
  },0,.518,.382,width-.034,.824)
}

export function foam(f,w,base,accent){
  f.label('foam',456,117,(c,W,H)=>{
    box(c,0,0,W,H,base)
    ribbon(c,accent,'M0 78C33 38 62 113 113 62S180 40 222 68S285 103 325 47S392 0 456 69V117H0Z')
    for(let i=0;i<12;i++)dot(c,13+i*37,i%2?33:14,3+i%3,[gold,accent,0xeccba8][i%3])
  },0,.75,.031,w,1.42)
}

export function grove(f,base,style){
  f.label('trees',216,192,(c,W,H)=>{
    box(c,0,0,W,H,base)
    dot(c,39,39,22,gold)
    for(let n=0;n<6;n++)dot(c,n*43,H,41+(n%2)*13,n%2?0x9eca5f:0x78a441)
    if(style==='mill'){
      box(c,117,91,36,64,0xd39847)
      ribbon(c,red,'M108 92L135 62L161 92Z')
      box(c,127,129,12,26,ink)
      c.save();c.translate(135,104)
      for(let j=0;j<4;j++){c.rotate(Math.PI*.5);box(c,-3,-54,5,55,ink);box(c,0,-53,8,35,paper)}
      c.restore()
    }else{
      box(c,112,83,13,83,0x965724)
      for(let i=0;i<5;i++){
        const a=i/5*Math.PI*2,x=117+38*Math.cos(a),y=76+32*Math.sin(a)
        dot(c,x,y,28,[0x80a347,0x44905a,leaf][i%3])
        dot(c,x+3,y,6,i%2?red:gold)
      }
      dot(c,117,76,23,leaf)
    }
    dot(c,62,132,17,0xe99033);dot(c,62,111,12,0xffac3a)
    dot(c,59,107,2,ink);dot(c,67,107,2,ink)
    box(c,58,115,10,3,red)
  },0,1.635,.029,1.56,1.398)
}
