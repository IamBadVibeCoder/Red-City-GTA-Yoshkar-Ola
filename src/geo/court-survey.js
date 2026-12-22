import {edge} from './blocks.js'
import {random} from '../render/mesh.js'
import housing from './housing-records.json' with {type:'json'}

// See docs/city41-courts.md. Placement is reconstructed on the game's own
// footprint. The slots keep published IDs on their nearest stairwell.
// A null slot is an additional door, appended after all v40 addresses.
export const panels=[
  // building, street number, courtyard wall, IDs in numbered order,
  // visible surface, balcony apron, plinth, tread count
  [448,5,2,[3564,null,3565,null,3566],0xd0c3ac,0xe5e2d7,0x897d6d,2],
  [463,7,2,[3605,null,3606,null,3607],0xb8a993,0xb7766e,0x75675e,1],
  [466,9,1,[3616,null,3617,3618,null,3619],0xc6ac8b,0x9d8c76,0x918576,5],
  [465,11,1,[3612,null,3613,3614,null,3615],0xc9ae92,0xb3a38c,0x9a8b7b,4]
]

function locate(w,b,i,u,number,old,depth=.956){
  const wall=edge(b.p,i),{nx,nz}=wall
  const p={...wall.point(u),i,u,nx,nz,estimated:true,stairNo:number}
  const point=wall.point(u,depth)
  const d=old==null?{id:w.doors.length,b,extra:true,tenants:[],theme:'residential',porch:{}}:w.doors[old]
  if(old==null){
    w.doors.push(d)
    b.doors.push(d)
    if(!b.boulevard)b.porches.push(d.porch)
  }else{
    // An entrance sometimes crosses the boundary of a 128 m cell.
    const bin=w.layers.doors.at(d.x,d.z),j=bin.indexOf(d)
    if(j>=0)bin.splice(j,1)
    d.previousPorch={x:d.x,z:d.z}
  }
  Object.assign(d.porch,p)
  Object.assign(d,point,{nx,nz,label:'Подъезд № '+number})
  w.layers.doors.insert(d,d.x,d.z)
  return d.porch
}

export function surveyCourts(w){
  if(w.sourceSha256!==housing.source)return
  w.sites.panelEntries=[]
  for(const [id,no,i,ids,tint,balcony,stone,count] of panels){
    const b=w.buildings[id]
    if(b?.addr!=='улица Павленко, '+no||b.p.length!==8||b.levels!==5||
      ids.some(key=>key!=null&&(w.doors[key]?.b!==b||!w.doors[key].porch?.estimated)))continue
    const e=edge(b.p,i),bay=e.length/ids.length
    if(bay<14||bay>17)continue
    b.panelCourt={i,tint,balcony,stone,count,sections:ids.length}
    b.structure='panel'
    b.roofShape='flat'
    for(const [j,key] of ids.entries()){
      const p=locate(w,b,i,(j+.5)*bay,j+1,key)
      p.panelCourt=b.panelCourt
      w.sites.panelEntries.push(p)
    }
    planting(w,b,e,bay,no)
  }
  mirnyCourts(w)
}

// Gaps in the planted strips follow the actual paths to the doors.
// The taller birches stand across the drive, leaving its full width.
function planting(w,b,e,bay,no){
  const rng=random(b.id*2171),first=no===5
  const seeds=w.sites.pavlenkoPlants??=[]
  const add=(u,d,h,kind,tree=false)=>seeds.push({...e.point(u,d),h,kind,angle:rng()*Math.PI,tree})
  for(let i=0;i<b.panelCourt.sections;i++){
    const u=i*bay
    for(let j=0;j<10;j++){
      const a=u+(j<5?0:bay)+.36+(j%5)*1.023*(j<5?1:-1)
      add(a,1.29+rng()*(first?3.7:1.4),.519+1.052*rng(),j%4)
    }
    if(first)add(u+2.55,4.157,7.88+rng()*2.884,i%3,true)
    add(u+3.1+rng()*3.5,(first?16.8:10.9)+rng()*2.77,8.658+rng()*4,i%3,true)
    if(i%2)add(u+bay-3.612,(first?17.9:14.5)+rng()*2.684,7.133+rng()*3.3,1,true)
  }
}

// Seven construction phases, clockwise distances measured along game
// walls. The corner lobbies are recessed in reality. Their steps are
// offset from the re-entrant corners to keep both flights clear.
// [wing, edge, run along edge, published door if one existed]
const mirny=[
  [0,2,27.5,2868],[0,2,47.5],[0,2,67],[0,2,87],[0,2,107,2869],[0,2,126.5],
  [0,2,143.5],[0,3,17.5],
  [0,1,16],[0,2,9],
  [1,2,4.5],[1,2,23.5],[1,2,42,2870],[1,2,61],
  [1,3,3.8],[1,3,16],[1,3,33,2871],[1,3,53.5],
  [1,3,73],[1,3,92,2872],[1,3,112],[2,3,3.5],[2,3,13.3],
  [2,4,11],[2,4,29.5,2873],[2,4,47.5],[2,4,64]
]

