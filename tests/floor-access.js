export function access(r,ground=0,start=r.start){
  const step=.29,cols=Math.floor(r.width/step),rows=Math.floor(r.depth/step)
  const center=cols>>1,near=rows>>1
  const toIndex=q=>Math.round(q.x/step)+center+(Math.round(q.z/step)+near)*cols
  const stack=[toIndex(start)]
  const open=new Int8Array(rows*cols)
  // The perimeter is blocked for the radius, so no successful neighbour
  // goes around from an extreme row or column to the opposite wall.
  const offsets=[-1,1,-cols,cols]
  while(stack.length){
    const i=stack.pop()
    if(i<0||i>=open.length||open[i])continue
    const x=(i%cols-center)*step,z=(Math.floor(i/cols)-near)*step
    if(r.blocked(x,z,.38,ground)){open[i]=-1;continue}
    open[i]=1
    for(const offset of offsets)if(!open[i+offset])stack.push(i+offset)
  }
  return target=>{
    const i=toIndex(target)
    return [0,...offsets].some(j=>open[i+j]===1)
  }
}
