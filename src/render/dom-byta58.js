import {Wall} from './masonry.js'

export function blueShelter(g,x,z,within,detail){
  const f=g.world.sites.domByta58
  if(!f||Math.abs(x-f.x)>92||Math.abs(z-f.z)>92||!within(f.x,f.z))return
  const w=new Wall(g.use(detail?'details':'plain'),f.x,f.z,f.angle)
  const blue=0x304ea1,trim=0x294060,white=0xe6e5dc,grey=0x666d77
  w.box(white,1.861,1.208,0,3.142,2.416,1.608)
  w.box(trim,1.861,.208,0,3.17,.392,1.647)
  w.rect(grey,1.861,1.491,.818,2.707,1.389)
  w.rect(0x485059,1.861,1.491,.826,2.605,1.287)
  w.box(white,1.861,.846,.901,2.787,.084,.331)
  for(let i=0;i<2;i++){
    const u=-2.496+i*1.852
    w.box(0x83909c,u,1.367,-.804,1.82,1.879,.075)
    w.box(grey,u-.924,1.21,-.804,.091,2.42,.09)
  }
  for(const u of [-3.432,.291]){
    for(const d of [-.804,.804])w.box(trim,u,1.222,d,.097,2.444,.09)
    w.box(0x76848c,u,1.355,0,.053,1.856,1.532)
    w.box(grey,u,.399,0,.088,.106,1.569)
  }
  for(const y of [.404,1.116,2.316])w.box(trim,-1.56,y,-.806,3.732,.085,.118)
  for(const u of [-2.497,-.724])w.box(trim,u,.221,-.506,.121,.442,.409)
  for(const d of [-.658,-.492,-.326])w.box(0x886243,-1.58,.448,d,2.536,.075,.148)
  const span=3.636,pt=w.point.bind(w)
  w.box(blue,0,2.447,.071,7.272,.094,2.202)
  const n=detail?12:6
  function arch(j){
    const t=j*2/n-1
    return [2.854-.374*t*t,.071+t*1.101]
  }
  for(let j=0;j<n;j++){
    const [y0,d0]=arch(j),[y1,d1]=arch(j+1)
    w.batch.quad(blue,pt(-span,y1,d1),pt(span,y1,d1),pt(span,y0,d0),pt(-span,y0,d0))
    for(const k of [-1,1]){
      const u=span*k
      const end=[pt(u,2.441,d0),pt(u,y0,d0),pt(u,y1,d1),pt(u,2.441,d1)]
      w.batch.quad(blue,...(k===1?end:end.reverse()))
    }
  }
  if(!detail)return
  for(const d of [1.133,-.982])w.box(trim,0,2.439,d,7.275,.066,.094)
  for(const u of [.473,1.269,2.452,3.257])w.box(white,u,1.535,.859,.063,1.307,.073)
  w.box(white,1.862,1.853,.857,2.803,.082,.093)
  for(const u of [-2.526,-1.092])w.box(trim,u,1.387,-.76,.051,1.815,.053)
  w.box(white,-3.392,1.479,-.13,.061,.942,.598)
  for(let i=0;i<9;i++)w.box(i?grey:blue,-3.357,1.867-.091*i,-.13,.035,i?.023:.069,.547)
}
