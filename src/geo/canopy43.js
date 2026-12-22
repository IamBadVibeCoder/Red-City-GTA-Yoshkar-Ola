import chavaynaGarden77 from './chavayna-gardens77.json' with {type:'json'}
import eshkininaGarden77 from './eshkinina-gardens77.json' with {type:'json'}
import nolkaNorthGarden77 from './nolka-north-gardens77.json' with {type:'json'}
import eastGreen76 from './east-green76.json' with {type:'json'}
import chavaynaGarden76 from './chavayna-gardens76.json' with {type:'json'}
import nolkaWestGarden76 from './nolka-west-gardens76.json' with {type:'json'}
import orayaGarden75 from './oraya-gardens75.json' with {type:'json'}
import sovietGarden75 from './soviet-garden75.json' with {type:'json'}
import nolkaGarden75 from './nolka-gardens75.json' with {type:'json'}
import prokhorovaGarden74 from './prokhorova-gardens74.json' with {type:'json'}
import forestGarden74 from './forest-tale-gardens74.json' with {type:'json'}
import shumelyovaGarden73 from './shumelyova-gardens73.json' with {type:'json'}
import proGarden72 from './proletarskaya-gardens72.json' with {type:'json'}
import prokhorovaGarden72 from './prokhorova-gardens72.json' with {type:'json'}
import sosnyGarden72 from './sosny-gardens72.json' with {type:'json'}
import arcadeGarden71 from './arcade-gardens71.json' with {type:'json'}
import lesnayaGarden71 from './lesnaya-gardens71.json' with {type:'json'}
import vasilyevaGarden71 from './vasilyeva-gardens71.json' with {type:'json'}
import medTenGarden70 from './medten-gardens70.json' with {type:'json'}
import lesnayaGarden70 from './lesnaya-gardens70.json' with {type:'json'}
import stroiteleyGarden69 from './stroiteley-gardens69.json' with {type:'json'}
import stroiteleyGarden68 from './stroiteley-gardens68.json' with {type:'json'}
import village68 from './molodyozhnaya-gardens68.json' with {type:'json'}
import pobedyGarden67 from './pobedy-gardens67.json' with {type:'json'}
import nagorny67 from './nagorny-gardens67.json' with {type:'json'}
import medYard67 from './medical-yard67.json' with {type:'json'}
import pavlenko66 from './pavlenko-gardens66.json' with {type:'json'}
import ruemGarden66 from './ruem-gardens66.json' with {type:'json'}
import remGarden65 from './remzavod-gardens65.json' with {type:'json'}
import shawarmaGarden65 from './shawarma-gardens65.json' with {type:'json'}
import cherryGarden64 from './cherry-garden64.json' with {type:'json'}
import libYard63 from './libknekhta-yard63.json' with {type:'json'}
import druzhbyGardens62 from './druzhby-gardens62.json' with {type:'json'}
import pressGardens62 from './press-gardens62.json' with {type:'json'}
import westCanopy61 from './west-canopy61.json' with {type:'json'}
import eshpayagardens61 from './eshpaya-gardens61.json' with {type:'json'}
import leninGarden60 from './lenin-garden60.json' with {type:'json'}
import chavaynaGardens61 from './chavayna-gardens61.json' with {type:'json'}
import volkovaGardens60 from './volkova-gardens60.json' with {type:'json'}
import chekhovagardens60 from './chekhova-gardens60.json' with {type:'json'}
import academyGardens59 from './academy-gardens59.json' with {type:'json'}
import parkGardens59 from './park-gardens59.json' with {type:'json'}
import gardens59 from './komsomol-gardens59.json' with {type:'json'}
import redArmyYards58 from './red-army-gardens58.json' with {type:'json'}
import oraya58 from './oraya-gardens58.json' with {type:'json'}
import housePlanting56 from './house-planting56.json' with {type:'json'}
import konakovaYards56 from './konakova-gardens56.json' with {type:'json'}
import voskresenskyPlants56 from './voskresensky-plants56.json' with {type:'json'}
import boulevard55 from './sport-plants55.json' with {type:'json'}
import eastYards55 from './east-gardens55.json' with {type:'json'}
import sportYards from './sport-gardens54.json' with {type:'json'}
import telmanaYards from './telmana-gardens54.json' with {type:'json'}
import zoyaYards from './zoya-gardens54.json' with {type:'json'}
import uraevaYards from './uraeva-gardens53.json' with {type:'json'}
import foldYards from './fold-gardens53.json' with {type:'json'}
import nagornyGardens from './nagorny-gardens52.json' with {type:'json'}
import lebedevaYards from './lebedeva-gardens52.json' with {type:'json'}
import mira from './mira-gardens51.json' with {type:'json'}
import bitvyYards from './bitvy-gardens51.json' with {type:'json'}
import kirova from './kirova-gardens50.json' with {type:'json'}
import bitvyCourts from './bitvy-gardens50.json' with {type:'json'}
import shiryaykovo from './shiryaykovo-gardens49.json' with {type:'json'}
import hillside from './hillside-gardens49.json' with {type:'json'}
import mirnyGardens from './mirny-gardens48.json' with {type:'json'}
import municipalGardens from './municipal-gardens48.json' with {type:'json'}
import entrance47 from './entrance-gardens47.json' with {type:'json'}
import baumana from './baumana-gardens47.json' with {type:'json'}
import oldYards from './old-gardens46.json' with {type:'json'}
import extra from './extra-gardens45.json' with {type:'json'}
import kursantov from './kursantov-gardens45.json' with {type:'json'}
import lib from './liebknecht-gardens44.json' with {type:'json'}
import east from './nursery-east-gardens44.json' with {type:'json'}
import nursery from './nursery-gardens44.json' with {type:'json'}
import measured from './canopy43.json' with {type:'json'}
import sem from './sem-gardens43.json' with {type:'json'}
import medvedevo from './medvedevo-gardens43.json' with {type:'json'}
import petrova from './petrova-gardens44.json' with {type:'json'}

