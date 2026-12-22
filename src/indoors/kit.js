import {shade} from './light.js'
import {
  BoxGeometry, CylinderGeometry, LatheGeometry, Vector2, IcosahedronGeometry, InstancedMesh,
  MeshBasicMaterial, MeshLambertMaterial, Matrix4, Color, Object3D,
} from 'three'

// Full casing with a bead, open bore, rounded shoulders and four tread
// ribs. Rotate the axle with the corresponding instance, as for cylinders.
function casing(){
  const profile=[[.272,-.364],[.277,-.436],[.323,-.483],[.389,-.497],[.455,-.469],
    [.489,-.396],[.499,-.343],[.499,-.239],[.481,-.221],[.481,-.195],
    [.5,-.177],[.5,-.032],[.481,-.016]]
  const opposite=profile.slice().reverse().map(([r,y])=>[r,-y])
  return new LatheGeometry([...profile,...opposite,profile[0]].map(([r,y])=>new Vector2(r,y)),18)
}

// Static furniture and props share one draw per primitive and surface.
// Each room owns only its own GPU resources; the caller owns actors.
export class Kit {
  screens=[]
  #groups = new Map()
  #objects = []
  #transform = new Object3D()

  add(shape, color, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0, lit = true) {
    if(shape==='box'&&h>.34&&Math.max(w,d)>.176&&y+h*.5>.91&&y-h*.5<1.96&&Math.abs(rx)+Math.abs(rz)<.072){
      this.screens.push({x,z,top:y+h*.5,bottom:y-h*.5,w:w*.5,d:d*.5,c:Math.cos(ry),s:Math.sin(ry)})
    }
    const key = shape + (lit ? '' : '-light')
    if (!this.#groups.has(key)) this.#groups.set(key, { shape, lit, poses: [] })
    const t = this.#transform
    t.position.set(x,y,z)
    t.rotation.set(rx,ry,rz,'YXZ')
    t.scale.set(w,h,d)
    t.updateMatrix()
    this.#groups.get(key).poses.push([new Matrix4().copy(t.matrix), color])
  }

  box(...args) { this.add('box', ...args) }
  rod(...args) { this.add('rod', ...args) }
  ball(...args) { this.add('ball', ...args) }
  flare(...args) { this.add('flare', ...args) }
  lamp(color,x,y,z,w,h,d,ry=0) { this.box(color,x,y,z,w,h,d,ry,0,0,false) }

  finish(parent) {
    const paint = new Color()
    for (const {shape,lit,poses} of this.#groups.values()) {
      const geometry = shape === 'casing' ? casing() : shape === 'ball' ? new IcosahedronGeometry(.5,0) :
        shape === 'rod' ? new CylinderGeometry(.5,.5,1,10) :
        shape === 'flare' ? new CylinderGeometry(.24,.5,1,12) : new BoxGeometry()
      const batch = new InstancedMesh(geometry, lit ? shade(new MeshLambertMaterial(),this.lighting) : new MeshBasicMaterial(), poses.length)
      for (let i=0; i<poses.length; i++) {
        batch.setMatrixAt(i, poses[i][0])
        batch.setColorAt(i, paint.set(poses[i][1]))
      }
      parent.add(batch)
      this.#objects.push(batch)
    }
    this.#groups.clear()
  }

  dispose() {
    for (const batch of this.#objects) {
      batch.removeFromParent()
      batch.geometry.dispose()
      batch.material.dispose()
      batch.dispose()
    }
    this.#objects = []
  }
}
