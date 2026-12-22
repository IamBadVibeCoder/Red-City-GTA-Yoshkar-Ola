import {display} from './retail-fixtures.js'
import {glass,closeGlass} from './food-cases.js'
import {textile} from './gallery-art.js'
import {text} from './press.js'

const pi=Math.PI,tau=2*pi
const gold=0xe7a636,red=0xb72d18,rim=0x932115,ebony=0x382119,beech=0xc18748
const profiles=[
  [[.39,0],[.44,.05],[.45,.12],[.78,.27],[.95,.49],[.92,.60],[.78,.75],
    [.76,.77],[.88,.8],[.91,.833],[.62,.92],[.14,.984],[.132,1.049],[.2,1.075],[0,1.158]],
  [[.38,0],[.43,.04],[.4,.09],[.64,.25],[.88,.43],[.925,.57],[.71,.78],
    [.52,.82],[.52,.88],[.67,.942],[.68,1],[.55,.986],[.46,.934],[.39,.833],[0,.681]],
  [[.39,0],[.4,.097],[.55,.119],[.77,.28],[.92,.55],[1,.86],[1,1],
    [.923,1],[.89,.84],[.819,.63],[.65,.366],[.428,.256],[0,.228]],
]
function vessel(m,k,x,y,z,height,index){
  const shape=index%3,form=profiles[shape],radius=height*[.642,.352,1.206][shape]
  const glaze=[ebony,red,0xc17b18,0x353622][index%4]
  const n=20
  function P(a,r,h,color){
    return m.point(color,...k.point(x+Math.cos(a)*radius*r,y+h*height,z+Math.sin(a)*radius*r))
  }
  let prev
  for(let j=0;j<form.length;j++){
    const [r,h]=form[j]
    const line=shape===0?j>=7&&j<=9:shape===1?j>=8&&j<=10:j>=5&&j<=7
    const base=j===0||j===1?rim:line?gold:shape===2&&j>=7?red:shape===1&&j>=12?ebony:glaze
    const row=[]
    for(let i=0;i<n;i++)row.push(P(i*tau/n,r,h,base))
    if(prev)m.strip(prev,row)
    prev=row
  }
  // Motifs follow the radius at their own height instead of floating above
  // a flared lip. Thin links and petals share the same batch as the vessel.
  function skin(a,t,col){
    const j=form.findIndex(row=>row[1]>=t)
    const [r0,h0]=form[j-1],[r1,h1]=form[j]
    return P(a,(r0+(r1-r0)*(t-h0)/(h1-h0))*1.026,t,col)
  }
  for(const [mid,shade] of [[.243,gold],[shape===2?.767:.681,gold]]){
    const low=[],high=[]
    for(let i=0;i<n;i++){
      low.push(skin(i*tau/n,mid-.014,shade))
      high.push(skin(i*tau/n,mid+.014,shade))
    }
    m.strip(low,high)
  }
  const spans=shape===2?10:7
  for(let j=0;j<spans;j++){
    const a=tau*j/spans,t=shape===2?.54:.465
    const color=glaze===red?0xffbe44:j%3===0?0xc62916:0xffae22
    const center=skin(a,t,0xffdb72)
    for(let b=0;b<6;b++){
      const angle=tau*b/6
      const leaf=(f,r)=>skin(a+Math.cos(f)*r*.225,t+Math.sin(f)*r*.17,color)
      m.quad(center,leaf(angle-.404,.729),leaf(angle,1),leaf(angle+.404,.729))
    }
    const u=a+tau/spans*.5
    m.quad(skin(u-.147,t+.088,0xf1a838),skin(u-.024,t-.089,0x94b139),
      skin(u+.114,t-.168,0xa6a82a),skin(u+.028,t+.028,0xddb141))
  }
}
function cloth(k,x,y,z,w,h,style){
  k.box(style?0xfff0cc:red,x,y,z,w,.012,.825)
  k.label('woven'+style,124,206,textile(style),x,y-h/2,z+.42,w,h)
  for(let i=0;i<19;i++)k.box(style?0xf9dfac:0xe75a2d,x+w*(i/19-.472),y-h-.041,z+.416,w/24,.078+.013*(i%3),.011)
}
function notice(k,x,y,z,line){
  k.box(0xede6d9,x,y,z,.42,.18,.019)
  k.label('plaque'+line,119,53,(c,w,h)=>{
    c.fillStyle='#efe8dc';c.fillRect(0,0,w,h)
    text(c,line,w/2,15,w-9,'bold 17px Georgia','#34282a')
    text(c,'Йошкар-Ола',w/2,37,w-9,'italic 12px Georgia','#453831')
  },x,y,z+.011,.41,.178)
}
function craft(room,k,m){
  k.box(0xe4ddca,0,1.315,-.78,4.14,2.63,.179)
  k.box(0xdcd4c2,0,.225,.02,4.14,.45,1.433)
  k.box(0xc3b89e,0,.033,.23,4.23,.066,1.107)
  for(const s of [-1,1]){
    k.label('woven'+(s===-1?1:0),124,206,textile(s===-1?1:0),s*1.516,1.741,-.654,.747,1.396)
    for(let i=0;i<18;i++)k.box(0xb64938,s*1.516+(i-8.5)*.043,1.004,-.653,.026,.097,.012)
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.82,top=[.812,1.121,1.414,1.038,.776][i]
    k.box(0xfaf8eb,x,(top+.451)/2,-.228,.811,top-.451,.81)
    cloth(k,x,top+.006,-.228,.441,top-.558,i%2)
    const n=[2,3,1,6,5][i]
    vessel(m,k,x,top+.014,-.191,n%3===2?.231:n===1?.673:.49,n)
    room.contacts.spot(...k.point(x,top+.013,-.191),.547,.463,.71,k.yaw)
    const u=x+(i%2?.198:-.178),z=.53
    vessel(m,k,u,.459,z,i%3===0?.332:.164,i%3===0?9:8+i*3)
    room.contacts.spot(...k.point(u,.454,z),.369,.36,.71,k.yaw)
  }
  notice(k,-1.23,.297,.75,'Роспись')
  notice(k,1.23,.297,.75,'Ткачество')
  k.block(0,.01,4.248,1.793)
}
function silhouettes(room){
  // Carved deer, birds and reeds. Each is assembled from polished ovals
  // with faceted antlers cut from the same wood.
  const k=display(room,-4.025,-.685,.54)
  k.box(0xeae3d5,0,.373,0,2.721,.746,1.167)
  k.box(0x867159,0,.793,0,2.725,.093,1.169)
  k.box(0xe6d4ad,0,.859,0,2.669,.045,1.119)
  cloth(k,0,.895,.151,.848,.704,1)
  for(const side of [-1,1]){
    const x=side*.716
    room.contacts.spot(...k.point(x,.888,0),1.179,.712,.48,k.yaw)
    k.rod(0x713925,x,.928,0,.927,.079,.498)
    for(const n of [-1,1])for(const s of [-1,1]){
      const lx=x+n*.178
      k.box(beech,lx,.124+1.013,.062*s,.046,.362,.063,.2,side*n*.133)
    }
    k.ball(0xb97436,x,1.344,0,.626,.288,.228)
    k.ball(0xd2924b,x-side*.05,1.307,.072,.417,.126,.112)
    k.ball(beech,x-side*.217,1.452,0,.243,.466,.177,.12,side*.4)
    k.ball(0xc38241,x-side*.337,1.635,.02,.303,.172,.158,0,side*.49)
    k.ball(ebony,x-side*.326,1.671,.095,.025,.025,.018)
    k.ball(ebony,x-side*.446,1.573,.04,.067,.053,.08)
    for(let s of [-1,1]){
      k.box(ebony,x-side*.193,1.764,s*.072,.031,.331,.033,0,-side*.55,s*.235)
      for(let j=0;j<3;j++)
        k.box(beech,x+side*(j*.047-.284),1.762+j*.075,s*.09,.026,.147,.024,.1,side*.235)
    }
    k.ball(0xe1b469,x+side*.258,1.439,0,.189,.081,.099,0,side*.497)
    const bx=side*.44
    k.ball(0x78492d,bx,1.975,.071,.202,.085,.109,0,side*.27)
    for(const f of [-1,1])k.ball(0xbb8745,bx+f*.092,2.073,.04,.1,.296,.074,.21,-f*.833)
  }
  for(const dx of [-1,1])for(const dz of [-1,1]){
    k.box(0xae9e87,dx*1.348,1.657,dz*.578,.026,1.626,.026)
  }
  for(const s of [-1,1]){
    glass(room,[[1,0],[1,1],[-1,1],[-1,0]].map(([u,v])=>k.point(u*1.345,.859+v*1.601,s*.576)))
    glass(room,[[1,0],[1,1],[-1,1],[-1,0]].map(([u,v])=>k.point(s*1.345,.859+v*1.601,u*.576)))
  }
  k.box(0xdec9a8,0,2.494,0,2.762,.093,1.18)
  k.lamp(0xffedc7,0,2.436,0,2.618,.01,1.112)
  notice(k,.775,.491,.592,'Резьба')
  k.block(0,0,2.79,1.211)
  closeGlass(room)
}
export function cabinets(room,m){
  craft(room,display(room,5.896,-.158,-.415),m)
  silhouettes(room)
}