function mirnyCourts(w){
  const blocks=w.buildings.slice(29756,29759)
  if(blocks.length!==3||!blocks[0].mirny||blocks.some(b=>b.boulevard!==4||b.addr!=='бульвар Ураева, 4'))return
  for(const [k,i,u,id] of mirny){
    if(id!=null&&(w.doors[id]?.b!==blocks[k]||!w.doors[id].porch?.estimated))return
    if(!(edge(blocks[k].p,i).length>=u+2))return
  }
  for(const [j,[k,i,u,id]] of mirny.entries()){
    const p=locate(w,blocks[k],i,u,j+1,id,1.55)
    p.mirny=true
  }
}

// Inner rows on the hill above Lebedeva. Coordinates are distances
// along the building edge. Entrance spacing is not uniform, particularly
// on 49A and 55Б. Preserve each pre-existing doorway and append the gaps.
const hillside=[
  [458,'57А',2,5,[12.9,28.3,45.1,58.2,72.5],[3590,null,3591,null,3592],0xcfcbbd,0xcac1ab,0x864532,2],
  [459,'55А',2,5,[11.1,28.4,43.9,58.8,71.9],[3593,null,3594,null,3595],0xe8e5d7,0xddd2bb,0x944831,2],
  [460,'53А',2,5,[11.6,27.6,42.7,59.3,71.9],[3596,null,3597,null,3598],0xdedbc8,0xb09273,0x9d4736,2],
  [461,'53Б',1,5,[9.1,25.7,42.5,57.4,74.1],[3599,null,3600,null,3601],0xc9cebd,0xbfb8a4,0x80847e,2],
  [518,'49А',0,5,[4.7,21.9,36.3,49.1],[3702,null,3703,3704],0xe0ded3,0xb87556,0xaa5945,2],
  [674,'47А',1,5,[11.1,23.9,40.1,53.5],[3943,3944,null,3945],0xdeddda,0xcc9468,0x935243,3],
  [462,'55Б',3,7,[3.83,28.24,54.91],[3602,3603,3604],0xc5c7bd,0xd4c9ac,0x77786c,5],
  [13138,'57',0,9,[13.1,37.1,59.8],[6137,6138,6139],0xc6cab9,0xc28b73,0x838579,3]
]

export function surveyNagorny(w){
  if(w.sourceSha256!==housing.source||!w.sites.panelEntries)return
  for(const [id,no,i,floors,offsets,keys,tint,balcony,stone,count] of hillside){
    const b=w.buildings[id]
    if(b?.addr!=='улица Лебедева, '+no||b.p.length!==8||b.levels!==floors||
       keys.some(k=>k!=null&&(w.doors[k]?.b!==b||!w.doors[k].porch?.estimated)))continue
    b.structure='panel'
    b.roofShape='flat'
    const panel=b.panelCourt={nagorny:true,i,tint,balcony,stone,count,sections:offsets.length,offsets}
    if(id===674)w.sites.hillBank=edge(b.p,i)
    plantedStrip(w,b,i,offsets)
    for(const [j,key] of keys.entries()){
      const p=locate(w,b,i,offsets[j],j+1,key)
      p.panelCourt=panel
      w.sites.panelEntries.push(p)
    }
  }
}

// Keep the hedge discontinuous where the approach paths meet the drive.
// The terrain tile discards any seeds on lanes, steps, parking and paths.
function plantedStrip(w,b,i,offsets){
  const seeds=w.sites.lebedevaPlants??=[]
  const rng=random(b.id*2841)
  if(b.id===674){
    const e=w.sites.hillBank
    for(let k=0;k<26;k++){
      const point=e.point(58.6+rng()*7.14,-1.23-rng()*17.3)
      seeds.push({...point,h:.485+rng()*.647,kind:k%4,angle:rng()*Math.PI})
    }
    for(const [u,d,h] of [[48,11.9,11.7],[29.5,12.7,9.3],[57,17.42,12.4],[60.12,-17.9,9.3]]){
      seeds.push({...e.point(u,d),h,kind:0,angle:rng()*Math.PI,tree:true})
    }
  }
  for(const court of [true,false]){
    const e=edge(b.p,court?i:(i+2)%4)
    function add(u,d,h,tree=false){
      const p=e.point(u,d)
      seeds.push({...p,h,kind:Math.floor(rng()*3),angle:rng()*Math.PI,tree})
    }
    const avoid=u=>court&&offsets.some(v=>Math.abs(u-v)<3.15)
    for(let u=1.5;u<e.length-1.5;u+=1.38){
      if(avoid(u)||rng()>.72)continue
      add(u,1.291+rng()*1.126,.71+rng()*.831)
    }
    for(let u=3.33;u<e.length-2.52;u+=6.89+3.1*rng()){
      if(avoid(u))continue
      add(u,3.126+rng()*1.61,6.51+rng()*3.43,true)
      if(!court||b.id===461)add(u+2.18,13.3+6.05*rng(),8.7+rng()*4.6,true)
    }
  }
}
