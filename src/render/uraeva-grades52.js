import {bays} from './grade-bands52.js'

// The roof has vertices only at corners. Keep the eave one continuous
// span, but let the brickwork meet every sample in the plinth below.
export function boulevardWall(w,colour,L,base,h){
  if(L<=12)return w.rect(colour,L*.5,(base+h)*.5,0,L,h-base)
  const join=base+3.46,left=w.point(0,h),row=[]
  bays(L,(u,width)=>row.push(u-width*.5),5.2)
  // Pair the triangles above the join. Add the midpoint on both sides
  // of the join so terrain displacement cannot open a crack there.
  if(!(row.length%2))row.splice(1,0,L/(row.length*2))
  row.push(L)
  for(let i=0;i<row.length-1;i++)
    w.rect(colour,(row[i]+row[i+1])*.5,(join+base)*.5,0,row[i+1]-row[i],join-base)
  const top=row.map(u=>w.point(u,join))
  for(let i=0;i<top.length-2;i+=2)
    w.batch.quad(colour,left,top[i],top[i+1],top[i+2])
  w.batch.quad(colour,left,top.at(-2),top.at(-1),w.point(L,h))
}
