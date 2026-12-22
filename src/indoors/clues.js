import {scatteredPhones} from './handsets.js'
import { Group } from 'three'
import { Kit } from './kit.js'
import { evidenceProp, glint } from './evidence-props.js'

const ivory = 0xfff0cc, dark = 0x242a34, red = 0xb51b33, gold = 0xdba658

function flower(k) {
  k.rod(0x356142, 0, .035, .044, .014, .26, .014, 0, 0, 1.48)
  k.ball(0x448558, -.048, .052, .07, .081, .046, .17, .75)
  k.ball(0x326348, .056, .055, .05, .09, .051, .19, -.72)
  for(let i=0;i<8;i++){
    const a = i * Math.PI / 4
    k.ball(i%2 ? red : 0xe44548, .062*Math.sin(a), .058, -.075+.06*Math.cos(a), .11, .073, .095, a)
  }
  k.ball(0xf6725d,0,.099,-.078,.101,.085,.094)
  k.box(0xf4ddae,.027,.059,.12,.19,.015,.083,.32)
  k.box(red,.027,.068,.12,.16,.005,.01,.32)
}

function paper(k, envelope) {
  k.box(ivory,0,.027,0,.35,.025,.21)
  k.box(0xccb28f,0,.041,0,.33,.005,.19)
  k.box(0xffefd2,0,.047,-.007,.324,.008,.176)
  if (envelope) {
    k.box(red,0,.058,0,.055,.013,.21)
    k.rod(gold,0,.068,0,.064,.012,.064)
  } else {
    k.box(red,-.058,.056,-.055,.15,.009,.025)
    for (let i=0;i<4;i++) k.box(dark,-.064,.056,-.015+i*.021,.13,.009,.008)
    for (let i=0;i<6;i++) k.box(dark,.05+i*.016,.056,.018,.006,.009,.084)
  }
}

function suitcase(k, width, tall, tint) {
  k.box(tint,0,tall/2,0,width,tall,.4)
  k.box(0x101419,0,tall*.78,0,width+.008,.017,.408)
  k.box(0x0d1013,0,tall*.43,.241,.15,.032,.03)
  for(const sign of [-1,1]) {
    k.box(dark,.066*sign,tall*.43,.22,.022,.03,.055)
    k.box(0xa6a7a5,width*.32*sign,tall*.76,.209,.064,.078,.018)
    k.box(0x323640,width*.42*sign,tall+.004,0,.04,.012,.404)
  }
  k.box(0xebdcc5,0,tall+.01,0,.17,.011,.09)
  k.box(red,0,tall+.018,0,.12,.009,.018)
}

function tokens(k, bank) {
  if(bank){
    k.box(0x4a2c21,0,.043,0,.34,.086,.226)
    k.box(0x151d27,0,.092,0,.329,.017,.217)
    k.box(0x704635,0,.165,-.1,.339,.149,.032,.0,.0,-.24)
    k.box(gold,0,.082,.121,.046,.026,.019)
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.059,z=i%2?.037:-.035
    for(let j=0;j<=i;j++) {
      const y=(bank?.111:.019)+j*.014
      k.rod([0x227e5d,0xc34027,0x31548d][i%3],x,y,z,.056,.013,.056)
      k.rod(ivory,x,y+.007,z,.032,.003,.032)
    }
  }
}

function numberPlate(k) {
  k.box(0x28313c,0,.028,0,.51,.025,.112)
  k.box(ivory,0,.043,0,.502,.006,.104)
  for(let i=0;i<6;i++) {
    const x=-.201+i*.06
    k.box(dark,x,.049,0,.013,.006,.063)
    k.box(dark,x+.01,.049,.022,.03,.006,.013)
    if(i%2)k.box(dark,x+.01,.049,-.021,.03,.006,.013)
  }
  k.box(dark,.151,.049,0,.004,.006,.105)
  k.box(dark,.181,.049,-.014,.01,.006,.036)
  k.box(dark,.211,.049,-.014,.015,.006,.036)
  k.box(red,.202,.049,.027,.05,.006,.008)
  k.box(0x314d83,.202,.049,.018,.05,.006,.008)
}

function ticketRoll(k) {
  k.rod(0xe5cc8d,-.075,.083,0,.15,.12,.15,0,0,Math.PI*.5)
  k.rod(0x7d654b,-.075,.083,.061,.041,.013,.041,0,0,Math.PI*.5)
  k.box(ivory,.109,.021,0,.37,.012,.119)
  for(let i=0;i<5;i++) {
    const x=.025+i*.06
    k.box(0x96534b,x,.031,0,.008,.006,.115)
    k.box(dark,x+.023,.031,-.018,.021,.006,.031)
  }
}


export function makeClue(goal) {
  if(goal?.kind !== 'inspect') return null
  const mesh = new Group(), k = new Kit()
  mesh.name = goal.id
  mesh.position.set(goal.x,0,goal.z)
  mesh.rotation.y = .52
  const separate=goal.id==='d08-g1'||goal.id==='d13-g3'||goal.id==='d46-g3'||goal.id==='d57-g4'
  if(!separate)switch(goal.prop||goal.id){
    case 'phones': scatteredPhones(mesh);return mesh
    case 'chips': tokens(k,false); break
    case 'bank': tokens(k,true); break
    case 'plate': numberPlate(k); break
    case 'tickets': ticketRoll(k); break
    case 'paper': paper(k,false); break
    case 'flower': flower(k); break
    case 'envelope': paper(k,true); break
    case 'carbon': paper(k,false); break
    case 'holster':
      k.box(0x55382b,.044,.036,0,.22,.067,.117)
      k.box(0x87563f,.112,.041,.067,.087,.07,.155,-.28)
      k.box(dark,-.047,.076,0,.137,.037,.052)
      k.box(gold,.04,.081,.017,.041,.025,.055)
      break
    case 'key':
      k.box(0x416684,0,.35,0,.86,.7,.56)
      k.box(0x273b4d,0,.725,0,.89,.075,.59)
      k.box(0xeee9bf,0,.44,.287,.24,.14,.012)
      k.box(dark,0,.43,.3,.13,.043,.017)
      k.rod(gold,0,.31,.3,.062,.032,.062,0,0,Math.PI*.5)
      break
    case 'memory':
      k.box(dark,0,.031,0,.3,.05,.22)
      k.lamp(0xa9d9f9,0,.06,0,.265,.012,.193)
      for(let i=0;i<3;i++) k.box(0x4768ae,0,.068,-.04+i*.04,.17,.008,.022)
      break
    case 'case':
    case 'trunk': suitcase(k,1.08,.18,0x444934); break
    default: suitcase(k,.62,.34,0x6a4833)
  }
  const height=evidenceProp(k,goal.id)
  k.finish(mesh)
  const release=height&&glint(mesh,goal.id,height)
  mesh.userData.dispose = () => { mesh.removeFromParent(); if(release)release(); k.dispose() }
  return mesh
}
