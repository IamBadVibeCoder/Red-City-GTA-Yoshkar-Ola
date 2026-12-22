import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const all=world.doors.flatMap(d=>d.tenants.filter(t=>identify(d,t)?.family==='gifts').map(t=>({t,d})))

function sweep(r,a,b,radius=.428){
  const n=Math.max(1,Math.ceil(dist(a,b)/.058))
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' in '+x+', '+z)
  }
}
function budget(r){
  let tris=0
  r.scene.traverse(child=>{
    if(!child.isMesh)return
    tris+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
  })
  assert.ok(tris<70000,r.scene.name+' '+tris)
  return tris
}
test('Сувениры, канцелярия, роспись. Тип покупки и доступность каждого филиала',t=>{
  const modes={
    2412:['party','Набор воздушных шаров'],
    1518:['party','Набор воздушных шаров'],
    7604:['party','Набор воздушных шаров'],
    300:['paint','Цветные карандаши'],384:['stamp','Кружка с городом'],803:['perfume','Миниатюра духов'],
    1132:['local','Магнит с котом'],1557:['toy','Расписная матрёшка'],1603:['honey','Луговой мёд'],
    1785:['local'],1954:['paint'],1977:['local'],2093:['toy'],2194:['local'],2401:['local'],2481:['local'],2483:['local']
  }
  for(const id of Object.keys(modes))assert.ok(all.some(a=>a.d.id===Number(id)),id)
  let max=0
  for(const {t,d} of all){
    const r=makeRoom(d,t)
    try{
      const [mode,item]=modes[d.id]||[]
      if(mode)assert.equal(r.profile.mode,mode)
      if(item)assert.equal(r.shop.item,item)
      assert.equal(r.profile.evidence,d.id===1954||d.id===2412?'part':d.id===7604||d.id===1518?'hall':'analogue')
      if(d.id===1954){
        assert.equal(t.name,'Восход-Мари')
        assert.equal(r.profile.code,'papers76')
        assert.equal(r.shop.item,'Цветные карандаши')
      }
      if(t.type!=='kiosk'){
        assert.equal(r.shop.loot,930)
        assert.equal(r.shop.price,120)
      }
      sweep(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.42))
      for(const n of r.visitors)assert.ok(!r.blocked(n.x,n.z,.357))
      if(mode==='toy'){
        const o=r.objects[0]
        assert.ok(dist(r.counter,o)>1.82&&dist(r.start,o)>1.55&&dist(r.exit,o)>1.55,t.name)
        assert.equal(o.ground,0)
        sweep(r,{x:0,z:o.z},o)
        assert.ok(r.visitors.length&&r.visitors.every(n=>n.side<0))
      }
      max=Math.max(max,budget(r))
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0)
    }
  }
  t.diagnostic(JSON.stringify({total:all.length,max}))
})
test('Адреса на Ленина не смешаны друг с другом и с павильоном у вокзала',t=>{
  const door=world.doors[1134]
  const station=world.doors[2390]
  assert.equal(identify(station,station.tenants.find(t=>t.name==='Марийские сувениры')).family,'crafts')
  assert.notEqual(door.b,world.doors[1132].b)
  const r=makeRoom(door,door.tenants.find(t=>t.type==='arts_centre'))
  try{
    assert.equal(r.profile.code,'len24')
    assert.ok(r.blocked(10.223,9.367,.1))
    sweep(r,{x:7.33,z:8.25},{x:13.12,z:8.25})
    assert.ok(r.blocked(10.22,-7.53,.1)) // Four musicians on the opposite wall.
    assert.equal(r.balcony.object.prompt,'Рассмотреть триптих')
    t.diagnostic('Галерея '+budget(r))
  }finally{r.dispose()}
})
test('Матрёшка. Подъём, три записки по кругу, ручная остановка и сброс камеры',()=>{
  for(const {t,d} of all.filter(a=>a.t.name==='Йошки-матрёшки')){
    const r=makeRoom(d,t)
    try{
      const o=r.objects[0]
      const p={x:o.x,z:o.z,ground:0,y:0,yaw:1.571,hp:100,speed:0}
      const cam=new PerspectiveCamera(65,844/390,.07,92)
      let clicks=0
      const g={room:r,player:p,settings:{audio:true},sound:{fx(key){if(key==='click')clicks++}}}
      const frame=seconds=>{for(let i=0;i<seconds*30;i++)r.update(1/30,p,805)}
      const lid=r.scene.getObjectByName('Верхняя половина')
      const core=r.scene.getObjectByName('Внутри матрёшки')
      const idle=()=>{
        assert.equal(r.drill(cam,p),false);assert.equal(lid.position.y,0)
        assert.equal(core.visible,false);assert.equal(o.prompt,'Открыть матрёшку')
      }
      const stories=[]
      for(let i=0;i<4;i++){
        idle()
        stories.push(o.read(g))
        frame(2)
        assert.equal(r.drill(cam,p),true)
        assert.equal(o.prompt,'Закрыть матрёшку')
        assert.equal(core.visible,true)
        assert.ok(lid.position.y>.6&&core.position.y>.421)
        if(i===1){
          o.read(g)
          frame(1.4)
        }else frame(4)
      }
      idle()
      assert.equal(clicks,4)
      assert.equal(new Set(stories).size,3)
      assert.equal(stories[0],stories[3])
      g.settings.audio=false
      o.read(g);frame(.72);p.x=0;frame(.1);idle()
      p.x=o.x;o.read(g);frame(.72)
      r.react('rob');frame(.1);idle()
      assert.equal(o.read(g),'Мастерская закрыта')
      assert.equal(clicks,4)
    }finally{r.dispose()}
  }
})

