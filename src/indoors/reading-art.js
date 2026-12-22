import {text} from './press.js'
import {display} from './retail-fixtures.js'
import {casework,oak,pile,white,black,paper} from './reading-fit.js'

const pi=Math.PI,sides=[-1,1]
const colors=[0xf1ba22,0x68ad3f,0xcd3879,0x0d8096,0xb53128]
export function rug(room){
  display(room,0,room.depth*.5-3.277).label('mosaic',321,197,(c,w,h)=>{
    c.fillStyle='#77523c'
    c.fillRect(0,0,w,h)
    for(let i=0;i<13;i++)for(let j=0;j<8;j++){
      c.fillStyle=i===0||i===12||j===0||j===7?(i+j)%2?'#72462f':'#ebd4b8':'#f9e3ca'
      c.fillRect(3+i*24.4,1+j*24.4,23.5,23.5)
    }
    for(let r=56;r>0;r-=7){
      c.fillStyle=r%2?'#eadaad':'#82533e'
      c.beginPath();c.arc(w/2,h/2,r,0,pi*2);c.fill()
    }
  },0,.012,0,4.92,3.012,true,-pi/2)
}
function castle(k,p){
  for(let i=-1;i<2;i++){
    const u=i*.937
    const base=i===0?2.104:1.795
    casework(k,u,.099,.928,i+2,p,i===0?6:5,true)
    for(const s of sides){
      const x=u+s*.229
      k.box(0x9d3632,x,base+.186,.294,.666,.083,.543,0,-s*.691)
      k.box(0x693936,x,base+.169,.559,.676,.04,.031,0,-s*.691)
      for(let j=0;j<8;j++){
        const f=j/8
        k.box(0xf7ebd8,u+s*f*.436,base+.121-f*.174,.417,.093,.37-f*.362,.171)
      }
    }
    k.ball(0x854429,u,base+.139,.521,.187,.178,.033)
    k.box(0xc38356,u,base+.134,.54,.016,.147,.011)
    k.box(0xc38356,u,base+.127,.541,.145,.016,.012)
  }
  k.box(0x83a148,0,.009,1.951,3.668,.017,3.434)
  for(const s of sides){
    const u=s*.543
    k.box(0xe6ba19,u,.584,2.053,1.061,.064,1.249)
    for(const j of sides)for(const h of sides)k.rod(black,u+j*.396,.284,2.053+h*.509,.039,.556,.041)
    for(const j of sides){
      const v=2.053+j*.816,color=colors[(s+1)+(j+1)]
      k.rod(0x8c9197,u,.175,v,.053,.349,.052)
      k.rod(0x8c9197,u,.031,v,.31,.033,.31)
      k.rod(color,u,.336,v,.354,.055,.354)
      k.box(black,u,.47,v+j*.169,.036,.331,.033)
      k.box(color,u,.582,v+j*.174,.311,.172,.051)
    }
    pile(k,u,.62,2.18,s+2,1)
  }
  k.block(0,2.058,2.16,2.064)
}

