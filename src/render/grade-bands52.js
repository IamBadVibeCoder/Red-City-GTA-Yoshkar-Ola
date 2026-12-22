// Vertex elevation is sampled individually. Long plinths otherwise join
// the two end heights by a single chord across the brow of a hill.
export function bays(length,draw,step=3){
  const count=Math.ceil(length/step),width=length/count
  for(let i=0;i<count;i++)draw((i+.5)*width,width)
}

export function course(face,w,tile,color,L,y,d,h){
  bays(L,(u,width)=>face(w,tile,color,u,y,d,width,h))
}
