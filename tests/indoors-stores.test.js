import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {Run} from '../src/run.js'
import {stationMenu,order,localMenu} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
function kiosk(){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{location:{x:903,z:33,yaw:0},minutes:906,hp:79}})
  return g
}
function check(g){
  const r=g.room
  const floor=access(r),origin=r.door.id+' '+r.scene.name
  for(const p of [r.counter,r.clerk,r.start,r.exit]){
    assert.ok(!r.blocked(p.x,p.z,.379)&&floor(p),origin+' точка '+p.x+' '+p.z)
  }
  const visible=new Set()
  for(const o of r.objects||[]){
    const label=origin+' '+o.prompt+' '+o.x+' '+o.z
    assert.ok(!r.blocked(o.x,o.z,.388)&&floor(o),label)
    Object.assign(g.player,{x:o.x,z:o.z,ground:0})
    assert.equal(g.interaction?.[1],'look',label)
    assert.ok(g.interaction[2]===o,label)
    if(!o.seller)continue
    assert.ok(o.seller===g.tenant,label)
    assert.deepEqual(stationMenu(g,{...o}),[])
    const items=stationMenu(g,o)
    assert.ok(items.length>0,label)
    for(const i of items){
      assert.ok(i.price>0&&i.unit&&i.title,label)
      visible.add(i.id)
    }
    const before=g.money
    order(g,r,items[0].id,true,o)
    assert.equal(g.money,before-items[0].price,label)
    assert.equal(g.inventory[items[0].title],1,label)
    delete g.inventory[items[0].title]
    g.money=before
  }
  Object.assign(g.player,r.exit)
  assert.equal(g.interaction[1],'exit',origin)
  Object.assign(g.player,r.counter)
  assert.equal(g.interaction?.[1],'counter',origin)
  for(const n of r.visitors)if(!n.seated)assert.ok(!r.blocked(n.x,n.z,.355),origin+' покупатель')
  const batch=r.scene.children.filter(c=>c.isInstancedMesh)
  const count=batch.reduce((sum,c)=>sum+c.count*(c.geometry.index?.count||c.geometry.attributes.position.count)/3,0)
  assert.ok(count<59000&&batch.length<=6,origin+' '+count)
  return {count,visible}
}
test('Столовая на трёх адресах · горячая раздача с салатами и обед за столом',()=>{
  const g=kiosk()
  for(const id of [1087,7609,1340]){
    const d=world.doors[id]
    g.enter(d,d.tenants.find(t=>t.name==='Народная столовая'))
    try{
      const r=g.room
      assert.equal(r.profile.code,'narod')
      assert.equal(r.profile.blind,id===1087)
      const {visible}=check(g)
      assert.deepEqual(visible,new Set(localMenu(g).map(o=>o.id)))
      assert.ok(r.waiting.length>=2)
      assert.ok(!r.visitors.some(n=>n.job==='server'))
      const table=r.objects.find(o=>o.station==='dining')
      Object.assign(g.player,{x:table.x,z:table.z,hp:79})
      const initial=g.money,props=r.scene.children.length
      order(g,r,'beet',false,table)
      assert.equal(g.money,initial-205)
      assert.ok(table.busy&&r.waiting.some(o=>o.diningDani))
      assert.ok(r.scene.children.length>props)
      order(g,r,'beet',false,table)
      assert.equal(g.money,initial-205)
      for(let i=0;i<165;i++)r.update(1/30,g.player,720)
      assert.equal(table.busy,false)
      assert.equal(r.scene.children.length,props)
      assert.ok(!r.waiting.some(o=>o.diningDani))
    }finally{g.leave()}
  }
})

test('От пуэра до кваса · вход, касса и покупка с обеих сторон витрины',t=>{
  const g=kiosk(),families={}
  let max=0,total=0
  for(const d of world.doors)for(const shop of d.tenants){
    if(venue(shop).category!=='drinks')continue
    g.enter(d,shop)
    try{
      const r=g.room,c=r.profile.code
      assert.equal(r.profile.family,'drinks')
      assert.equal(r.objects.length,shop.type==='tea'?1:2)
      const {count,visible}=check(g)
      const full=localMenu(g)
      assert.deepEqual(visible,new Set(full.map(o=>o.id)))
      if(c==='local'){
        assert.equal(full.filter(o=>o.section==='Квас из Медведева'&&o.unit==='1,4 л').length,4)
        assert.equal(full.filter(o=>o.section==='Лимонады из Медведева'&&o.unit==='1,5 л').length,6)
      }
      if(shop.name==='ЧайКоффский'){
        assert.equal(c,'teaShop')
        assert.equal(r.profile.brand,shop.name)
        assert.ok(full.some(o=>o.id==='tl-santar')&&full.some(o=>o.id==='coffee'))
        assert.ok(!full.some(o=>o.id==='tea-shu'))
      }
      if(c==='yeti'){
        assert.equal(full[0].title,'Шу пуэр')
        assert.equal(r.waiting.filter(n=>n.seated).length,2)
      }
      families[c]=(families[c]||0)+1
      total++
      max=Math.max(max,count)
    }finally{g.leave()}
  }
  for(const f of ['local','yeti','tap','red','bristol','cellar','village'])assert.ok(families[f])
  t.diagnostic(total+' торговых точек, до '+max+' треугольников · '+JSON.stringify(families))
})

