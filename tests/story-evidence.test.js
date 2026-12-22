import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Box3} from 'three'
import {Campaign,driverBeats} from '../src/story/driver.js'
import {cases,keepsake,evidenceAt,readyEvidence,alignEvidence,restoreEvidence,hearEvidence} from '../src/story/evidence.js'
import {makeClue} from '../src/indoors/clues.js'
import {evidenceLens} from '../src/indoors/evidence-props.js'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const run=(saved,wedding=false)=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(text){this.message=text},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,saved,wedding)
  return g
}
function checkpoint(id,index=0){
  const c=new Campaign()
  while(!c.done){
    if(c.goal?.id===id||c.dialogue?.id===id)break
    if(c.goal)c.complete()
    else c.next(c.dialogue.choice?index:undefined)
  }
  assert.equal(c.snapshot().id,id)
  return {story:{campaign:c.snapshot()}}
}

test('Снимки доступны по обоим путям. Старые сохранения открывают только реально пройденные этапы',()=>{
  let found=0
  for(const beat of driverBeats){
    const c=evidenceAt(beat.id)
    if(!c)continue
    assert.equal(beat.kind,'inspect')
    assert.ok(!beat.requires)
    assert.equal(c.items.length,2)
    assert.equal(c.sources.length,2)
    for(const answer of [0,1]){
      const old=checkpoint(beat.id,answer).story
      const g={campaign:new Campaign(old.campaign)}
      restoreEvidence(g,['broken',...cases.flatMap(pair=>[pair.key,pair.key])],driverBeats)
      assert.equal(g.evidence.found.size,found)
      assert.ok(!g.evidence.found.has(beat.id))
      assert.equal(g.evidence.solved.length,Math.floor(found/2))
      assert.equal(readyEvidence(g.evidence),0)
    }
    found++
  }
  assert.equal(found,10)
  const g=run(checkpoint('finished',1))
  assert.equal(readyEvidence(g.evidence),5)
  assert.equal(g.evidence.found.size,10)
  assert.ok(!g.inventory[keepsake])
})

test('Улика в открытом мире требует закончить осмотр. Незавершённое действие и меню не выдают вторую половину',()=>{
  const saved=checkpoint('d08-g1'),target=driverBeats.find(o=>o.id==='d08-g1')
  saved.story.location={x:target.x,z:target.z,yaw:0}
  const g=run(saved),before=g.money
  assert.equal(g.interaction[1],'mission')
  assert.match(g.interaction[0],/Улика/)
  assert.equal(g.evidence.found.size,1)
  assert.equal(alignEvidence(g,cases[0],-cases[0].origin),false)
  g.action()
  for(let i=0;i<36;i++)g.step(1/30,{})
  assert.equal(g.goal.id,target.id)
  g.save()
  const resume=run(structuredClone(g.runs))
  assert.equal(resume.evidence.found.size,1)
  for(let i=0;i<60;i++)g.step(1/30,{})
  assert.equal(readyEvidence(g.evidence),1)
  assert.ok(!g.menu)
  assert.equal(g.money,before)
  assert.ok(g.dialogue)
  assert.equal(run(structuredClone(g.runs)).evidence.found.size,2)
})

test('Совместить обрывки можно в произвольном порядке. Сувенир один на все пять печатей и переживает перезагрузку',()=>{
  let g=run(checkpoint('finished'))
  const story=g.campaign.snapshot()
  for(const pair of [...cases].reverse()){
    assert.equal(alignEvidence(g,pair,NaN),false)
    assert.equal(alignEvidence(g,pair,0),false)
    assert.equal(alignEvidence(g,pair,-pair.origin+5),false)
    assert.equal(alignEvidence(g,pair,-pair.origin-3),true)
    assert.equal(alignEvidence(g,pair,-pair.origin),false)
    const n=g.evidence.solved.length
    g=run(structuredClone(g.runs))
    assert.equal(g.evidence.solved.length,n)
    assert.equal(readyEvidence(g.evidence),5-n)
    assert.deepEqual(g.campaign.snapshot(),story)
    assert.equal(g.inventory[keepsake],n===5?1:undefined)
  }
  const slots=structuredClone(g.runs)
  g.load(true,slots)
  assert.equal(g.evidence,null)
  assert.equal(g.inventory[keepsake],undefined)
  g.load(false,slots,true)
  assert.equal(g.evidence,null)
  g.load(false,slots)
  assert.equal(g.inventory[keepsake],1)
})

