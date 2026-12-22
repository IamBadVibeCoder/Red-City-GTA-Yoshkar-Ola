import chavaynaCourt77 from './chavayna-court77.json' with {type:'json'}
import pushkinaCourt77 from './pushkina-court77.json' with {type:'json'}
import eastCourt76 from './east-court76.json' with {type:'json'}
import orayaCourt75 from './oraya-court75.json' with {type:'json'}
import nolkaCourts75 from './nolka-courts75.json' with {type:'json'}
import sovietCourt75 from './soviet-court75.json' with {type:'json'}
import forestCourt75 from './forest-tale-court75.json' with {type:'json'}
import orayaCourt74 from './oraya-court74.json' with {type:'json'}
import forestCourt74 from './forest-tale-court74.json' with {type:'json'}
import kyrliCourt74 from './kyrli-court74.json' with {type:'json'}
import proGarden72 from './proletarskaya-gardens72.json' with {type:'json'}
import sosnyCourt72 from './sosny-court72.json' with {type:'json'}
import lesnayaCourt71 from './lesnaya-court71.json' with {type:'json'}
import vasilyevaCourt71 from './vasilyeva-court71.json' with {type:'json'}
import {ruemField} from './school70.js'
import stroiteleyCourt69 from './stroiteley-court69.json' with {type:'json'}
import nagornyCourt67 from './nagorny-court67.json' with {type:'json'}
import medYard67 from './medical-yard67.json' with {type:'json'}
import remRails65 from './remzavod-rails65.json' with {type:'json'}
import cherryYard64 from './cherry-yard64.json' with {type:'json'}
import libYard63 from './libknekhta-yard63.json' with {type:'json'}
import westCourts61 from './west-courts61.json' with {type:'json'}
import eshpayacourts61 from './eshpaya-courts61.json' with {type:'json'}
import chekhovacourts60 from './chekhova-courts60.json' with {type:'json'}
import oraya58 from './oraya-courts58.json' with {type:'json'}
import konakova57 from './konakova-courts57.json' with {type:'json'}
import boulevard55 from './sport-yard55.json' with {type:'json'}
import zoyaYards from './zoya-courts54.json' with {type:'json'}
import uraevaYards from './uraeva-courts53.json' with {type:'json'}
import foldYards from './fold-courts53.json' with {type:'json'}
import lebedevaYards from './lebedeva-courts52.json' with {type:'json'}
import mira from './mira-court51.json' with {type:'json'}
import bitvyYards from './bitvy-courts51.json' with {type:'json'}
import kirova from './kirova-court50.json' with {type:'json'}
import bitvyCourts from './bitvy-courts50.json' with {type:'json'}
import golikova from './golikova-court49.json' with {type:'json'}
import hillside from './hillside-courts49.json' with {type:'json'}
import orayaCourt from './oraya-court48.json' with {type:'json'}
import mirnyCourt from './mirny-courts48.json' with {type:'json'}
import entrance47 from './entrance-courts47.json' with {type:'json'}
import baumana from './baumana-court47.json' with {type:'json'}
import oldYards from './old-courts46.json' with {type:'json'}
import extra from './extra-courts45.json' with {type:'json'}
import kursantov from './kursantov-courts45.json' with {type:'json'}
import pavlenko from './pavlenko51-court44.json' with {type:'json'}
import {courtApron} from './court-aprons.js'
import lib from './liebknecht-courts44.json' with {type:'json'}
import sem from './sem-courts43.json' with {type:'json'}
import city from './courts42.json' with {type:'json'}
import suburbs from './suburb-courts42.json' with {type:'json'}
import eastSchools from './nursery-east44.json' with {type:'json'}
import schools from './nursery-grounds44.json' with {type:'json'}
import nursery from './yasnaya-courts44.json' with {type:'json'}
import yasnaya from './suburb-courts43.json' with {type:'json'}

export const courtSets=[city,suburbs,sem,yasnaya,nursery,schools,lib,pavlenko,eastSchools,kursantov,extra,oldYards,baumana,entrance47,mirnyCourt,orayaCourt,hillside,golikova,bitvyCourts,kirova,bitvyYards,mira,lebedevaYards,foldYards,uraevaYards,zoyaYards,boulevard55,konakova57,oraya58,chekhovacourts60,eshpayacourts61,westCourts61,libYard63,cherryYard64,remRails65,medYard67,nagornyCourt67,stroiteleyCourt69,ruemField,vasilyevaCourt71,lesnayaCourt71,sosnyCourt72,proGarden72,kyrliCourt74,forestCourt74,orayaCourt74,orayaCourt75,forestCourt75,sovietCourt75,nolkaCourts75,eastCourt76,pushkinaCourt77,chavaynaCourt77]