test('Патриаршая площадь. Прогулки, фотографии и бесплатный путеводитель',()=>{
  const d=world.doors.find(d=>d.tenants.some(t=>t.type==='information'&&t.source==='i-ola-visit'))
  const t=d.tenants.find(t=>t.source==='i-ola-visit')
  assert.equal(identify(d,t)?.family,'visitor')
  assert.notEqual(identify(d,{...t,addr:'Другой квартал'})?.family,'visitor')
  const r=makeRoom(d,t)
  try {
    assert.equal(r.profile.evidence,'part')
    assert.equal(r.shop.item,'Путеводитель')
    assert.equal(r.shop.price,0)
    assert.equal(r.shop.loot,0)
    assert.equal(r.terraces,undefined)
    assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.42))
    const [stand,screen]=r.objects,game={room:r,photos:[]}
    sweep(r,r.exit,r.counter,.48)
    for(const o of r.objects){
      sweep(r,r.start,{x:o.x,z:r.start.z})
      sweep(r,{x:o.x,z:r.start.z},o)
      assert.ok(dist(r.counter,o)>1.82&&dist(r.start,o)>1.55)
    }
    assert.equal(new Set([stand.read(),stand.read(),stand.read(),stand.read()]).size,4)
    assert.match(screen.read(game),/снимок/)
    game.photos=[{label:'Площадь'},{label:'Бульвар'}]
    const p={...screen,speed:0},c=new PerspectiveCamera(65,844/390,.07,60)
    for(const label of ['Площадь','Бульвар','Площадь']){
      assert.ok(screen.read(game).endsWith(label))
      r.update(.03,p)
      assert.equal(r.drill(c,p),true)
      assert.equal(screen.prompt,'Следующий снимок')
    }
    r.update(.03,r.start)
    assert.equal(r.drill(c,r.start),false)
    assert.equal(screen.prompt,'Смотреть фотовыставку')
    assert.ok(screen.read(game).endsWith('Площадь'))
    for(let i=0;i<161;i++)r.update(1/30,p)
    assert.equal(r.drill(c,p),false)
    assert.equal(game.photos.length,2)
    assert.ok(budget(r)<12500)
  }finally{r.dispose()}
})
