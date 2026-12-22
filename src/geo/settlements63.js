import contours from './settlements63.json' with {type:'json'}

// The city's municipal district includes separate villages. Within a settlement
// use its own border, even when the centre of a neighbouring town is closer.
// Index edge crossings by 100 m strips so a map query checks only nearby edges.
const strips=new Map()
for(const [name,,rings] of contours){
  const spans=new Map()
  for(const ring of rings){
    let a=ring.at(-2),b=ring.at(-1)
    for(let i=0;i<ring.length;i+=2){
      const x=ring[i],z=ring[i+1]
      if(z!==b){
        for(let j=Math.floor(Math.min(z,b)/100);j<=Math.floor(Math.max(z,b)/100);j++){
          let span=spans.get(j)
          if(!span){
            span={name,min:Infinity,max:-Infinity,edges:[]}
            spans.set(j,span)
            if(!strips.has(j))strips.set(j,[])
            strips.get(j).push(span)
          }
          span.min=Math.min(span.min,x,a)
          span.max=Math.max(span.max,x,a)
          span.edges.push(a,b,x,z)
        }
      }
      a=x
      b=z
    }
  }
}

export function settlement(x,z){
  const strip=strips.get(Math.floor(z/100))
  if(!strip)return
  for(const {name,min,max,edges} of strip){
    if(x<min||x>max)continue
    let hit=false
    for(let i=0;i<edges.length;i+=4){
      const b=edges[i+1],d=edges[i+3]
      if((b>z)===(d>z))continue
      const a=edges[i]
      if(a+(z-b)/(d-b)*(edges[i+2]-a)>x)hit=!hit
    }
    if(hit)return name
  }
}
