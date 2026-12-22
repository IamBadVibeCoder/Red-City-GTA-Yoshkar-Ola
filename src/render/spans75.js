import links from './spans75.json' with {type:'json'}
import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'

// Only the legacy built-up spans matched by their footprint in the
// survey. A block can have several independent openings. A list of
// covered edges prevents windows facing the solid adjoining section.
// [building, span, first X, first Z, coordinate count, base, top, covered edges]
const byHost=new Map()
for(const [id,index,...shape]of links){
  if(!byHost.has(id))byHost.set(id,[])
  byHost.get(id)[index]=shape
}

function face(w,tile,tint,u,y,d,width,height,seed=0,light=.958){
  const l=u-width*.5,r=u+width*.5,b=y-height*.5,t=y+height*.5
  w.batch.quad(tint,w.point(l,b,d),w.point(r,b,d),w.point(r,t,d),w.point(l,t,d),tileUV(tile,seed),light)
}

function openings(w,trim,b,i,j,k,u,width,y,pitch,detail,home){
  const seed=residenceSeed(b.id,i+70,j,k)
  const glass=Math.min(home?1.688:2.249,width*.758)
  const height=Math.min(home?1.518:1.67,pitch*.583)
  face(w,20+seed%10,0xeee9e1,u,y,.051,glass,height,home?seed:0)
  if(detail){
    trim.rect(0x706d68,u,y,.022,glass+.209,height+.19)
    trim.rect(0xe4e1d9,u,y,.04,glass+.119,height+.121)
    trim.rect(0xe4e1d9,u+glass*.076,y,.063,.049,height)
    trim.box(0xc8c3ba,u,y-height*.5-.062,.061,glass+.214,.042,.174)
  }
}

export function atlasSpan75(g,b,span,detail,styleFor){
  const hosts=byHost.get(b.id)
  if(!hosts)return false
  const index=b.spans.indexOf(span),item=hosts[index]
  const {p,base,h}=span
  if(!item||p[0]!==item[0]||p[1]!==item[1]||p.length!==item[2]||base!==item[3]||h!==item[4])return false
  const covered=item[5],profile=styleFor(b)
  const solid=g.use('plain'),district=g.use('district')
  const n=Math.max(1,Math.round((h-base)*b.levels/b.h)),pitch=(h-base)/n
  solid.horizontal(profile.cap,span,h+.006)
  solid.horizontal(0xbdb6aa,span,base)
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i),length=e.length
    if(length<.002)continue
    const party=covered.includes(i)
    const w=new Wall(district,e.x,e.z,e.angle),trim=new Wall(solid,e.x,e.z,e.angle)
    if(party){
      // A closed backing remains visible when an adjacent tile unloads.
      face(w,profile.tile,profile.tint,length*.5,(base+h)*.5,0,length,h-base)
      continue
    }
    if(b.id===23581&&b.eshkinina75&&i===1&&detail){
      for(let j=0;j<12;j++)trim.rect(0xb3ada2,length*.5,h-.157-j*.135,.031,length,.046)
    }
    const bays=Math.max(1,Math.round(length/2.95)),width=length/bays
    const windows=width>=2.16&&pitch>2.42
    for(let k=0;k<n;k++){
      const y=base+(k+.5)*pitch
      for(let j=0;j<bays;j++){
        const u=(j+.5)*width
        face(w,profile.tile,profile.tint,u,y,0,width,pitch)
        if(windows)openings(w,trim,b,i,j,k,u,width,y,pitch,detail,profile.housing)
      }
      if(detail&&k&&profile.panel)trim.rect(0x8e8984,length*.5,y-pitch*.5,.014,length,.046)
    }
    if(!detail||length<.281)continue
    trim.rect(0x908b83,length*.5,h-.092,.018,length,.184)
    trim.rect(0xb2ada6,length*.5,base+.099,.021,length,.198)
    trim.box(0x95928d,length*.5,base+.069,.063,length+.018,.136,.154)
  }
  return true
}