test('Приближение к отдельному предмету подсвечивается и звучит однократно, с учётом отключённого звука',()=>{
  const goal=driverBeats.find(o=>o.id==='d13-g3')
  let count=0
  const master={}
  const node={frequency:{},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},
    connect(){return node},start(){count++},stop(){}}
  const g={player:{x:goal.x+7,z:goal.z},life:{},settings:{audio:true},evidence:{},
    sound:{master,ctx:{currentTime:0,state:'running',createOscillator:()=>node,createGain:()=>node}}}
  hearEvidence(g,goal)
  assert.equal(count,0)
  g.player.x=goal.x
  hearEvidence(g,goal);hearEvidence(g,goal)
  assert.equal(count,2)
  g.evidence={};g.settings.audio=false
  hearEvidence(g,goal)
  assert.equal(count,2)
})

test('Все десять моделей включают один блик, рисуются пакетами и полностью освобождаются',()=>{
  const camera=new PerspectiveCamera()
  for(const pair of cases)for(const id of pair.items){
    const step=driverBeats.find(o=>o.id===id)
    const group=makeClue(step)
    const raw=new Box3().setFromObject(group)
    assert.ok(raw.min.y>=-.01&&raw.max.y<.72,id)
    const flash=group.children.find(n=>n.name.startsWith('Улика ·'))
    assert.ok(flash,id)
    let freed=0,triangles=0
    for(const mesh of group.children){
      triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*(mesh.count||1)
      mesh.geometry.addEventListener('dispose',()=>freed++)
      mesh.material.addEventListener('dispose',()=>freed++)
    }
    assert.ok(triangles<5800,id+' '+triangles)
    assert.ok(group.children.length<=6)
    group.userData.update(2,camera,23)
    assert.equal(flash.visible,false)
    group.userData.update(2,camera,3)
    assert.equal(flash.visible,true)
    const box=new Box3().setFromObject(group)
    assert.ok(box.min.y>=-.01&&box.max.y<.72,id)
    const size=group.children.length
    group.userData.dispose()
    assert.equal(group.children.length,0)
    assert.equal(group.userData.update,undefined)
    assert.equal(freed,size*2)
  }
})

test('Во время осмотра все детали помещаются в кадр. Патруль и помехи возвращают общий план',()=>{
  const camera=new PerspectiveCamera(55,640/320,.08,1200)
  for(const pair of cases)for(const id of pair.items){
    const goal=driverBeats.find(o=>o.id===id)
    const life={people:[],cars:[]}
    const g={world,evidence:{},goal,player:{},enemies:[],life,searching:goal.duration*.58}
    assert.equal(evidenceLens(g,camera),true,id)
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    const clue=makeClue(goal)
    clue.position.y=Math.max(0,world.floor(goal.x,goal.z,0)||0)
    clue.updateMatrixWorld()
    for(const node of clue.children)if(node.isInstancedMesh){
      node.computeBoundingBox()
      const box=node.boundingBox.clone().applyMatrix4(node.matrixWorld)
      const center=box.getCenter(camera.position.clone()).project(camera)
      assert.ok(Math.abs(center.x)<.8&&Math.abs(center.y)<.8,id)
    }
    life.wanted=1
    assert.equal(evidenceLens(g,camera),false)
    life.wanted=0;life.people.push({x:goal.x,z:goal.z})
    assert.equal(evidenceLens(g,camera),false)
    clue.userData.dispose()
  }
})

test('У автовокзала уведомление об улике приходит вместе с наградой, не подменяя её',()=>{
  const save=checkpoint('d13-g3',1),o=driverBeats.find(b=>b.id==='d13-g3')
  save.story.location={x:o.x,z:o.z,yaw:0}
  const g=run(save),start=g.money
  assert.equal(g.campaign.choices.pass,1)
  g.action()
  for(let i=0;i<60;i++)g.step(1/30,{})
  assert.equal(g.money-start,1180)
  assert.equal(readyEvidence(g.evidence),2)
  assert.match(g.message,/Билет в один конец.*Улики/)
  assert.match(g.message,/₽/)
})
