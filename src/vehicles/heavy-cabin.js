import * as T from 'three'
import {Batch} from '../render/mesh.js'
import {driverSeat} from './dashboard.js'
import {windshield,streaks} from './windshield.js'
import {glassMat} from './materials.js'

// The enclosed box is opaque. The two exterior mirrors share the game's
// rear camera instead of showing the cargo in an optical centre mirror.
function wingMirrors(root,data,mount){
  const b=new Batch()
  for(const [x,y,z,w,h] of data.asset.mirrors){
    const s=Math.sign(x)
    const u=.5-s*.273
    b.quad(0xd0dadd,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],
      [u+.086,.153,u-.086,.153,u-.086,.872,u+.086,.872])
  }
  const surface=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0x707b7f})
  const screen=b.build(surface,root,false,false)
  return {screen,surface,eye:mount[1]+.067,last:-1,quality:-1}
}

// Personal items stay below the horizon. A single batch is allocated
// only for the occupied truck and released with the instruments.
function dashTray(root,data,mat){
  const b=new Batch()
  const [,y,z]=data.spec.eye
  const tipper=data.style==='tipper',bread=data.style==='bread'
  // Keep the dashboard caddy behind even the sloped delivery screen.
  const h=y-(tipper?.291:bread?.381:.328)
  const back=z-(tipper?.894:bread?.554:.61)
  const x0=tipper?.399:.327,width=tipper?.589:.31
  const grey=0x323336,steel=0xa7a6a0
  b.box(0x191b1d,x0,h-.009,back,width,.025,.18)
  b.box(grey,x0,h+.009,back+.081,width,.027,.014)
  b.box(grey,x0,h+.009,back-.081,width,.027,.014)
  if(!tipper)b.box(grey,x0,h-.057,back-.113,width,.082,.267)
  if(tipper){
    const x=.434
    // Hard hat, moulded ridge, front brim and elastic headband.
    b.cylinder(0x9a5215,x,h+.011,back,.122,.021,.128,18)
    b.cylinder(0xd8861c,x,h+.032,back,.125,.061,.099,18)
    b.cylinder(0xf8a725,x,h+.093,back,.099,.042,.054,18)
    b.box(0xf5a01b,x,h+.138,back,.057,.014,.113)
    b.box(0xe5901b,x,h+.011,back+.113,.161,.011,.078)
    b.box(0x473527,x,h+.056,back+.118,.077,.034,.008)
    b.box(0xceba79,x,h+.056,back+.124,.061,.011,.006)
  }else if(bread){
    const x=.263
    // Cup and two delivery slips.
    b.cylinder(0x48322a,x,h+.012,back,.041,.045,.045,12)
    b.cylinder(0xe6d4ad,x,h+.057,back,.045,.088,.054,12)
    b.cylinder(0xac3930,x,h+.077,back,.049,.043,.053,12)
    b.cylinder(0x131516,x,h+.145,back,.058,.013,.058,12)
    b.cylinder(0x292a2c,x,h+.158,back,.056,.013,.05,12)
    for(let i=0;i<2;i++){
      b.box(0xe6dec1,.401,h+.011+i*.006,back,.138,.006,.104,.11-i*.28)
    }
    b.box(0x44424c,.401,h+.021,back-.036,.086,.002,.005,-.17)
  }else{
    const x=.287
    b.cylinder(steel,x,h+.014,back,.051,.035,.057,12)
    b.cylinder(0x4f6346,x,h+.049,back,.057,.117,.057,12)
    b.cylinder(0x3e4d32,x,h+.166,back,.057,.031,.042,12)
    b.cylinder(steel,x,h+.197,back,.045,.02,.045,12)
    b.cylinder(0x25231f,x,h+.217,back,.046,.023,.042,12)
    for(let i=0;i<3;i++)b.cylinder(0x303d28,x,h+.085+i*.024,back,.06,.008,.06,12)
    b.box(0x526345,x-.074,h+.124,back,.019,.091,.024)
    for(const dy of [.076,.175])b.box(0x526345,x-.051,h+dy,back,.061,.018,.024)
  }
  b.build(mat,root,false,true)
}

function makeCabin(data,car){
  const mount=data.spec.eye
  const root=new T.Group()
  data.body.add(root)
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71,metalness:.057})
  const dashboard=driverSeat(root,data,car,mount,mat)
  dashTray(root,data,mat)
  const mirror=wingMirrors(root,data,mount)
  const screen=windshield(data.detailed)
  data.glass.material=screen
  data.trim.visible=false
  return {root,mat,mount,mirror,screen,...dashboard}
}

export function endHeavyCabin(data){
  const cab=data.cabin
  if(!cab)return
  for(const seat of cab.occupants||[])if(seat)seat.cast.dispose(seat.actor)
  data.glass.material=glassMat
  data.trim.visible=true
  cab.mirror.surface.map=null
  cab.mirror.target?.dispose()
  cab.screen.dispose()
  const mats=new Set([cab.mat])
  cab.root.traverse(o=>{
    if(o.geometry)o.geometry.dispose()
    if(o.material)mats.add(o.material)
  })
  for(const m of mats){m.map?.dispose();m.dispose()}
  cab.root.removeFromParent()
  data.cabin=null
}

export function heavyCabin(data,car,time,night,minutes,dt) {
  const cab=data.cabin??=makeCabin(data,car)
  streaks(cab.screen,data.lamps.wipers,time,car.rain,night)
  cab.update(car,time,night,minutes,dt)
}
