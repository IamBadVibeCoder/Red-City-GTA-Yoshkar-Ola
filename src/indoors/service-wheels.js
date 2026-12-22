import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {text,print} from './press.js'
import {register} from './food-display.js'
import {glass} from './food-cases.js'

const pi=Math.PI,turn=pi/2
const iron=0x35383d,black=0x212329,steel=0xa9ada9,grey=0x696b6c
const rack=0x202429,ivory=0xf5ebd6,wood=0xbe9b65

// A common surface for all tread, sidewalls and rims in this room.
// We only need 12 radial segments on the densely packed lower racks.
function lathe(m,k,x,y,z,size,profile,axis,n){
  const put=(a,r,t,color)=>{
    const u=r*size*Math.cos(a),v=r*size*Math.sin(a),w=t*size
    const p=axis==='x'?[w,v,u]:axis==='y'?[u,w,v]:[u,v,w]
    return m.point(color,...k.point(x+p[0],y+p[1],z+p[2]))
  }
  let prev=null
  for(const [r,t,c] of profile){
    const row=[]
    for(let i=0;i<n;i++)row.push(put(i*2*pi/n,r,t,c))
    if(prev)m.strip(prev,row)
    prev=row
  }
}

const casing=[
  [.287,-.151,black],[.429,-.163,0x292728],[.493,-.132,0x181a1b],
  [.5,-.05,0x373635],[.482,-.037,0x121314],[.5,-.021,0x2d3030],
  [.5,.049,0x29292b],[.478,.061,0x131516],[.5,.076,0x2f3032],
  [.497,.134,0x202020],[.433,.161,0x27282a],[.287,.155,0x141619],[.287,-.151,black],
]

export function tyre(m,k,x,y,z,size=.68,axis='x',n=12){
  lathe(m,k,x,y,z,size,casing,axis,n)
}

function face(m,k,x,y,z,size,index){
  const metal=[0xc0c2c3,0x888d91,0x5b5f67,0xb6ab96,0xaaaeb4][index%5]
  lathe(m,k,x,y,z,size,[[.383,-.141,iron],[.496,-.131,grey],[.49,.117,grey],
    [.478,.154,metal],[.458,.149,0xddd9d2],[.414,.108,0x8c8d8a],[.397,-.108,black],
    [.383,-.141,iron]],'z',16)
  k.rod(iron,x,y,z-.084,size*.826,.018,size*.826,0,0,turn)
  k.rod(metal,x,y,z+.09*size,.261*size,.11,.261*size,0,0,turn)
  k.rod(black,x,y,z+.15*size,.128*size,.019,.128*size,0,0,turn)
  const count=5+index%4
  for(let i=0;i<count;i++){
    const a=pi*2*i/count
    const point=(p,r,d,c)=>m.point(c,...k.point(x+size*r*Math.sin(a+p),y+size*r*Math.cos(a+p),z+size*d))
    const b=index%2?.17:.03
    m.quad(point(-.28,.101,.119,metal),point(.28,.101,.119,metal),
      point(b+.09,.44,.118,metal),point(b-.09,.44,.118,0xf7f5eb))
    m.tri(point(.28,.1,.112,grey),point(b+.09,.43,.114,grey),point(b+.14,.415,.04,iron))
    if(index%2===0)m.tri(point(0,.224,.128,iron),point(.049,.416,.129,grey),point(-.04,.416,.129,iron))
  }
}

function ticket(k,index,x,y,z){
  const id=index%6
  k.label('tread'+id,68,119,(c,w,h)=>{
    c.fillStyle='#efece5';c.fillRect(0,0,w,h)
    c.fillStyle=['#245b91','#356f37','#ca4636'][id%3]
    c.fillRect(0,0,w,26)
    text(c,'R'+(15+id),34,14,60,'700 21px Arial','#ffffff')
    text(c,(175+id*10)+'/65',34,41,61,'700 15px Arial','#111316')
    for(let i=0;i<5;i++){c.fillStyle=['#31957b','#87b643','#ebcf3a','#eea025','#bc351e'][i];c.fillRect(6,54+i*7,23+5*i,6)}
    c.fillStyle='#171715'
    for(let i=0;i<21;i++)c.fillRect(5+i*2.7,98,1+i%2,16)
  },x,y,z,.119,.207)
}

export function tyreRack(m,k,width,rows,wheels=0,labels=true){
  const span=width-.096
  const h=rows*.722+wheels*.647+.113
  for(const s of [-1,1]){
    for(const z of [-.294,.317])k.box(iron,s*span/2,h*.5,z,.042,h,.043)
    k.box(rack,s*span/2,.036,0,.089,.059,.88)
  }
  for(let i=0;i<rows;i++){
    const y=.146+i*.722
    const count=Math.floor(span/.237)
    for(const s of [-1,1])k.box(rack,0,y,s*.237,span,.049,.048)
    for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*.237,size=.647+.016*((j>>2)%3)
      tyre(m,k,x,y+.264,0,size)
      if(labels&&(i+j)%3!==0)ticket(k,j+i,x,y+.249,size*.509)
    }
  }
  for(let i=0;i<wheels;i++){
    const y=.139+rows*.722+i*.647
    const count=Math.floor(span/.636)
    k.box(rack,0,y,0,span,.04,.371)
    for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*.636
      face(m,k,x,y+.321,.041,.59,j+i*3)
      k.box(ivory,x-.191,y+.032,.186,.121,.064,.009)
    }
  }
  k.block(0,.001,width,.86)
  return h
}

