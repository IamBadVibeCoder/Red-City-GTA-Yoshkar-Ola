// The street lamps stand on the pavement, tucked behind the steel guard.
// Attach the span wires to the same objects the physics system can damage.
const catalogue=new WeakMap()
export function bridgePosts(world){
  const decks=world.sites?.roadBridges
  if(!decks)return []
  if(catalogue.has(decks))return catalogue.get(decks)
  const posts=[]
  for(const b of Object.values(decks)){
    const pairs=Math.max(2,Math.round(b.length/34))
    for(let i=0;i<pairs;i++){
      const t=b.length*(i+.5)/pairs
      for(const side of [-1,1]){
        const v=b.outer[side>0?1:0]+side*.324
        const base=b.at(t,v)
        posts.push({...base,angle:Math.atan2(b.s*side,b.c*side),street:true,
          bridgeLamp:b.id,crossWire:b.id===117?null:b.id+'_'+i,side})
      }
    }
  }
  catalogue.set(decks,posts)
  return posts
}
