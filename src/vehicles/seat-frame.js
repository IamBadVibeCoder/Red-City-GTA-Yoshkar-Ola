// Body-local coordinates in metres, shared by the exterior, the open
// doors, the first-person view and the skeleton of a seated actor.
const eyes=[
  [-.373,1.177,-.098],[-.373,1.215,-.089],[-.42,1.648,-1.238],[-.373,1.222,-.084],
  [.167,1.881,-2.712],[-.373,1.382,-.084],
]
export const domesticEye=(variant,style)=>eyes[style==='touring'||style==='cross'?5:variant||0]||eyes[0]

export function seatFrame(mount,rear,side,model,large=false,heavy=false,imported=false){
  const [pilot,h,d]=mount
  const y=h-(large?.781:rear?.725:.713)
  const back=large?(model==='pickup'?.4:.45):imported?d+(model==='importLux'?1.169:1.027):.831
  const z=rear?back-.19:heavy?d-.042:large?-1.305:imported?d-.013:-.142
  return {x:side*(large||imported?-pilot:.367),y,z}
}

// The imported shells retain their own steel floor in every camera mode.
// Carpet and the shoe targets must both clear the top face, measured in the
// unpitched body frame. Procedural cars use the clearance below the eye.
const pan={bread:.656,lorry:.74,city:.239,wagon:.251,liftback:.238,executive:.233,touring:.309,
  importSedan:.254,importExtra:.264,importSuv:.321,importLux:.249}
export function footLevel(eye,model,large){
  return Math.max(.226,eye[1]-(large?1.204:1.074),(pan[model]||0)+.005)
}
