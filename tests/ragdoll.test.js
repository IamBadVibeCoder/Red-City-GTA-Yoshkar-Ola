import test from 'node:test'
import assert from 'node:assert/strict'
import {fall,simulate} from '../src/ragdoll.js'
import {updatePerson} from '../src/life/people.js'
const open={blocked:()=>false}
const build=(hp=0)=>({x:0,z:0,yaw:0,hp})
const frame=(n,life,dt=1/60,w=open)=>{
  life.time+=dt
  simulate(n,dt,w,life)
  for(const p of n.ragdoll?.nodes||[]){
    assert.ok(Number.isFinite(p.x+p.y+p.z))
    assert.ok(p.y>=p.r-1e-6,'сустав под полом')
  }
}
test('Падение по направлению импульса, фиксированный шаг при 30 и 60 кадрах',()=>{
  for(const dir of [-1,1]){
    const distance=[]
    for(const hz of [30,60]){
      const n=build(),life={time:0,cars:[]}
      fall(n,dir,0,9,'car')
      for(let i=0;i<3*hz;i++)frame(n,life,1/hz)
      assert.ok(n.x*dir>1)
      assert.ok(n.ragdoll.points.chest.y<.46)
      for(const {a,b,min,max} of n.ragdoll.links){
        const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
        assert.ok(d>=min-.04&&d<=max+.04,'связь разорвана')
      }
      distance.push(n.x)
    }
    assert.ok(Math.abs(distance[0]-distance[1])<.001)
  }
})
test('Удар у стены и под аркой не выбрасывает суставы за границы',()=>{
  const n=build(),life={time:0,cars:[]}
  const wall={blocked:(x,z,r)=>x+r>.48,clearance:()=>3.8}
  fall(n,1,-.17,42)
  for(let i=0;i<245;i++){
    frame(n,life,1/60,wall)
    for(const p of n.ragdoll.nodes)assert.ok(p.x+p.r<.481&&p.y+p.r<=3.801)
  }
})
test('Восстановление после нефатального удара не происходит внутри автомобиля',()=>{
  const n=build(62),life={time:0,cars:[]}
  n.down=2.7
  fall(n,0,-1,0,'fist')
  for(let i=0;i<100;i++)frame(n,life)
  life.cars=[{x:n.x,z:n.z,yaw:0,variant:0,speed:0}]
  for(let i=0;i<80;i++)frame(n,life)
  assert.ok(n.ragdoll)
  life.cars=[]
  for(let i=0;i<200;i++)frame(n,life)
  assert.ok(!n.ragdoll)
  assert.equal(n.gesture,'idle')
})
test('У движущегося седана пешеход получает импульс один раз и потом встаёт',()=>{
  const n=build(100),car={x:.4,z:2.33,speed:5,variant:0,yaw:0},player={...car,car}
  let reported=0
  const life={world:open,cars:[car],time:0,report(){reported++}}
  updatePerson(life,n,player,1/30)
  assert.ok(n.ragdoll&&n.hp<100&&n.hp>0)
  for(let i=0;i<160;i++){car.z-=5/30;frame(n,life,1/30)}
  assert.equal(reported,1)
  assert.ok(!n.ragdoll)
})
