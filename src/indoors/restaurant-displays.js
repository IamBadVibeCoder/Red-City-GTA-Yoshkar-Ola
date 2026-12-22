import {InstancedMesh,Object3D,Color} from 'three'
import {display} from './retail-fixtures.js'
import {marker,picture} from './restaurant-art.js'
import {pivot} from './collection-kit.js'
import {plant} from './food-display.js'

const pi=Math.PI,dark=0x392824,paper=0xffecd4
const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)}

export function aquarium(r){
  const f=display(r,-r.width/2,.083,pi/2)
  f.box(dark,0,.391,.331,2.833,.764,.671)
  f.block(0,.333,2.833,.703)
  f.box(0x1d626a,0,1.39,.06,2.691,1.303,.079)
  f.box(0xccb28a,0,.785,.33,2.715,.041,.593)
  for(const s of [-1,1]){
    f.box(0x196669,s*1.365,1.41,.335,.072,1.283,.637)
    f.box(dark,s*1.377,1.376,.665,.081,1.266,.057)
    f.box(dark,0,1.394+s*.612,.353,2.849,.148,.707)
  }
  f.lamp(0xa6f7fc,0,1.921,.461,2.711,.027,.325)
  f.lamp(0x7ababe,0,1.878,.671,2.71,.014,.006)
  for(let i=0;i<36;i++){
    const u=-1.291+i*.073
    f.ball(i%2?0xa9a085:0x776451,u,.829,.301+.216*Math.sin(i),.123,.091,.13)
    if(i%4)continue
    for(let n=0;n<3;n++)f.ball([0x92b75b,0x236b44,0x58944e][n],
      u+.044*n,.957+.121*Math.sin(i),.191,.046,.33+.17*Math.sin(i),.079,0,n*.423-.34)
  }
  for(const s of [-1,1])plant(f,s*1.048,.797,.181,.65)
  marker(f,'КОРМ ДЛЯ РЫБОК',0x1a4d4e,0,.462,.677,1.423,.244)
  // Reuse a single coloured mesh for the shoal and the little flakes.
  const part=pivot(r,f,'Рыбка',0,0,0,k=>{
    k.ball(0xeb8837,0,0,0,.273,.115,.07)
    k.ball(0xffaf39,-.044,.018,0,.162,.083,.061)
    for(const s of [-1,1]){
      k.box(0xfe6b21,-.153,s*.022,0,.08,.048,.019,0,.526*s)
      k.ball(paper,.079,.011,s*.027,.021,.022,.012)
      k.ball(0x12191e,.08,.011,s*.032,.011,.011,.009)
      k.ball(0xeb6225,.008,-.011,s*.035,.066,.024,.021,-s*.425,.38)
    }
  })
  const fish=new InstancedMesh(part.geometry,part.material,11)
  part.removeFromParent()
  r.extra[r.extra.indexOf(part)]=fish
  r.scene.add(fish)
  fish.name='Золотые рыбки'
  fish.frustumCulled=false
  const pose=new Object3D(),color=new Color()
  for(let i=0;i<11;i++)fish.setColorAt(i,color.set([0xffffef,0xfcffd9,0xc0ad66,0xffbd9c,0xfffffd][i%5]))
  function move(i,x,y,z,yaw,pitch,size){
    pose.position.set(...f.point(x,y,z))
    pose.rotation.set(0,pi/2+yaw,pitch,'YXZ')
    pose.scale.setScalar(size)
    pose.updateMatrix()
    fish.setMatrixAt(i,pose.matrix)
  }
  let time=0,meal=9
  function swim(){
    for(let i=0;i<5;i++){
      const b=time*(.483+.056*i)+5.093*i
      const u=Math.sin(b),v=Math.cos(b)
      const t=meal-.129*i
      const shift=smooth(t/1.741)*(1-smooth((t-4.1)/2.741))
      const nest=(i-2)*.34
      const x=u*(.964-.029*i)*(1-shift)+shift*(nest+.051*Math.sin(time*5+i))
      const y=1.341+.25*Math.sin(i*1.731+b*.83)
      const poseYaw=Math.atan2(u*.18,v)
      move(i,x,y*(1-shift)+(1.68+.086*Math.sin(i*1.71+time*3))*shift,.385+.151*v,
        poseYaw,.127*Math.sin(1.63*b)+.427*shift,.798+.092*(i%3))
    }
    for(let i=0;i<6;i++){
      const t=meal-i*.344
      move(5+i,.096*Math.sin(5.15*t)+.252*(i-2.5),1.85-.108*t,.484,0,t,
        t<0||t>1.82?0:.118*(1-smooth((t-1.6)/.22)))
    }
    fish.instanceMatrix.needsUpdate=true
  }
  swim()
  const at={x:-r.width/2+1.664,z:.083,ground:0,get prompt(){return meal>6.91?'Покормить рыбок':'Посмотреть на рыбок'},
    read(g){
      if(meal>6.91){meal=0;g.sound?.fx?.('click');return 'Угощение для рыбок. Та, что поменьше, всегда приплывает первой.'}
      return 'Рыбки сыты. Угощение оставим на потом.'
    }}
  ;(r.objects??=[]).push(at)
  r.demonstration={advance(dt){time+=dt;meal+=dt;swim()},stop(){}}
  r.drill=(c,p)=>{
    if(!p||meal>5.84||Math.hypot(p.x-at.x,p.z-at.z)>1.77)return false
    c.position.set(-r.width/2+2.436-.391*smooth(meal/4),1.526,.653-.5*smooth(meal/4))
    c.lookAt(-r.width/2+.319,1.423+.09*Math.sin(meal*.64),.092)
    return true
  }
}

// The ceramics are real-world décor. The three decorated plates, order of
// knocks and pocket souvenir are original. No reward for repeating the answer.
export function sheepWall(r){
  const f=display(r,-r.width/2,0,pi/2)
  const target=[2,0,1],words=['Влево','Вправо','В темноте'],clue=['Найдите чёрного барашка.','Теперь белого, который идёт влево.','Последний белый смотрит вправо.']
  const gift='Оловянный барашек'
  const states=[]
  let stage=0
  for(let i=0;i<3;i++){
    const u=(i-1)*2.537
    picture(f,'plate',u,1.624,.074,1.769,1.177,[0,1,3][i],dark)
    for(let j=0;j<5;j++)for(const a of [-1,1]){
      const x=u+(j-2)*.416
      f.rod(j%2?0x352622:paper,x,1.64+a*.923,.141,.327,.04,.327,0,0,pi/2)
      f.rod(j%2?paper:0x603e24,x,1.64+a*.923,.164,.149,.019,.149,0,0,pi/2)
    }
    marker(f,words[i],dark,u,1.137,.129,.791,.148)
    const [x,,z]=f.point(u,0,1.145)
    const at={x,z,ground:0,station:'plate',get prompt(){return stage?'Постучать · '+words[i]:'Загадка на тарелке'},read(g){
      g.sound?.fx?.('click')
      if(i!==target[stage]){
        const again=stage>0
        stage=0
        return (again?'Не угадали. ':'Три тарелки, три стука. ')+clue[0]
      }
      if(++stage<3)return 'Угадали! '+clue[stage]
      stage=0
      if(g.inventory&&!g.inventory[gift]){
        g.inventory[gift]=1
        g.save()
        return 'Три стука. Из-за рамы выпал маленький сувенир. В рюкзаке оловянный барашек.'
      }
      return 'Всё верно. Барашек уже с вами.'
    }}
    states.push(at)
  }
  ;(r.objects??=[]).push(...states)
}
