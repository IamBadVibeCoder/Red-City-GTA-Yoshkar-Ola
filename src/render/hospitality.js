import {Vector3, Euler, Quaternion} from 'three'
import {beverage,hold,stream} from './hospitality-props.js'

const V=new Vector3(),P=new Vector3(),Q=new Quaternion(),restore=new Quaternion()
const A=new Quaternion(),B=new Quaternion(),C=new Quaternion(),angles=new Euler()
const near=new Vector3(),adjust=new Vector3(),touch=new Vector3()
const vertical=new Quaternion().setFromEuler(new Euler(Math.PI/2,0,0))
const horizontal=new Quaternion().setFromEuler(new Euler(Math.PI/2,0,Math.PI/2,'ZXY'))
const turn=(x=0,y=0,z=0)=>Q.setFromEuler(angles.set(x,y,z,'YXZ'))
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const fade=(phase,a,b,c,d)=>smooth((phase-a)/(b-a))*smooth((d-phase)/(d-c))
const side=[-1,1]
const deskDown=new Set(['type','stamp','write','scan','wipe','measure','pack','parcel','wrap','tool'])
const nearDown=new Set(['read','check','inspect','pour','brew'])

// Work gestures use the same skeleton and two-link solve as the game.
// No per-frame arrays, extra animation tracks or copied skin geometry.
export function indoorLean(b,n,t){
  const a=n.task,w=a.weight,k=a.kind
  if(n.styleVisitor){
    b.torso.rotation.x=-.096+.0075*Math.cos(t*1.082)
    b.torso.rotation.y*=.4
    return
  }
  if(!w)return
  if(k==='dance'){
    const pulse=a.beat*Math.PI,q=w*a.energy
    // Load the supporting leg just before the beat and rebound on the
    // offbeat. Oppose the yaw of the shoulders and keep the gaze level.
    const sway=Math.cos(pulse-.438)
    b.torso.position.x+=q*.097*sway
    b.torso.position.y-=w*(.059+.029*Math.cos(pulse*2-.45))
    b.torso.rotation.x-=.049*w+.055*q*Math.cos(pulse*2+.28)
    b.torso.rotation.y+=q*(.21*Math.sin(pulse-.395)+.147*Math.cos(.25*pulse))
    b.torso.rotation.z+=q*.089*Math.cos(pulse-1.42)
    b.head.rotation.x+=q*(.086*Math.cos(2*pulse-.25)+.028)
    b.head.rotation.y-=q*.146*Math.sin(pulse-.397)
    b.head.rotation.z-=q*.119*Math.cos(pulse-1.853)
    return
  }
  const p=a.phase, nod=Math.sin(p*15.708)
  let lean=0,look=0
  if(deskDown.has(k)){lean=.125;look=-.349}
  else if(k==='scent'){lean=.034;look=-.253+.196*fade(p,.212,.412,.631,.766)}
  else if(nearDown.has(k)){lean=.053;look=-.311}
  else switch(k){
    case 'listen': look=.053*nod;lean=.024+.018*nod;break
    case 'explain':
    case 'chat': lean=.029+.031*Math.sin(p*9.4);look=.011+.028*nod;break
    case 'sip':{
      const up=fade(p,.212,.443,.678,.85)
      lean=.065*(1-up)
      look=-.166+.291*up
      break
    }
    case 'serve':lean=.083+.263*p;look=-.087;break
    case 'eat':{
      const up=fade(p,.298,.523,.624,.84)
      lean=.141-.044*up
      look=-.271+.211*up
      break
    }
    case 'pay':
    case 'accept':
    case 'offer':lean=.096;look=-.094;break
    case 'photo':look=-.291*(1-fade(p,.13,.42,.71,.876));break
    case 'browse':lean=.107;look=-.058+.173*Math.sin(p*5.7);break
  }
  b.torso.rotation.x-=lean*w
  b.torso.rotation.z+=.012*w*Math.sin(t*1.52+n.variant)
  b.head.rotation.x+=look*w
  if(look<-.071||k==='photo')b.head.rotation.y*=1-.88*w
  if(k==='listen')b.head.rotation.z+=.079*w*a.side
}