// Placement is addressed by a 128 m tile. The same small record feeds the
// foliage renderer, shadows, vegetation under the tree and trunk collisions.
// No satellite image is needed at runtime.
export const localCell=(x,z)=>(Math.floor(x*2)&255)|((Math.floor(z*2)&255)<<8)
export const replaceable=p=>!p.avenue&&(p.site==='yard'||p.site==='grass'||p.site==='verge')
export const plantingSurveys=[eshkininaGarden77,proGarden72,arcadeGarden71,medTenGarden70,westCanopy61,leninGarden60,telmanaYards,medvedevo,sem,petrova,nursery,lib,east,kursantov,extra,oldYards,baumana,entrance47,municipalGardens,mirnyGardens,hillside,shiryaykovo,bitvyCourts,kirova,bitvyYards,mira,lebedevaYards,nagornyGardens,foldYards,uraevaYards,zoyaYards,sportYards,eastYards55,boulevard55,voskresenskyPlants56,konakovaYards56,housePlanting56,oraya58,redArmyYards58,gardens59,parkGardens59,academyGardens59,chekhovagardens60,volkovaGardens60,eshpayagardens61,chavaynaGardens61,pressGardens62,druzhbyGardens62,libYard63,cherryGarden64,shawarmaGarden65,remGarden65,ruemGarden66,pavlenko66,nagorny67,medYard67,pobedyGarden67,village68,stroiteleyGarden68,stroiteleyGarden69,lesnayaGarden70,vasilyevaGarden71,lesnayaGarden71,sosnyGarden72,prokhorovaGarden72,shumelyovaGarden73,forestGarden74,prokhorovaGarden74,orayaGarden75,nolkaGarden75,sovietGarden75,nolkaWestGarden76,chavaynaGarden76,eastGreen76,nolkaNorthGarden77,chavaynaGarden77]
// Only verified trees in narrow strips between two paved paths or
// between a path and the kerb use this clearance. The physical trunk
// and vehicles retain their ordinary collision dimensions.
export const stripClearance=1.086
// The two paved edges at Eshpaya leave only 1.98 m of green strip.
export const thinStripClearance=.9
const byTile=new Map()
for(const source of plantingSurveys)for(const [id,x,z,h,kind,avenue,site] of source.tall){
  const key=Math.floor(x/128)*10000+Math.floor(z/128)
  const rows=byTile.get(key)??[]
  rows.push({id,x,z,avenue,strip:site==='strip',thinStrip:site==='thinStrip',h:Math.abs(h),kind,tree:h>0,site:'planted',angle:((x*3+z*2)%6.28+6.28)%6.28})
  byTile.set(key,rows)
}

export function plantedCourts(w,id,i,j,plants,gardens,areas,allowed){
  if(w.sourceSha256!==measured.source||w.skipSurveyedCanopy)return
  const pack=measured.tiles[id],local=byTile.get(id)
  if(!pack&&!local)return
  if(pack?.[0]){
    const cut=atob(pack[0]),discard=new Set()
    for(let n=0;n<cut.length;n+=2)discard.add(cut.charCodeAt(n)+256*cut.charCodeAt(n+1))
    for(let k=plants.length-1;k>=0;k--){
      const p=plants[k]
      if(replaceable(p)&&discard.has(localCell(p.x,p.z)))plants.splice(k,1)
    }
  }
  if(local)for(const p of local){
    if(!w.buildings[p.id]||!allowed(w,areas,p.x,p.z,p.tree?(p.strip?stripClearance:p.thinStrip?thinStripClearance:1.64):.825))continue
    if(p.tree&&plants.some(t=>(t.x-p.x)**2+(t.z-p.z)**2<1.6**2))continue
    ;(p.tree?plants:gardens).push(p)
  }
  if(!pack?.[1])return
  const block=atob(pack[1])
  for(let n=0;n<block.length;n+=3){
    const x=i*128+.5+block.charCodeAt(n),z=j*128+.5+block.charCodeAt(n+1)
    const byte=block.charCodeAt(n+2),kind=byte&3,h=(byte>>2)*.5
    if(!allowed(w,areas,x,z,1.52)||w.riverBank?.(x,z))continue
    plants.push({x,z,h,kind,site:'canopy',tree:true,angle:((x*.317+z*.271)%6.28+6.28)%6.28})
  }
}