function information(room){
  const {kit:k,zCounter:z}=room
  const color=room.profile.code==='kolobox93'?0x777270:room.accent
  k.box(color,0,.497,z,3.268,.969,.833)
  k.box(wood,0,.959,z,3.311,.123,.87)
  k.box(wood,0,.405,z+.409,3.312,.123,.044)
  k.box(wood,0,.083,z,3.288,.114,.854)
  print(room,'workInfo',444,66,(ctx,w,h)=>{
    ctx.fillStyle='#706b68';ctx.fillRect(0,0,w,h)
    text(ctx,'ИНФОРМАЦИЯ',w*.5,h*.5,w*.947,'bold 53px Georgia','#efc981')
  },0,.673,z+.418,1.947,.289)
  room.block(0,z,3.326,.882)
  register(k,-.735,1.023,z)
  k.box(iron,.871,1.039,z,.337,.038,.266)
  k.box(0xebe8de,.877,1.066,z,.31,.017,.24)
}

function mural(room){
  const d=room.depth
  print(room,'rolling',608,267,(ctx,w,h)=>{
    ctx.fillStyle='#343432';ctx.fillRect(0,0,w,h)
    const colors=['#41927a','#c15732','#7477a4','#d2aa57','#9a9353']
    for(let i=0;i<80;i++){
      const x=(i*127)%w,y=(i*387)%h
      ctx.strokeStyle=colors[i%5];ctx.lineWidth=5
      ctx.beginPath();ctx.arc(x,y,13+i%38,0,2*pi);ctx.stroke()
      ctx.lineWidth=2;ctx.strokeStyle='#e7cab2'
      ctx.beginPath();ctx.arc(x,y,6+i%38,0,2*pi);ctx.stroke()
    }
    ctx.fillStyle='#211f20'
    ctx.beginPath();ctx.ellipse(304,139,145,112,-.12,0,pi*2);ctx.fill()
    ctx.translate(302,139);ctx.rotate(-.083)
    text(ctx,'КОЛЁСА',0,-32,185,'italic 700 37px Georgia')
    text(ctx,'KOLOBOX',0,24,237,'italic 700 42px Arial')
  },0,1.365,-d/2+.033,4.061,1.984)
}

function coffee(room,x,z){
  const {kit:k}=room
  k.box(0x28272a,x,.981,z,.722,1.937,.636)
  k.box(grey,x,1.015,z+.321,.683,1.781,.035)
  for(let i=0;i<5;i++){
    k.box(black,x-.11,1.162+i*.123,z+.342,.327,.099,.022)
    k.box(ivory,x-.139,1.162+i*.123,z+.364,.175,.038,.023)
    k.rod(iron,x+.161,1.162+i*.123,z+.352,.088,.028,.088,0,0,turn)
  }
  k.box(black,x,.774,z+.372,.52,.473,.101)
  k.box(steel,x,.571,z+.407,.42,.055,.164)
  k.lamp(0xd0a847,x,.987,z+.422,.366,.022,.03)
  sign(room,x,1.815,z+.346,.643,.169,0,iron,'Кофе')
  room.block(x,z+.076,.749,.805)
}

function poster(room,x,z){
  print(room,'winter',217,340,(c,w,h)=>{
    c.fillStyle='#19252f';c.fillRect(0,0,w,h)
    c.fillStyle='#c56431';c.fillRect(0,0,w,38)
    for(let i=0;i<54;i++){
      c.fillStyle=i%2?'#cddae3':'#848d96'
      c.fillRect((i*37)%w,43+(i*61)%226,3,3)
    }
    c.save()
    c.translate(115,188);c.rotate(-.43)
    c.lineWidth=44;c.strokeStyle='#090c0e'
    c.beginPath();c.ellipse(0,0,51,86,0,0,pi*2);c.stroke()
    c.lineWidth=3
    for(let i=0;i<34;i++){
      const a=i/17*pi
      c.beginPath();c.strokeStyle=i%2?'#8f8a86':'#575c62'
      c.moveTo(37*Math.cos(a+.13),73*Math.sin(a+.13))
      c.lineTo(61*Math.cos(a),99*Math.sin(a))
      c.lineTo(69*Math.cos(a+.053),105*Math.sin(a+.053))
      c.stroke()
    }
    c.restore()
    text(c,'НОВЫЙ СЕЗОН',w/2,20,190,'bold 24px Arial')
    text(c,'ЗИМНИЕ ШИНЫ',w/2,313,196,'bold 21px Arial')
  },x,1.518,z,1.081,1.692)
}

