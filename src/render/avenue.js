import scene from './uraeva.json' with {type:'json'}
const tints={grass:0xb3ba8e,walk:0xcec4b8,path:0xd9c4aa,parking:0xe9e5e0,kerb:0x9a928c,paint:0xe6e1d6}
const surfaces={grass:'lawn',walk:'tar',path:'paving',parking:'tar',kerb:'plain',paint:'stripes'}
export function boulevard(group,tree){
  for(const [type,x,y,z,w,h,d,yaw] of scene.set){
    if(type==='birch'){tree(group,x,z,h,0,x*.18);continue}
    const id=surfaces[type]
    if(!id)continue
    const g=group.use(id)
    if(type==='kerb'){g.box(tints[type],x,y,z,w,h,d,yaw);continue}
    const dx=Math.cos(yaw)*w*.5,dz=Math.sin(yaw)*w*.5
    g.strip(tints[type],x-dx,z-dz,x+dx,z+dz,d,y+h*.5,4.6)
  }
}
export function parking(){
  const shades=[0x30414d,0xc0c0b9,0x354637,0xe5ded7]
  return scene.set.filter(o=>o[0]==='vehicle').map(([,x,,z,,,,yaw],i)=>({
    x,z,yaw,parked:true,uncrewed:true,speed:0,hp:100,variant:i%2,color:shades[i],bay:i
  }))
}
