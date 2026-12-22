// Configuration lives on the simulation side. All dimensions in metres,
// speeds in m/s. Only the six recognised identifiers cross a save boundary.
export const twoWheel={
  go:{kind:'scooter',name:'Яндекс Go',limit:32/3.6,power:3.35,brake:6.25,drag:1.17,turn:2.88,nose:.38},
  city:{kind:'bicycle',name:'Городской велосипед',limit:26/3.6,power:2.31,brake:5.38,drag:.49,turn:2.18,nose:.61},
  trail:{kind:'bicycle',name:'Горный велосипед',limit:30/3.6,power:2.58,brake:6.21,drag:.62,turn:2.33,nose:.61},
  classic:{kind:'motorcycle',name:'Классический мотоцикл',limit:96/3.6,power:4.34,brake:7,drag:1.29,turn:1.91,nose:.78},
  road:{kind:'motorcycle',name:'Дорожный мотоцикл',limit:128/3.6,power:6.42,brake:8.3,drag:1.44,turn:2.07,nose:.78},
  enduro:{kind:'motorcycle',name:'Эндуро',limit:109/3.6,power:5.37,brake:7.78,drag:1.65,turn:2.39,nose:.78},
}
export const isMotor=s=>s.kind==='motorcycle'

// When walking, hold the handlebars beside the hip. The longer reach
// of the mountain bike otherwise pulls the wrist off the grip downhill.
export const pushBack=s=>s.rider&&s.kind==='bicycle'?(1-s.mount)*(s.model==='trail'?.268:.115):0