function office(room){
  const {kit:k,width:w,depth:d,height:h}=room
  // The mezzanine above the information counter is an office. A return
  // railing keeps its staircase out of the public tyre aisle.
  const a=-d/2
  k.box(wood,0,2.737,a+1.691,w,.232,3.383)
  k.box(iron,0,2.612,a+3.321,w,.044,.133)
  for(let i=-5;i<=5;i++){
    const x=i*1.061
    k.box(steel,x,4.163,a+3.346,.045,2.643,.069)
    if(i===5)continue
    k.box(0x536369,x+.538,4.05,a+3.144,1.037,2.338,.047)
    k.box(0xbab9af,x+.538,4.091,a+3.179,1.04,.039,.037)
    k.lamp(0xe4ddbb,x+.548,5.016,a+3.19,.359,.041,.01)
    glass(room,[[x,2.846,a+3.353],[x+1.06,2.846,a+3.353],[x+1.06,h-.181,a+3.353],[x,h-.181,a+3.353]])
  }
  for(const y of [2.858,4.746,h-.186])k.box(steel,0,y,a+3.352,w,.039,.059)
  for(const s of [-1,1]){
    k.box(0x6b6660,s*2.633,1.322,a+3.197,.168,2.652,.221)
    for(const t of [-1,1])k.lamp(0xffedc9,s*1.765,2.591,a+1.72+t*.833,.265,.043,.202)
    room.block(s*2.633,a+3.197,.184,.236)
  }
  const x=w*.311,n=15
  const start=a+6.936
  for(let i=0;i<n;i++){
    const y=.187*(i+1),z=start-.253*i
    k.box(0xc5c6c1,x,y,z,1.474,.062,.27)
    k.box(grey,x,y-.066,z+.11,1.477,.121,.047)
    if(i%3===0)for(const s of [-1,1])k.box(steel,x+s*.724,y+.452,z,.036,.94,.037)
  }
  for(const s of [-1,1]){
    k.box(grey,x+s*.714,1.446,start-1.773,.073,.131,4.635,0,0,.637)
    for(const dy of [.56,1.08])k.box(steel,x+s*.723,1.426+dy,start-1.773,.042,.041,4.65,0,0,.637)
  }
  k.box(iron,x,.729,start+.243,1.47,.05,.034)
  sign(room,x,.758,start+.277,1.082,.219,0,iron,'Для персонала')
  room.block(x,start-1.587,1.546,3.977)
  const stand=display(room,x-.631,a+3.974,-turn)
  stand.box(iron,0,.926,-.08,1.118,1.822,.151)
  const covers=[0x206950,0xb43b32,0xcacdd2,0x203973,0x353639,0xb5492c]
  for(let i=0;i<6;i++){
    const u=i%2?.279:-.279,y=.389+.528*Math.floor(i/2)
    stand.rod(covers[i],u,y,.047,.467,.116,.467,0,0,turn)
    stand.rod(steel,u,y,.112,.123,.029,.123,0,0,turn)
    stand.box(ivory,u+.135,y-.13,.11,.182,.056,.021)
  }
  stand.block(0,.026,1.15,.297)
}

export function wheelStore(room,m){
  const {width:w,depth:d,profile:p,kit:k}=room
  const kolobox=p.code==='kolobox93'
  information(room)
  if(kolobox){
    office(room);mural(room)
    coffee(room,-3.212,-d/2+3.287)
    poster(room,-4.267,-d/2+.033)
    // Rows of labelled tyres with lightweight rims facing the customer
    // above them, based on the photos from April 2025.
    tyreRack(m,display(room,-w/2+.501,.919,turn),4.38,2,2)
    tyreRack(m,display(room,w/2-.514,2.769,-turn),2.755,2,1)
    tyreRack(m,display(room,2.55,3.051),2.077,3)
    const left=display(room,-2.262,2.794)
    tyreRack(m,left,1.778,3)
    for(const [x,z,width,title] of [[-2.262,2.794,1.901,'Шины'],[2.55,3.051,2.124,'Диски и шины']]){
      for(const s of [-1,1])k.box(black,x+s*(width*.5-.158),2.167,z-.276,.039,.693,.069)
      k.box(iron,x,2.511,z-.226,width,.467,.077)
      sign(room,x,2.511,z-.183,width-.017,.443,0,iron,title)
    }
  }else{
    sign(room,0,2.444,-d/2+.053,Math.min(4.945,w*.73),.693,0,iron,room.scene.name,'Шины  •  Диски  •  Сервис')
    for(const s of [-1,1]){
      const x=s*(w/2-.538)
      const len=Math.min(3.82,d-3.57)
      tyreRack(m,display(room,x,.324,s<0?turn:-turn),len,2,1)
    }
    if(w>7.5){
      poster(room,-w*.317,-d/2+.033)
      const stack=display(room,w*.302,-d/2+1.172)
      for(let i=0;i<5;i++)tyre(m,stack,0,.134+i*.239,0,.75,'y',15)
      stack.block(0,0,.833,.833)
      coffee(room,w*.401,-d/2+.457)
    }
    if(w>7.5&&d>8)tyreRack(m,display(room,-2.327,d*.253),1.87,2)
  }
}
