// One contiguous upload per attribute. A batch can miss several camera
// and shadow passes, so keep earlier edits until Three uploads the buffer
// and clears its ranges. The first buffer allocation always uploads all.
export function changedSlot(attribute,index){
  const width=attribute.itemSize,start=index*width
  const range=attribute.updateRanges[0]
  if(!range)attribute.addUpdateRange(start,width)
  else{
    const end=Math.max(start+width,range.start+range.count)
    range.start=Math.min(start,range.start)
    range.count=end-range.start
  }
  attribute.needsUpdate=true
}

// All live slots are rebuilt each frame. Slots beyond count can be
// ignored, including when a previously hidden batch becomes visible.
export function uploadActive(mesh){
  if(!mesh.count)return
  const matrix=mesh.instanceMatrix
  matrix.clearUpdateRanges()
  matrix.addUpdateRange(0,mesh.count*matrix.itemSize)
  matrix.needsUpdate=true
}
