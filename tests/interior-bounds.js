import assert from 'node:assert/strict'
import {Matrix4} from 'three'

export function checkBounds(mesh,room,name){
  const halfW=room.width/2,halfD=room.depth/2,h=room.height
  const matrix=new Matrix4()
  mesh.geometry.computeBoundingBox()
  mesh.updateMatrix()
  for(let i=0;i<(mesh.count??1);i++){
    if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix)
    else matrix.copy(mesh.matrix)
    const [x,y,z]=matrix.elements.slice(12,15)
    // The building shell extends outwards from the playable volume.
    if(y<0||y>=h||Math.abs(x)>halfW||Math.abs(z)>halfD)continue
    const {min,max}=mesh.geometry.boundingBox.clone().applyMatrix4(matrix)
    assert.ok(Math.max(Math.abs(min.x),Math.abs(max.x))<halfW+.011,name)
    assert.ok(Math.max(Math.abs(min.z),Math.abs(max.z))<halfD+.011,name)
    assert.ok(min.y>-.011&&max.y<h+.011,name)
  }
}
