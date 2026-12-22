import {Kit} from './kit.js'
import {CanvasTexture,Mesh,PlaneGeometry,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {print,text} from './press.js'
import {nearby} from './refreshment.js'

export const steel=0x9ca5a7,coal=0x303338,railRed=0xa5262b,warm=0xede8d7,white=0xf5f2e7
const bronze=0x936b39
export const both=[-1,1]
const pi=Math.PI

export function baggage(r,x,z,paint=0x5d637b,flat=false){
  const k=r.kit
  const w=flat?.617:.443,h=flat?.368:.632
  k.box(paint,x,h*.5+.064,z,w-.051,h,.272)
  k.box(paint,x,h*.5+.064,z,w,h-.061,.277)
  for(const s of both){
    k.box(coal,x+s*(w*.5-.073),.042,z,.064,.084,.162)
    k.box(coal,x+s*(w*.5-.095),h*.5+.063,z,.039,h+.013,.299)
    k.box(steel,x+s*.083,h+.197,z-.067,.019,flat?.127:.493,.019)
    k.box(bronze,x+s*(w*.5-.095),h*.733,z+.156,.048,.061,.013)
  }
  k.box(coal,x,h+(flat?.123:.445),z-.066,.216,.038,.045)
  k.box(warm,x+.111,h+.122,z+.007,.084,.139,.009,0,-.331,.12)
  if(!flat)for(let i=-1;i<=1;i++)k.box(paint,x+.058*i,.377,z+.149,.026,.441,.019)
  r.block(x,z,w+.023,.311)
}

export function tea(r,x,y,z){
  const k=r.kit
  k.rod(0x485a51,x,y+.205,z,.122,.383,.122)
  k.rod(steel,x,y+.044,z,.128,.077,.128)
  k.rod(steel,x,y+.382,z,.121,.113,.121)
  k.rod(coal,x,y+.334,z,.129,.013,.129)
  k.rod(0xb9c6b7,x+.143,y+.064,z+.018,.102,.127,.102)
  k.rod(0x825127,x+.143,y+.128,z+.018,.092,.005,.092)
  k.box(warm,x-.076,y+.009,z-.075,.211,.018,.119,.162)
}

export function passenger(r,variant,x,z,yaw=0,phone=false){
  const n={variant,x,z,yaw,speed:0,seated:.474,phone,phase:(variant+.5)*1.76,program:!phone}
  ;(r.waiting??=[]).push(n)
  return n
}

// A welded frame supports one row. The tube passes beneath every seat,
// with the armrests on the outside of its perforated back, as on Яналова.
export function row(r,x,z,count,front=1,color=0xb3b6b1,wood=false){
  const k=r.kit,d=count*.626
  k.box(coal,x,.317,z,d-.085,.084,.085)
  for(const s of both){
    const u=x+s*(d*.5-.297)
    k.box(steel,u,.181,z,.082,.326,.081)
    k.box(steel,u,.046,z,.128,.063,.713)
    for(const t of both)k.box(coal,u,.022,z+.313*t,.135,.042,.125)
  }
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)*.5)*.626,v=z+.262*front
    k.box(color,u,.444,z,.543,.061,.508)
    k.box(color,u,.711,v,.538,.526,.039,0,0,.148*front)
    k.box(wood?0x945a33:steel,u,.964,v+.041*front,.552,.044,.047)
    if(wood)for(let j=0;j<3;j++)
      k.box(0x835738,u,.557+.143*j,v+(-.042+.02*j)*front,.523,.015,.029)
    else for(let j=0;j<3;j++)
      k.box(0x777e81,u,.571+.019*j,v-.044*front,.415,.009,.009)
  }
  for(let i=0;i<=count;i++){
    const u=x+(i-count*.5)*.626
    k.box(steel,u,.654,z+.239*front,.024,.631,.034,0,0,.14*front)
    k.box(steel,u,.505,z-.193*front,.027,.337,.027)
    k.box(coal,u,.679,z+.015*front,.041,.046,.414)
    k.box(steel,u,.333,z+.004*front,.032,.024,.462)
  }
  r.block(x,z,d+.022,.716)
}