function hand(b,reach,sign,w,x,y,z,pitch=1.57,yaw=0,roll=0,out=.52){
  if(w<=0)return
  const label=sign>0?'R':'L',arm=b['arm'+label],fore=b['fore'+label],wrist=b['hand'+label]
  if(w<1){A.copy(arm.quaternion);B.copy(fore.quaternion);C.copy(wrist.quaternion)}
  P.set(x,y,z)
  if(pitch!==null)restore.setFromEuler(angles.set(pitch,yaw,roll,'ZXY'))
  reach(b,label,P,restore,out*sign,-.79,.357)
  if(w<1){
    arm.quaternion.slerp(A,1-w)
    fore.quaternion.slerp(B,1-w)
    wrist.quaternion.slerp(C,1-w)
  }
}
// Model-space position of the tool + its rotated handle, minus the offset
// of the measured grasp centre from the wrist of the existing steering hand.
function grasp(data,reach,w,shape,x,y,z,axis=vertical,amount=1){
  restore.copy(Q).multiply(axis)
  adjust.set(x,y,z).applyQuaternion(Q)
  touch.set(0,-.071,-.011).applyQuaternion(restore)
  adjust.sub(touch)
  hand(data.bones,reach,1,w,V.x+adjust.x,V.y+adjust.y,V.z+adjust.z,null,0,0,.694)
  if(shape&&amount>.01)hold(data,shape,restore,adjust.negate(),Q,amount)
}
function face(b,y,z){
  return near.set(0,y,z).applyQuaternion(b.head.quaternion).add(b.head.position)
    .applyQuaternion(b.torso.quaternion).add(b.torso.position)
}
function carry(data,code,scale,x,y,z,rx=0,ry=0,rz=0){
  if(scale<=.01)return
  hold(data,code,restore,V.set(x,y,z),turn(rx,ry,rz),scale)
}
function atTable(data,n,t,reach,active){
  const {bones:b,rig}=data,{table,task:a}=n
  const p=a.phase,w=active?a.weight:0
  const lift=a.kind==='sip'?fade(p,.195,.44,.642,.834)*w:0
  const shake=lift*.078*Math.sin(p*18)
  const tilt=.735*lift+shake
  const level=(table.height-.014)/rig.scale.y
  const d=table.distance/rig.scale.z
  const xu=(table.snack?.193:.233)/rig.scale.x
  const y=level+.047,z=-(d-(table.snack?.178:.146))
  V.set(xu,y,z)
  // A drink ordered at the table arrives with the waiter. The hero sits
  // facing local -Z; keep the cup on its saucer until the first sip.
  if(table.tray)V.set((table.tray.x-n.x)/rig.scale.x,
    (table.tray.y+.077)/rig.scale.y,(table.tray.z-n.z)/rig.scale.z)
  if(lift>0){
    // Pivot the near rim of the cup about the lips as it tilts.
    const tip=face(b,.063,-.107)
    V.lerp(tip.sub(adjust.set(0,.048,.042).applyQuaternion(turn(tilt))),lift)
    V.y+=Math.sin(Math.PI*lift)*.101
    V.x+=Math.sin(Math.PI*lift)*.039
  }
  beverage(data,table.lemon,V,tilt)
  if(!active)return
  // Rest both hands clear of the table edge, thumbs turned in.
  const baseline=level+.054+.002*Math.sin(t*2.6+n.phase)
  const edge=(table.snack?.323:.318)/rig.scale.z
  for(const s of side)hand(b,reach,s,1,s*(s===1?.121:.172),baseline,
    -edge-(s<0?.033:0),1.534,s*.241,s*1.408,.889)
  if(!w)return
  if(a.kind==='sip'){
    turn(tilt)
    grasp(data,reach,w,null,.064,0,0)
  }else if(a.kind==='eat'){
    const up=fade(p,.294,.512,.644,.836)*w
    const arc=Math.sin(Math.PI*up)
    const bite=fade(p,.165,.22,.287,.371)
    V.set(.018-.057*bite,level+.109-.035*bite,-d+.219+.065*bite)
    V.lerp(face(b,n.diningDani?.044:.063,n.diningDani?-.119:-.106),up)
    V.y+=arc*.073
    turn(-.092,-.44+.991*up,-.169+.067*bite)
    grasp(data,reach,w,'spoon',.131,0,0,horizontal,smooth((w-.54)/.38))
  }
}

