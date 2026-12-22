import {surface} from './retail-surface.js'
import {css,text} from './press.js'

const white=0xfffaeb,ink=0x202231,brass=0xc99c52,silver=0xb3c3cf
const soap=[0xefe8db,0x88af8e,0x284975,0xd66a8a,0xe49d48,0xb7d4d7,0x7d3445,0x74648d]
const care=[0xe7d2c0,0xcc6390,0xf2e5df,0x546d72,0xb8c69f,0x863c4b,0xede8e4,0x83a4ba]
const scent=[0x124039,0xf8eee1,0x352a3b,0xc96a6b,0xc5994b,0x773857,0x224455,0xf6d8b8]
const home=[0xfff0bf,0x134d91,0xdf423f,0xe5e8e4,0x7673b0,0xbee6f0,0x38866a,0xf4af32]
const lipstick=[0xba253b,0xd54d55,0x9d3330,0x9f1737,0xde8b82,0x791b32,0xc5616a,0x8e4760]
const colors={care,soap,home,scent,lipstick}
const names={
  care:['ЛЁН','ЛИЛИЯ','ОБЛАКО','ЛЁД','ТАЁЖНЫЙ','МАК','ПУДРА','ВОЛНА'],
  soap:['СОТЫ','ТОПОЛЬ','БРИЗ','ВЕСНА','ЦИТРУС','КАПЛЯ','РОЩА','ИРИС'],
  home:['УЮТ','ЛЁГКО','ПЕНА','ПЛЮС','БЛЕСК','ГЕЛЬ','ХВОЯ','ДОМ'],
  scent:['ЕЛЬ','МУСКУС','СУМЕРКИ','ПИОН','МЁД','ВИШНЯ','ОЗЕРО','ЯНТАРЬ']
}
const sub={soap:'мыло',care:'уход',home:'чистота',scent:'аромат'}
const light=new Set([0,2,4,5,7])

function stamp(f,u,y,v,w,h,kind,index,paint){
  const dark=kind==='scent'&&(index===0||index===2||index===6)
  const back=dark?paint:kind==='care'?0xedded0:0xfffae7
  const main=dark?0xe9c081:ink
  const line=dark?brass:light.has(index)?0x45495a:paint
  f.label('sample-'+kind+index,75,68,(c,W,H)=>{
    c.fillStyle=css(back);c.fillRect(0,0,W,H)
    if(kind==='scent'){
      c.strokeStyle=css(brass);c.lineWidth=2;c.strokeRect(2,2,W-4,H-4)
      text(c,'✧',W*.5,H*.23,W*.56,'bold 17px Georgia',line)
    }else{
      c.fillStyle=css(line);c.fillRect(0,0,W,7);c.fillRect(0,H-8,W,8)
      c.beginPath();c.arc(W*.5,H*.259,6,0,Math.PI*2);c.fill()
    }
    text(c,names[kind][index],W*.5,H*.488,W*.87,'bold 15px Arial',main)
    text(c,sub[kind],W*.5,H*.724,W*.91,'italic 12px Georgia',main)
  },u,y,v,w,h)
}

export function marker(f,u,y,v,index,kind='beauty'){
  const sale=index%4===0
  const color=sale?0xffce36:0xfff3e4
  f.label('rack-price-'+index+kind,49,26,(c,w,h)=>{
    c.fillStyle=css(color);c.fillRect(0,0,w,h)
    const value=(kind==='scent'?670:76)+index*37
    text(c,value+' ₽',w*.5,h*.586,w*.891,'bold 17px Arial',sale?0x952127:ink)
  },u,y,v,.112,.053)
}