function portable(r,name,draw){
  // Separate, single-material instances allow a handover to remove the
  // unique album or tape without rebuilding the waiting room.
  const k=new Kit(),start=r.scene.children.length
  k.lighting=r.lighting
  draw(k)
  k.finish(r.scene)
  const meshes=r.scene.children.slice(start)
  for(const mesh of meshes){mesh.name=name;r.extra.push(mesh)}
  return visible=>{for(const m of meshes)m.visible=visible}
}
export function claim(r,x,y,z,book){
  const toggle=portable(r,book?'Альбом с лентой':'Копия кассеты',k=>{
    if(book){
      k.box(railRed,x,y+.171,z,.439,.342,.053)
      k.box(0xf1dfbf,x,y+.174,z+.028,.407,.311,.031)
      k.box(0x695445,x,y+.171,z+.055,.442,.342,.025)
      k.box(0xdac393,x-.026,y+.216,z+.072,.249,.126,.012)
      k.box(0xb62b22,x+.103,y+.162,z+.089,.068,.37,.017)
      for(const s of both)k.box(0xdf3323,x+.113+s*.05,y+.136,z+.113,.095,.044,.016,0,s*.394)
    }else{
      k.box(0x272731,x,y+.036,z,.112,.071,.016)
      k.box(0xf3ebcb,x,y+.042,z+.008,.104,.049,.004)
      k.box(railRed,x,y+.049,z+.011,.103,.003,.001)
      k.box(coal,x,y+.036,z+.011,.035,.01,.002)
      k.box(0x856545,x,y+.038,z+.012,.018,.001,.002)
      k.box(0x353639,x,y+.008,z+.008,.084,.013,.008)
      for(const s of both){
        const u=x+s*.028
        k.box(coal,u,y+.036,z+.011,.016,.016,.003)
        k.box(0xc9bb9a,u,y+.036,z+.013,.012,.012,.002)
        for(let i=0;i<3;i++)k.box(coal,u,y+.036,z+.014,.013,.002,.001,0,Math.PI*i/3)
        k.box(steel,x+s*.034,y+.009,z+.012,.004,.004,.002)
      }
    }
  })
  let paper
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=256;canvas.height=book?126:36
    const c=canvas.getContext('2d',{alpha:false})
    c.fillStyle=book?'#d8c29a':'#efe8c1';c.fillRect(0,0,256,canvas.height)
    if(book){
      c.strokeStyle='#a9523a';c.lineWidth=4;c.strokeRect(9,8,238,108)
      text(c,'Этюды',128,44,174,'italic bold 37px Georgia','#392c20')
      text(c,'К. Павлова',128,88,176,'italic 22px Georgia','#423426')
    }else text(c,'Последний рейс',128,18,212,'italic bold 26px Georgia','#18203c')
    const map=new CanvasTexture(canvas)
    map.colorSpace=SRGBColorSpace
    paper=new Mesh(new PlaneGeometry(book?.226:.096,book?.116:.012),new MeshBasicMaterial({map}))
    if(book)paper.position.set(x-.057,y+.221,z+.079)
    else paper.position.set(x,y+.059,z+.0115)
    r.extra.push(paper)
    r.scene.add(paper)
  }
  const show=visible=>{toggle(visible);if(paper)paper.visible=visible}
  const pov=book?[x-.398,y+.418,z+.864,x,y+.141,z+.043,36]:[x-.098,y+.086,z+.219,x,y+.031,z+.007,32]
  return {x,z:z+.861,show,pov}
}