function pour(data,reach,a){
  const b=data.bones,p=a.phase,w=a.weight,scale=smooth((w-.57)/.36)
  const pour=fade(p,.188,.35,.658,.856)
  const rise=Math.max(0,1/data.rig.scale.y-1)
  const y=1.128+rise,z=-.372
  const cup=-.059
  hand(b,reach,-1,w,cup-.066,y,z+.079,1.577,-.076,-.086,.774)
  if(scale>.01)beverage(data,false,V.set(cup,y,z),0,scale)
  const angle=1.164*pour
  turn(0,0,angle)
  V.set(.162-.122*pour,y+.063+.144*pour,z)
  if(pour>.92&&scale>.97){
    touch.set(-.065,.078,0).applyQuaternion(Q).add(V)
    stream(data,touch.x,y+.046,z,touch.y-y-.046)
  }
  grasp(data,reach,w,'jug',.079,.012,0,vertical,scale)
}

function manicure(data,n,reach){
  const {rig,bones:b}=data,a=n.task
  const specialist=n.manicure==='stylist'
  const rx=1/rig.scale.x,ry=1/rig.scale.y,rz=1/rig.scale.z
  // Both hands rest above the padded support. Only the free hand gestures
  // during the exchange, so there is no sudden move across the table.
  const sign=specialist?-1:1
  if(!specialist)hand(b,reach,-1,1,-.068*rx,.876*ry,-.499*rz,1.615,-.061,-1.532,.771)
  else hand(b,reach,1,1,.086*rx,.908*ry,-.415*rz,1.544,.042,1.438,.846)
  const up=a.kind==='chat'?a.weight:0
  hand(b,reach,sign,1,sign*(.191+.089*up),(.861+up*(.176+.054*Math.sin(a.phase*18)))*ry,
    -.312*rz,1.641+.729*up,sign*.109,sign*(1.448-1.422*up),.913)
  if(!specialist||a.kind!=='write'||a.weight<=0)return
  const p=a.phase
  V.set((.096-.057*p)*rx,(.942+.016*(1+Math.sin(38*p)))*ry,(-.642-.026*Math.cos(38*p))*rz)
  turn(.251,-.209,-.087)
  grasp(data,reach,a.weight,'brush',0,0,0,vertical,smooth((a.weight-.554)/.418))
}

