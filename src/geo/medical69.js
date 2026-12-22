import {edge} from './blocks.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {retirePorch} from './retire-porch69.js'
import {courtApron} from './court-aprons.js'

export function medical69(w){
  const b=w.buildings[2203],d=w.doors[5082],alias=w.doors[5083]
  if(!w.sites.friends68||w.sites.medical69||b?.addr!=='Медицинская улица, 8'||
    b.levels!==5||d?.b!==b||alias?.b!==b||!d.porch?.estimated||!alias.porch?.estimated)return
  const site=w.sites.medical69={entry:d,alias}
  Object.assign(b,{structure:'brick',roofShape:'flat',suburbHome:'medical69',year:1982})
  placeNumberedPorch(w,b,0,7.47,1,d.id,5,'medical69')
  retirePorch(w,alias,d)
  const gable=edge(b.p,0),wall=edge(b.p,1)
  const apron=(e,l,r,depth)=>courtApron(w,{
    p:[[l,.012],[r,.012],[r,depth],[l,depth]].flatMap(([u,d])=>{
      const p=e.point(u,d);return [p.x,p.z]
    }),material:'stone',access:true
  })
  site.pads=[apron(gable,.01,14.794,.716),apron(wall,.031,39.03,.644),apron(gable,5.847,9.151,4.291)]
}