// An original little watercolour. The flask, driver's cap and red coach
// are repeated on the invitation in the old terminal.
function portrait(c,w,h){
  c.fillStyle='#eee1b9';c.fillRect(0,0,w,h)
  function oval(color,x,y,a,b,angle=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,2*pi);c.fill()
  }
  function rect(color,x,y,a,b){c.fillStyle=color;c.fillRect(x,y,a,b)}
  for(let i=0;i<32;i++)oval('#8db6ce25',i*23%w,23+i%6*7,77,18,i*.491)
  for(let i=0;i<12;i++){
    rect('#876339',17+i*36,87,3,118)
    oval(['#9f4d28b3','#ae9535be','#d99c36b7'][i%3],18+i*36,79+i%4*11,35,49,i*.875)
  }
  rect('#cdd3c2',22,114,311,85)
  rect('#bb4530',18,169,318,32)
  for(let i=0;i<7;i++)rect('#365167',29+43*i,123,36,36)
  oval('#263844',51,202,20,20);oval('#b3b0a7',51,202,11,11)
  rect('#926847',6,229,w-12,h-229)
  for(let i=0;i<10;i++)oval('#233c51a1',163+i*2,276+i*.71,129-i,84,.06*i)
  oval('#d8a372',186,151,53,74,-.08)
  oval('#9e5e3b',223,151,18,55)
  oval('#e3ab78',229,147,10,19)
  oval('#2b3c48',177,84,66,34,-.03)
  oval('#1d2b37',147,104,51,11,-.04)
  oval('#d99e42',160,72,8,7)
  for(let i=0;i<2;i++){
    oval('#623e28',148+i*35,130,13,4,-.17+i*.27)
    oval('#303232',149+i*35,142,4,4)
  }
  oval('#b77247',164,155,8,12,.19)
  oval('#75442e',164,181,20,8)
  oval('#dfb78c',163,175,24,7)
  rect('#536859',69,205,41,95)
  rect('#c4c6bf',69,193,41,23)
  oval('#de966a',73,254,21,24)
  for(let i=0;i<3200;i++){
    const x=(i*101.369)%w,y=(i*72.346)%h
    oval(i%2?'#ffffff19':'#9f692316',x,y,i%5+1,2.1,i*.83)
  }
  text(c,'К.   12/Х',w-49,h-27,76,'italic bold 16px Georgia','#efe9dc')
}
export function easel(r,x,z){
  const k=r.kit
  for(const s of both)k.box(0xa67042,x+s*.343,.987,z,.056,1.966,.067,0,s*.213)
  k.box(0x845d39,x,.786,z-.31,.089,1.652,.071,0,0,.343)
  k.box(0xad7542,x,.914,z+.102,1.235,.07,.217)
  k.box(0xe4d6be,x,1.411,z+.077,1.066,.932,.083)
  print(r,'portrait',380,316,portrait,x,1.411,z+.121,.987,.851)
  k.box(0xbd8e5a,x+.064,.843,z+.167,.87,.115,.214)
  for(let j=-2;j<=2;j++)k.box([railRed,0x346080,0xb37522,0x41624f,white][j+2],x+.056+j*.114,.899,z+.189,.094,.028,.065)
  r.block(x,z-.134,1.193,.895)
}
export function vending(r,x,z,yaw=0){
  const f=display(r,x,z,yaw)
  f.box(0x33302c,0,.977,0,.931,1.95,.788)
  f.box(0x4f3026,0,1.042,.392,.873,1.727,.067)
  f.box(0x84462e,0,1.649,.437,.839,.416,.027)
  sign(r,...f.point(0,1.649,.455),.793,.343,yaw,0x79402b,'Кофе')
  f.box(coal,-.123,1.201,.449,.518,.415,.037)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)
    f.lamp(i===2?0xf9cb87:0xbadbc3,-.245+.238*j,1.341-.13*i,.471,.193,.081,.013)
  f.box(steel,.241,1.255,.487,.133,.182,.073)
  f.box(coal,.241,1.299,.531,.104,.026,.027)
  f.box(0x1d1b1b,0,.737,.425,.443,.39,.057)
  f.box(steel,0,.541,.498,.473,.037,.164)
  f.rod(warm,0,.643,.512,.127,.166,.127)
  f.rod(railRed,0,.657,.512,.131,.086,.131)
  f.block(0,.067,.951,.963)
  const [u,,v]=f.point(0,0,1.321)
  const o={x:u,z:v,ground:0,station:'screen',menu:'machine',seller:r.tenant,
    prompt:'Горячие напитки',read(g){if(nearby(g,g.room,o)&&g.room.objects?.includes(o))g.ui.counter(o);return ''}}
  ;(r.objects??=[]).push(o)
}
