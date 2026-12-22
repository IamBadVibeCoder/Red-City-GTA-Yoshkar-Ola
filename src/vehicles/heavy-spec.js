// Dimensions in metres, axle centres relative to the body centre, -Z forward.
// For the tandem axle the handling model pivots about the middle of the bogie.
// torque and lock are the handling model's acceleration and steering limits.
export const heavySpecs = {
  bread: {
    model: 'bread', title: 'Хлеб', length: 5.86, width: 2.09, height: 2.77,
    wheel: .346, axles: [-1.916, 1.634], span: 3.55, eye: [-.445, 1.704, -1.542],
    mass: 2960, torque: 4.12, top: 33.6, lock: .65, grip: .916, color: 0xf1dfbc,
  },
  lorry: {
    model: 'lorry', title: 'Лес', length: 6.54, width: 2.32, height: 2.55,
    wheel: .453, axles: [-2.034, 1.826], span: 3.86, eye: [-.48, 1.943, -1.428],
    mass: 5180, torque: 3.39, top: 29.8, lock: .612, grip: .897, color: 0x517e88,
  },
  tipper: {
    model: 'tipper', title: 'Самосвал', length: 7.56, width: 2.51, height: 3.145,
    wheel: .525, axles: [-2.45, .996, 2.336], span: 4.116, eye: [-.586, 2.421, -2.482],
    mass: 11680, torque: 2.75, top: 26.4, lock: .592, grip: .858, color: 0xd35f26, allTerrain: true,
  },
}
export function heavyFor(car) {
  if (car.variant !== 2 || car.police || car.cab) return null
  switch (car.model) {
    case 'bread': return heavySpecs.bread
    case 'lorry': return heavySpecs.lorry
    case 'tipper': return heavySpecs.tipper
    default: return null
  }
}
export function heavyEye(car, out) {
  const [side,y,z] = heavyFor(car).eye
  const a=car.yaw||0,c=Math.cos(a),s=Math.sin(a)
  return out.set(car.x+side*c-z*s,y+.015,car.z+z*c+side*s)
}
