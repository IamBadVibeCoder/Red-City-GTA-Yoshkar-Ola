import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'

const lib=JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url)))
const up=new Vector3(0,1,0),roll=new Vector3(0,0,1)

// Sample the final skeleton including the actor's build and arm lengths.
// The wrist lies behind the rubber grip, which sits inside the closed fist.
test('Scooter riders keep relaxed elbows on turns and a hand on the bar during dismount',()=>{
  const cast=new Cast(lib)
  for(let id=-1;id<32;id++){
    const s={kind:'scooter',model:'go',mount:1,lean:0,turn:0,side:1,speed:4,rider:true}
    const n={x:0,z:0,yaw:0,speed:4,hp:100,variant:Math.max(0,id),scooter:s}
    if(id===-1)n.role='Даня'
    const g=cast.create(n),b=g.userData.bones
    for(const [mount,turn,lean] of [[1,0,0],[1,.35,.17],[1,-.35,-.17],[.48,0,0],[0,0,0]]){
      Object.assign(s,{mount,turn,lean})
      cast.pose(g,n,.8,.016)
      g.updateMatrixWorld(true)
      for(const sign of mount===1?[-1,1]:[s.side]){
        const side=sign>0?'R':'L',label=[id,side,mount,turn].join('/')
        const at=k=>b[k+side].getWorldPosition(new Vector3())
        const hand=at('hand'),elbow=at('fore'),shoulder=at('arm')
        const grip=sign*(.234-(sign===s.side?.337*(1-mount):0))
        const wrist=new Vector3(grip,1.249,.15).applyAxisAngle(up,-turn)
        wrist.z-=.412
        wrist.applyAxisAngle(roll,lean)
        wrist.x+=s.side*.51*(1-mount)
        wrist.z+=.057
        assert.ok(wrist.distanceTo(hand)<.024,label+' lost handlebar')
        if(mount===1){
          const width=elbow.applyAxisAngle(roll,-lean).x*sign
          assert.ok(width>.15&&width<(turn?.37:.34),label+' elbow splay '+width)
          assert.ok(shoulder.applyAxisAngle(roll,-lean).y-elbow.y>.11,label+' elbow lift')
        }
      }
    }
    cast.dispose(g)
  }
})

test('Waiting cyclists and scooter commuters plant a shoe without letting go of the handlebars',()=>{
  const cast=new Cast(lib)
  for(const [kind,model,grip,height,z] of [['bicycle','city',.292,1.139,-.288],['scooter','go',.234,1.249,-.205]]){
    for(let id=0;id<32;id++){
      const s={kind,model,mount:1,lean:0,turn:0,side:1,speed:0,rider:true,footDown:0,crank:1.04,ai:{exchange:true}}
      const n={x:0,z:0,yaw:0,speed:0,hp:100,variant:id,scooter:s}
      const g=cast.create(n),b=g.userData.bones
      let previous
      for(let step=0;step<=12;step++){
        s.footDown=step/12
        s.lookDoor=.64*s.footDown
        cast.pose(g,n,1+step/30,1/30)
        g.updateMatrixWorld(true)
        const shoe=b.footL.getWorldPosition(new Vector3())
        const label=[model,id,step].join('/')
        if(previous)assert.ok(previous.distanceTo(shoe)<.072,label+' sudden step')
        previous=shoe
        if(step===12){
          assert.ok(Math.abs(shoe.y-.095)<.011,label+' floating sole '+shoe.y)
          assert.ok(shoe.x<-.218,label+' shoe still on the frame')
        }
        for(const sign of [-1,1]){
          const hand=b[sign>0?'handR':'handL'].getWorldPosition(new Vector3())
          const expected=new Vector3(sign*grip,height,z)
          assert.ok(expected.distanceTo(hand)<.026,label+' wrist gap '+expected.distanceTo(hand))
        }
      }
      cast.dispose(g)
    }
  }
})