test('Ползунова 25А · шесть световых клеток пешком, ограничение времени и прерывание',()=>{
  const g=kiosk(),d=world.doors[7609]
  g.enter(d,d.tenants.find(t=>t.type==='indoor_playground'))
  try{
    const r=g.room,p=g.player
    check(g)
    Object.assign(p,r.start,{hp:74})
    assert.equal(r.profile.code,'wow')
    const o=r.objects[0]
    assert.ok(g.interaction?.[2]===o)
    g.action()
    assert.ok(o.target&&o.remaining===23)
    let steps=0
    while(o.target&&steps++<800){
      const target=o.target
      g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
      g.step(1/36,{forward:1})
    }
    assert.ok(steps>45&&steps<720)
    assert.equal(o.target,null)
    assert.equal(p.hp,86)
    Object.assign(p,r.start)
    for(let i=0;i<2;i++){
      g.action()
      assert.equal(o.remaining,23)
      for(let j=0;j<942;j++)r.update(1/40,p)
      assert.equal(o.remaining,0)
      assert.equal(p.hp,86)
    }
    g.action()
    r.alarm=true
    r.update(1/30,p)
    assert.equal(o.target,null)
    assert.equal(p.hp,86)
  }finally{g.leave()}
})

test('Печенье и шоколад · доступ к витринам с отдельным ассортиментом',t=>{
  const g=kiosk(),types=new Set()
  let max=0,total=0
  for(const d of world.doors)for(const shop of d.tenants){
    if(!/^(сладкий мир|акконд|алёнка)$/iu.test(shop.name))continue
    g.enter(d,shop)
    try{
      const r=g.room
      assert.ok(r.profile.confectionery)
      const {count,visible}=check(g)
      const full=localMenu(g)
      assert.deepEqual(visible,new Set(full.map(o=>o.id)))
      assert.equal(r.objects.length,2)
      if(shop.name==='Алёнка')assert.ok(visible.has('al-mish'))
      if(shop.name==='Акконд')assert.ok(visible.has('ak-nuts'))
      types.add(r.profile.code)
      total++
      max=Math.max(max,count)
    }finally{g.leave()}
  }
  assert.deepEqual(types,new Set(['akkond','alenka','mir']))
  t.diagnostic(total+' кондитерских, до '+max+' треугольников')
})

test('У витрины Любимой пекарни выбор свежей выпечки и цены на доске',()=>{
  const g=kiosk()
  for(const id of [1678,2158,2182]){
    const d=world.doors[id]
    g.enter(d,d.tenants.find(t=>t.type==='bakery'))
    try{
      const r=g.room
      assert.equal(r.profile.code,'favorite')
      assert.equal(r.profile.evidence,id===2158?'part':'chain')
      const {visible}=check(g)
      const baked=localMenu(g).filter(t=>t.section==='Из печи')
      assert.deepEqual(visible,new Set(baked.map(o=>o.id)))
      for(const [item,price] of [['kurnik',98],['bun',90],['bunCurd',71]]){
        assert.ok(baked.some(t=>t.id===item&&t.price===price))
      }
    }finally{g.leave()}
  }
})

test('Световой пол можно пройти по стрелкам без доступа к координатам следующей цели',()=>{
  const g=kiosk(),d=world.doors[7609]
  const directions=['↑','↗','→','↘','↓','↙','←','↖']
  g.enter(d,d.tenants.find(t=>t.type==='indoor_playground'))
  try{
    const p=g.player,r=g.room,o=r.objects[0]
    for(const yaw of [0,Math.PI*.5,-Math.PI*.75]){
      let angle=null,count=0,steps=0
      g.hint=label=>{
        const i=directions.indexOf(label[0])
        if(i!==-1){
          count++
          angle=i*Math.PI/4
        }
      }
      Object.assign(p,r.start,{hp:75})
      g.cameraYaw=yaw
      g.action()
      while(o.remaining>0&&steps++<720){
        const stick=angle===null?{}:{side:Math.round(Math.sin(angle)),forward:Math.round(Math.cos(angle))}
        g.step(1/30,stick)
      }
      assert.equal(p.hp,87)
      assert.ok(count>=6&&steps<690)
    }
  }finally{g.leave()}
})
