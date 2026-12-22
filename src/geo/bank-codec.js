// The terrain cutters produce integer millimetres. Delta coding on each
// axis preserves seams between 512 m tiles and shortens the JS payload.
function transform(source,read){
  const ring=points=>{
    const last=[0,0]
    return points.map((value,i)=>{
      const axis=i&1
      if(read)return (last[axis]+=value)/1000
      const mm=Math.round(1000*value)
      if(mm/1000!==value)throw Error('Bank coordinates need millimetre precision')
      const d=mm-last[axis]
      last[axis]=mm
      return d
    })
  }
  const shape=a=>({...a,p:ring(a.p),holes:a.holes.map(ring)})
  const rows=table=>Object.fromEntries(Object.entries(table).map(([k,row])=>[k,row.map(shape)]))
  return {step:source.step,ground:rows(source.ground),trim:rows(source.trim)}
}
export const packBanks=source=>transform(source,false)
export const unpackBanks=source=>transform(source,true)