// All tapered containers in a shop use one material. Each ring is a
// separate size and tint. The tops are capped, the bases sit on shelves.
export function toiletries(room){
  const geom=surface(room,'Флаконы, тестеры и косметика')
  function spin(f,u,y,v,w,d,h,levels,n=6){
    let last=null
    for(const [dy,width,paint] of levels){
      const ids=[]
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n
        ids.push(geom.point(paint,...f.point(u-Math.sin(a)*width*w,y+h*dy,v+Math.cos(a)*width*d)))
      }
      if(last)geom.strip(last,ids)
      last=ids
    }
    for(let i=1;i<n-1;i++)geom.tri(last[0],last[i+1],last[i])
  }
  function bottle(f,u,y,v,type,seed,large=false){
    const i=seed%8,paint=colors[type][i]
    const fragrance=type==='scent',cleaner=type==='home'
    const size=large?1.128:1
    const width=size*(cleaner?.069:fragrance?.054:.049)
    const depth=width*.824
    const h=size*(cleaner?.259:fragrance?.148:type==='care'&&i%3===0?.139:.216)+.006*(i%4)
    const cap=fragrance?(i%2?ink:brass):cleaner?(i%2?0xa82335:0x195478):i%2?ink:white
    const shoulder=fragrance&&i%2?.65:cleaner?.556:.702
    const boxy=fragrance&&i%3===0||cleaner&&i===5
    const rings=boxy?8:6
    spin(f,u,y,v,width,depth,h,[
      [0,fragrance?.78:1,paint],[shoulder,1,paint],[.808,fragrance?.462:.54,fragrance?silver:paint],
      [.809,.47,cap],[1,fragrance?.598:.508,cap]
    ],rings)
    if(cleaner&&i%2===0){
      f.box(white,u+.037,y+h-.108,v,.067,.017,.024,0,-.624)
      f.box(white,u+.074,y+h-.077,v,.022,.088,.024,0,-.235)
      f.box(white,u+.041,y+h-.038,v,.061,.018,.024)
    }
    if(!fragrance&&!cleaner&&i%4===1){
      f.box(ink,u,y+h+.018,v,.016,.047,.015)
      f.box(ink,u+.016,y+h+.046,v,.063,.017,.016)
    }
    stamp(f,u,y+h*.343,v+depth+.002,width*1.374,h*.386,type,i,paint)
  }
  function carton(f,u,y,v,kind,seed,large){
    const i=seed%8,c=colors[kind][i],home=kind==='home'
    const w=large?.162:home?.126:.106,h=(home?.237:.175)+.011*(seed%4)
    f.box(c,u,y+h*.5,v,w,h,.119)
    f.box(kind==='scent'?brass:white,u,y+h*.892,v+.061,w*.88,.009,.005)
    stamp(f,u,y+h*.474,v+.061,w*.821,h*.54,kind,i,c)
  }
  function lipstickStand(f,x,y,z,n){
    const w=(n+.58)*.076
    for(let j=0;j<3;j++){
      const level=y+.047*j,front=z-.091*j
      f.box(ink,x,level+.039,front,w,.072,.089)
      f.box(brass,x,level+.064,front+.045,w,.009,.005)
      for(let i=0;i<n;i++){
        const u=x+(i-(n-1)*.5)*.076
        f.box(0x17141c,u,level+.102,front,.036,.059,.038)
        f.box(brass,u,level+.139,front,.03,.021,.031)
        f.box(lipstick[(i+2*j)%8],u,level+.168,front,.026,.057,.024)
      }
    }
  }
  function makeup(f,x,y,v,count){
    for(let i=0;i<count;i++){
      const u=x+(i-(count-1)*.5)*.19
      f.box(ink,u,y+.014,v,.162,.026,.144)
      f.box(ink,u,y+.077,v-.088,.163,.136,.013,0,0,-.231)
      f.box(0x99acb4,u,y+.079,v-.078,.145,.12,.008,0,0,-.231)
      for(let j=0;j<6;j++){
        f.box(lipstick[(i*3+j)%8],u+.049*(j%3-1),y+.029,v+.056*(j>=3?.5:-.5),.041,.01,.049)
      }
    }
  }
  function lookingGlass(f){
    const rim=[],outer=[],face=[]
    const n=48,y=1.721
    const center=geom.point(0xacc4d0,...f.point(0,y,.207))
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
      const pt=(color,r,z)=>geom.point(color,...f.point(c*r,y+s*r,z))
      rim.push(pt(0x29232b,.651,.194))
      outer.push(pt(0x181a24,.651,.043))
      face.push(pt(s>.28?0xcad3dc:s<-.18?0x879194:0xaeb9bb,.55,.207))
    }
    for(let j=0;j<n;j++){
      const next=(j+1)%n
      geom.tri(center,face[j],face[next])
      geom.quad(face[j],rim[j],rim[next],face[next])
      geom.quad(rim[j],outer[j],outer[next],rim[next])
    }
  }
  return {bottle,carton,lipstickStand,makeup,lookingGlass,finish:geom.finish}
}
