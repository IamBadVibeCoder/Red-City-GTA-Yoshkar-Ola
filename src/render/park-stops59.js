import {Wall} from './masonry.js'

export function parkShelters59(g,x,z,within,detail){
  for(const f of g.world.sites.parkStops59||[]){
    const {h,a,depth:d}=f
    if(!h||Math.abs(x-f.x)>92||Math.abs(z-f.z)>92||!within(f.x,f.z))continue
    const flower=f.id===30,w=new Wall(g.use(detail?'details':'plain'),f.x,f.z,f.angle)
    const paint=flower?0x315853:0x225b98,white=0xe3e1d8
    for(const u of [-h,a]){
      for(const v of [-d,d])w.box(paint,u,1.224,v,.1,2.448,.1)
      if(!flower||u<0)w.box(paint,u,1.23,0,.08,1.902,2*d-.073)
    }
    const width=h+a,c=(a-h)/2
    for(let i=0;i<3;i++){
      const u=c+width*(i-1)/3
      w.box(i===1?0x7e8890:paint,u,1.552,-d,width/3-.016,1.686,.08)
      if(i)w.box(paint,u-width/6,1.224,-d,.097,2.448,.106)
    }
    for(const u of [-h+.619,a-.619])w.box(0x525451,u,.216,.337-d,.122,.433,.36)
    for(const v of [.18,.33,.48])w.box(0x8c563a,c,.427,v-d,width-1.04,.082,.134)
    w.box(white,0,2.509,.031,2*h+.32,.122,2*d+.358)
    w.box(paint,0,2.6,.031,2*h+.352,.075,2*d+.374)
    for(const v of [-1,1])w.box(white,0,2.572,.03+v*(d+.171),2*h+.38,.324,.066)
    w.box(paint,0,2.736,.031,2*h+.38,.036,2*d+.437)
    if(detail){
      w.box(white,-h+.483,1.678,.073-d,.643,.866,.043)
      for(let j=0;j<9;j++)w.rect(j?paint:0xa74230,-h+.482,2.013-.083*j,.097-d,.545,j?.021:.058)
    }
    if(!flower)continue
    const m=(h+a)/2,L=h-a
    w.box(paint,m,1.224,0,L,2.448,2*d)
    w.rect(0x7f9c9b,m,1.421,d+.019,L-.261,1.669)
    for(let j=0;j<4;j++)w.box(white,m+L*(j-1.5)/4,1.428,d+.033,.053,1.684,.069)
    w.box(white,m,.626,d+.088,L-.073,.112,.197)
    w.box(white,m,2.221,d+.044,L-.087,.097,.104)
    if(!detail)continue
    for(let j=0;j<9;j++){
      const u=m+.514*(j-4)
      w.cylinder(0x855140,u,.818,d+.068,.081,.288,.128,6)
      w.box(0x507641,u,1.074,d+.047,.054,.324,.035)
      const color=[0xbf5759,0xdfb562,0xcd829e][j%3]
      for(const k of [-1,0,1])w.cylinder(color,u+.104*k,1.212+.123*Math.sin(j+k),d+.071,.082,.155,.091,5)
    }
  }
}