// Separate short metal sections can be damaged or vaulted. Unlike a solid
// outline, the measured gaps let a pedestrian reach the actual entrance.
export function courtDetails(w,Layer){
  const rails=w.layers.courtRails=new Layer()
  const pads=w.layers.playPads=new Layer()
  const planters=w.layers.planters=new Layer()
  const sites=w.sites.courts42={benches:[],rails:[],beds:[]}
  // Pitches already have their own markings and sand in the mesh.
  // Keep the same outline for walking, tyres and vegetation.
  for(const p of w.sites.recreation){
    if(p.area===2404&&p.kind==='basket'){
      // Existing pitch by 7A. The asphalt continues beyond the painted lines.
      const width=38.4,depth=20.1
      p.apron={width,depth,color:0x857a74}
      pads.insert({...p,width,depth,pitch:true,style:0},p.x,p.z,p.x,p.z,24)
      continue
    }
    if(!p.court||!p.enclosure&&p.area!==-3)continue
    const width=p.width+(p.enclosure?3.14:1.275),depth=p.depth+(p.enclosure?2.02:1.091)
    const item={...p,width,depth,style:p.area===-3?1:0,pitch:true}
    pads.insert(item,p.x,p.z,p.x,p.z,Math.hypot(width,depth)*.5+1.6)
  }
  for(const survey of courtSets){
    for(const p of survey.paths||[])courtApron(w,{p,material:'stone'})
    for(const [x,z,ang,width,depth,style] of survey.surfaces||[]){
      const item={x,z,ang,width,depth,style,c:Math.cos(ang),s:Math.sin(ang)}
      pads.insert(item,x,z,x,z,Math.hypot(width,depth)*.5+1.6)
    }
    for(const [x,z,angle] of survey.benches){
      const o={x,z,angle,court:true}
      if(survey===suburbs&&x===-8102.29&&z===619.72)o.greenSlats=true
      if(survey===eastCourt76&&x<-5400)o.blueSlats=true
      w.benches.push(o)
      w.layers.benches.insert(o,x,z)
      sites.benches.push(o)
    }
    // A black metal fence, with four gaps facing breaks between the parked cars.
    // Each bay is the standard 2.45 m climbable, destructible metal panel.
    if(survey===mirnyCourt){
      const [[x,z,angle]]=survey.surfaces,c=Math.cos(angle),s=Math.sin(angle)
      const panel=(u,d,yaw)=>{
        const item={x:x+c*u-s*d,z:z+s*u+c*d,angle:yaw,tall:true}
        rails.insert(item,item.x,item.z,item.x,item.z,1.3)
      }
      for(const k of [-1,1]){
        for(let i=0;i<8;i++)panel((i-4)*2.45,k*22.05,angle)
        for(let i=0;i<18;i++)if(i!==(k===1?10:7))
          panel(k*11.025,(i-8.5)*2.45,angle+Math.PI*.5)
      }
    }
    for(const [a,b,c,d] of survey.rails){
      const x=(a+c)*.5,z=(b+d)*.5
      const item={x,z,angle:Math.atan2(d-b,c-a),width:Math.hypot(c-a,d-b)}
      if(survey===westCourts61&&x>-3000)item.yellowCross=true
      if(survey===cherryYard64)item.timberEdge=true
      const isForestRail74=survey===forestCourt74||survey===suburbs&&x>=-8103.2&&x<=-8102.2&&z>=600&&z<612.3
      if(survey===remRails65||isForestRail74)item.pipeEdge=true
      if(survey===orayaCourt75||survey===stroiteleyCourt69||survey===vasilyevaCourt71||survey===proGarden72||survey===chavaynaCourt77)item.ironEdge=true
      rails.insert(item,a,b,c,d)
      sites.rails.push(item)
    }
    for(const [x,z,ang,width,depth,style] of survey.beds){
      const item={x,z,ang,width,depth,style,c:Math.cos(ang),s:Math.sin(ang)}
      if((survey===suburbs||survey===lesnayaCourt71)&&x<-8555&&x>-8561&&z>361&&z<398)item.lesnaya71=true
      if(survey===nolkaCourts75)item.kitchenGarden75=true
      const r=.5*Math.hypot(width,depth)
      planters.insert(item,x,z,x,z,r+.8)
      sites.beds.push(item)
    }
  }
}

export function flowerBed(w,x,z,r=0){
  return inside(w.layers?.planters,x,z,r)
}

export function playPad(w,x,z,r=0){
  return inside(w.layers?.playPads,x,z,r)
}

function inside(layer,x,z,r){
  const list=layer?.at(x,z)
  if(!list?.length)return null
  for(const p of list){
    const a=x-p.x,b=z-p.z
    if(Math.abs(a*p.c+b*p.s)<=p.width*.5+r&&Math.abs(b*p.c-a*p.s)<=p.depth*.5+r)return p
  }
  return null
}
