// Public passenger rooms. The former terminal is a fictional temporary
// exhibition. It has no active ticket sales or departure board.
const rail={family:'station',code:'yanalova',evidence:'hall',w:29.6,d:16.4,h:7.81,
  grid:2.062,rib:0xeee1c6,color:0xf1dfbb,ceiling:0xfffaeb,tiles:0xd9d3b9,accent:0x9c3030,
  linear:true,blind:true,orderLine:true}
const terminal={family:'bus',code:'len4a',evidence:'hall',w:21.9,d:14.6,h:3.68,
  orderLine:true,grid:.143,rib:0x9da19b,ceiling:0x78807c,color:0xefeadc,tiles:0x905848,accent:0x9a1f23}
const old={family:'station',code:'old19',evidence:'fiction',w:12.8,d:10.4,h:3.94,
  grid:1.602,rib:0xbdb7a1,ceiling:0xd5ccae,color:0xd4c9ad,tiles:0xaa9582,accent:0x466960}
const local={
  'Куяр':['kuyar',10.58,8.94,0xab443d,0xede7df,0xb79a78],
  'Нолька':['nolka',14.98,9.79,0x38695d,0xf2cec1,0xc0ad95],
  'Аксаматово':['aksamatovo',13.28,8.77,0x873936,0xe6e1d6,0x9f9e96],
  'Ключевая':['key',5.2,6.4,0x4c555a,0xdac6a1,0x8c6b59],
}
export function stationPlan(door,t){
  if(t?.type==='station'){
    if(t.name==='Йошкар-Ола')return rail
    const a=local[t.name]
    if(a){
      const [code,w,d,accent,color,tiles]=a
      const profile={family:'station',code,w,d,h:code==='key'?3.2:3.788,accent,color,tiles,
        evidence:code==='key'?'fiction':'exterior',blind:code!=='key',ceiling:0xf0f0e2}
      if(code==='kuyar'){
        const {x,z,nx,nz}=door
        profile.corner=[
          {x:x-6.994*nz-4.01*nx,z:z+6.994*nx-4.01*nz,dx:-nz,dz:nx},
          {x:x+1.112*nx,z:z+1.112*nz,dx:nx,dz:nz},
        ]
      }
      return profile
    }
  }
  if(t?.type==='bus_station'&&t.name==='Старый Автовокзал')return old
  if((t?.type==='bus_station'||t?.name==='Автобусная касса')&&(t.addr||door.b?.addr)==='Ленинский проспект, 4А')return terminal
}