export function indoorPose(data,n,t,reach,active,solveLimb){
  if(data.workItem)data.workItem.visible=false
  if(data.cup)data.cup.visible=false
  if(data.stream)data.stream.visible=false
  const a=n.task
  if(!a?.inside||data.lod===2)return
  if(n.manicure&&active)return manicure(data,n,reach)
  if(n.table)atTable(data,n,t,reach,active)
  if(!active||!a.weight)return
  const {bones:b,rig}=data,k=a.kind,w=a.weight,p=a.phase
  const beat=Math.sin(p*14.19),arc=Math.sin(p*Math.PI)
  const height=b.torso.position.y
  const scale=smooth((w-.547)/.401)
  const desk=((a.top??(n.reader?.79:1.025))-.014)/rig.scale.y
  if(k==='serve'){
    for(const s of side)hand(b,reach,s,w,s*.158/rig.scale.x,
      (a.level-.015)/rig.scale.y,-(a.reach-.075)/rig.scale.z,1.525,s*.083,-s*1.498,.995)
    return
  }
  if(k==='dance'){
    const pulse=a.beat*Math.PI,mood=a.energy
    for(const s of side){
      const label=s===1?'R':'L'
      const lift=w*Math.max(0,-s*Math.cos(pulse-.39))
      const stride=Math.cos(pulse*.25)
      V.set(s*(.139+.054*lift),.107+lift*(.073+.024*s*stride),lift*.148*stride+.069*s*w)
      turn(-.145*lift,-s*.13*w,0)
      solveLimb(b.torso,b['thigh'+label],b['shin'+label],b['foot'+label],V,Q,s*.245,-.04,-1)
      const reachUp=smooth((s*Math.cos(pulse*.25-.36)-.347)*1.6)*mood
      const rhythm=s*Math.cos(pulse-.989)
      const open=.294+mood*(.079*rhythm+.103*Math.sin(.5*pulse))
      hand(b,reach,s,w,s*open+b.torso.position.x,height+.345+.124*rhythm+.334*reachUp,
        -.347-.087*rhythm+.148*reachUp,1.67+.73*reachUp+.351*rhythm,s*.3,-s*.247,.85)
    }
    return
  }
  if(k==='clap'){
    const open=.5+.5*Math.cos(p*8*Math.PI)
    const lift=.021*Math.sin(p*8*Math.PI)
    for(const s of side)hand(b,reach,s,w,s*(.064+.11*open),
      height+.317+lift+s*.024,-.334-.047*open,2.104,s*.271,-s*.176,.84)
    return
  }
  if(k==='scent'){
    const lift=fade(p,.212,.439,.652,.833)
    // Position the paper from the nose, solving the grip from the other
    // end. It stays in front of the lips even while the head turns.
    const nose=face(b,.094,-.158)
    turn(.431+.322*lift,.073,-.318-.124*lift)
    V.set(.22,1.176,-.352).lerp(nose.sub(adjust.set(0,.154,0).applyQuaternion(Q)),lift)
    V.z-=Math.sin(lift*Math.PI)*.093
    grasp(data,reach,w,'strip',0,0,0,vertical,scale)
    return
  }
  if(a.stir&&k==='tool'){
    const cycle=21.31*p
    // The pot is fixed to a 91 cm worktop. The student remains well on
    // the opposite side, and the spoon follows the inner rim in a circle.
    hand(b,reach,-1,w,-.154/rig.scale.x,1.161/rig.scale.y,-.555/rig.scale.z,1.566,-.094,-.046,.737)
    V.set(.063*Math.sin(cycle)/rig.scale.x,1.369/rig.scale.y,(-.572+.064*Math.cos(cycle))/rig.scale.z)
    turn(.816-.058*Math.cos(cycle),-.042*Math.sin(cycle),.041*Math.sin(cycle))
    grasp(data,reach,w,'ladle',0,0,0,vertical,scale)
    return
  }
  if(a.clipper&&k==='tool'){
    // Both targets are measured from the occupied seat next to the stylist.
    // Work along the nape, lifting the comb with the free hand.
    const curl=Math.sin(p*29.183)
    hand(b,reach,-1,w,-.143,1.366/rig.scale.y,-.517/rig.scale.z,1.792,-.021,-.327,.749)
    V.set(.101-.09*arc,(1.292+.062*(1+curl))/rig.scale.y,(-.582+.012*Math.cos(p*29.183)+.006*curl)/rig.scale.z)
    turn(-.424+.075*curl,0,-.116)
    grasp(data,reach,w,'clipper',0,0,0,vertical,scale)
    return
  }
  switch(k){
    case 'chat':
    case 'explain':{
      // One palm punctuates speech, the other supplies a quieter response.
      for(const s of side){
        const lead=a.side===s,v=lead?.75+.24*beat:.279-.14*beat
        hand(b,reach,s,w,s*(.168+.141*v),height+.227+.151*v,-.319-.055*arc,
          1.738+.596*v,s*.237,-s*(.848+.476*arc),.741)
      }
      break
    }
    case 'type':{
      for(const s of side){
        const tap=Math.cos(61*p+s*1.15)
        hand(b,reach,s,w,s*.107+.034*beat,desk+.063+.014*tap,-.432+.021*Math.sin(p*44+s),
          1.39+.135*tap,s*.026,s*1.368,.614)
      }
      break
    }
    case 'read':{
      const y=height+.254+.016*beat
      const x=n.reader?.163:.121
      const z=-.299+.014*beat
      hand(b,reach,-1,w,-x,y,z,1.887,-.39,-.089)
      hand(b,reach,1,w,x,y,z,1.887,.39,.089)
      carry(data,n.reader?'book':'paper',scale,-x,.064,-.09,-.439)
      break
    }
    case 'photo':{
      const up=fade(p,.161,.428,.706,.887)
      const blink=fade(p,.486,.508,.531,.57)+fade(p,.606,.629,.643,.672)
      V.set(.031,height+.262,-.329).lerp(face(b,.088,-.165),up)
      hand(b,reach,-1,w,V.x-.041,V.y-.067,V.z+.012,1.816,-.118,1.229,.794)
      hand(b,reach,1,w,V.x+.088,V.y-.062-.005*blink,V.z+.036,1.989+.162*up,.31,.06,.862)
      carry(data,'camera',scale,-.088,.062,-.036,-.516*(1-up)+(n.headPitch||0)*up)
      break
    }
    case 'check':{
      const y=height+.283+.026*beat
      hand(b,reach,-1,w,-.086,y-.028,-.287,1.898,-.427,-.32)
      hand(b,reach,1,w,.082,y+.005*beat,-.291,2.184,.38,.04)
      carry(data,'phone',scale,-.076,.071,-.081,-.52,.092)
      break
    }
    case 'write':
    case 'stamp':
    case 'tool':{
      const seal=k==='stamp',tool=k==='tool'
      const stroke=seal?.102*(1-fade(p,.266,.462,.538,.736)):
        tool?.072*fade(p,.22,.344,.505,.581):.021*fade(p,.456,.51,.522,.601)
      const x=seal?.078:-.014+.122*(smooth((p-.087)/.376)-smooth((p-.458)/.112)+smooth((p-.579)/.355))+
        .011*Math.sin(61*p)
      const depth=(-.574+.005*Math.sin(77*p)+.032*smooth((p-.43)/.15))/rig.scale.z
      hand(b,reach,-1,w,-.119,desk+.066,-.404,1.521,-.254,-1.34,.765)
      V.set(x,desk+(seal?.076:tool?.159:.095)+stroke,depth)
      turn(.074,0,seal?0:-.287)
      grasp(data,reach,w,seal?'seal':tool?'tool':'pen',0,0,0,vertical,scale)
      break
    }
    case 'pour':
    case 'brew':pour(data,reach,a);break
    case 'wipe':{
      hand(b,reach,1,w,.124+.158*beat,desk+.067,-.449+.067*Math.sin(p*28.3),
        1.53,.129,1.47,.665)
      carry(data,'cloth',scale,.016,-.048,-.093,0,.351*beat)
      break
    }
    case 'parcel':
    case 'pack':
    case 'scan':
    case 'wrap':
    case 'inspect':{
      const box=k==='parcel'||k==='pack'||k==='wrap'
      const inspecting=k==='inspect'
      const y=inspecting?height+.312+.057*arc:desk+.101+.051*arc
      const x=inspecting?.036*beat:.123*Math.cos(4.09*p)
      const span=box?.141:.088
      const z=inspecting?-.33:-.401
      hand(b,reach,-1,w,x-span,y,z,1.724,-.094,-.126,.683)
      hand(b,reach,1,w,x+span,y,z,1.724,.094,.126,.683)
      carry(data,box?'box':'product',scale,-span,.024,-.081,inspecting?-.405:0,.197*beat)
      break
    }
    case 'measure':{
      for(const s of side)hand(b,reach,s,w,s*.18,height+.242+s*.023*beat,-.316,1.713,.044*s)
      carry(data,'ribbon',scale,-.18,.016,-.081,0,0,.119*beat)
      break
    }
    case 'offer':
    case 'pay':
    case 'accept':{
      const receive=k==='accept',x=.169-.059*arc
      const send=receive?1-.6*smooth(p):.524+.476*arc
      // The glass case is in front of this till. Show the receipt just
      // above the counter instead of reaching through the pastries.
      if(n.window)hand(b,reach,1,w,.061,height+.483+.049*arc,-.14-.213*send,1.399,.172,-.914,.615)
      else hand(b,reach,1,w,x,height+.241+.041*beat,-.292-.271*send,1.556,.154,-.876,.664)
      const own=receive?smooth((p-.312)/.179):1-smooth((p-.688)/.206)
      carry(data,k==='pay'?'card':a.key?'key':'ticket',scale*own,-.021,.038,-.112,
        -.041-.126*beat,.13)
      break
    }
    case 'browse':{
      hand(b,reach,a.side,w,.198*a.side,height+.379+.097*beat,-.434-.093*arc,1.721,.088*a.side,.091)
      break
    }
  }
}