function mural(k,p){
  const tv=p.wing==='screen'||p.wing==='round'
  const w=p.code==='ruem'?1.079:2.931
  const h=w*.566,y=p.code==='ruem'?1.524:1.911
  k.box(tv?black:0xe6d4bb,0,y,.077,w+.095,h+.088,.089)
  k.label('mural',446,264,(c,W,H)=>{
    c.fillStyle='#f6eadb';c.fillRect(0,0,W,H)
    if(p.wing==='tree'){
      c.strokeStyle='#884826';c.lineWidth=21;c.beginPath();c.moveTo(W/2,H);c.lineTo(W/2,H*.4);c.stroke()
      for(let i=0;i<37;i++){
        c.fillStyle=['#86a340','#568342','#319353','#aeaf45'][i%4]
        c.beginPath()
        c.ellipse(W/2+131*Math.sin(i*2.7),74+48*Math.cos(i*5.2),41,27,i,0,pi*2)
        c.fill()
      }
    }else if(p.wing==='wings'){
      for(const s of sides)for(let i=0;i<9;i++){
        const t=i*.091,a=t-.131
        const x=W/2+s*(55+85*(1-t))
        c.fillStyle=i%4===0?'#dca227':i%4===1?'#2369ad':'#579ac4'
        c.beginPath()
        c.ellipse(x,(.318+.559*t)*H,92-53*t,14,-s*(.827-a),0,pi*2)
        c.fill()
      }
    }else{
      c.fillStyle='#e7a841';c.beginPath();c.arc(W*.37,H*.358,74,0,pi*2);c.fill()
      for(let i=0;i<13;i++){
        c.fillStyle=i%2?'#314f57':'#59817b'
        c.beginPath();c.moveTo(i*39-61,174);c.lineTo(i*39-21,54+55*Math.sin(i*3.47))
        c.lineTo(i*39+35,174);c.fill()
      }
      c.fillStyle='#608892';c.fillRect(0,170,W,22)
      text(c,'Притоки Малой Кокшаги',W/2,224,351,'bold 24px Georgia',black)
      return
    }
    for(const s of sides){
      c.save();c.translate(W/2,157);c.rotate(-s*.14)
      c.fillStyle='#3f5d6e';c.fillRect(s>0?0:-66,0,66,79)
      c.fillStyle='#fff9e6';c.fillRect(s>0?2:-64,-4,62,77)
      for(let j=0;j<8;j++){c.fillStyle='#b88a5d';c.fillRect(s>0?9:-58,7+j*7,48,1)}
      c.restore()
    }
  },0,y,.128,w,h,!tv)
  if(tv)k.box(black,0,y-h*.5-.034,.115,w+.167,.052,.113)
}
function roundTable(k,p){
  for(let i=0;i<3;i++){
    const u=Math.cos(i*2.093)*.657,v=1.926+Math.sin(i*2.093)*.623
    const c=p.code==='fil19'?white:colors[2-i]
    k.rod(c,u,.62,v,1.039,.074,1.057)
    k.rod(0xafb3b0,u,.317,v,.108,.617,.108)
    k.rod(0xafb3b0,u,.027,v,.473,.041,.473)
    pile(k,u,.658,v,3+i,1)
    const x=u*1.961,z=1.926+(v-1.926)*1.99
    k.rod(black,x,.174,z,.164,.338,.169)
    k.rod(p.chair,x,.339,z,.511,.241,.509)
    k.ball(p.chair,x*1.135,.51,1.926+(z-1.926)*1.146,.465,.482,.179,-i*2.093+pi*.5)
  }
  k.block(0,1.92,3.47,3.12)
}

export function displays(room,x,z,yaw){
  const k=display(room,x,z,yaw),p=room.profile
  if(p.wing==='castle'){castle(k,p);return}
  if(['screen','tree','round','wings','easel'].includes(p.wing))mural(k,p)
  else{
    casework(k,-.688,.073,1.363,47,p,6)
    casework(k,.688,.073,1.363,57,p,6,true)
  }
  if(p.wing==='round'){roundTable(k,p);return}
  const color=p.wing==='cloth'?0x409b58:p.desk
  const v=1.788
  k.box(color,0,.723,v,2.146,.094,.912)
  for(const s of sides){
    k.box(p.desk,.975*s,.354,v,.071,.694,.822)
    k.box(paper,s*.571,.774,v-.083,.438,.013,.289)
    if(p.wing==='yarn'){
      for(let i=0;i<5;i++){
        const u=(.281+i*.12)*s
        k.ball(colors[i],u,.838,v+.14,.119,.132,.122)
        for(let l=0;l<4;l++)k.rod(white,u,.843,v+.125+l*.017,.12,.004,.119,0,-.254,pi*.51)
      }
    }else{
      for(let i=0;i<4;i++)k.rod(colors[i],s*(.47+i*.059),.791,v-.106,.018,.193,.018,0,.237*s,pi*.5)
      pile(k,s*.317,.772,v+.184,s+1,2)
    }
  }
  if(p.wing==='cloth')k.box(color,0,.371,v+.423,2.137,.71,.043)
  if(p.wing==='tree'||p.wing==='craft'){
    k.rod(oak,0,.861,v,.147,.18,.148)
    for(let i=0;i<6;i++)k.rod(colors[i%5],.043*Math.sin(i),.964,v+.046*Math.cos(i),.019,.237,.02,0,.344*Math.sin(i))
  }
  k.block(0,v,2.153,.921)
}
