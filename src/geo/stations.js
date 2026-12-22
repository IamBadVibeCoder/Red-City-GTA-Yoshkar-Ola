// These secondary doors are already part of the building outlines. Keep a
// single POI for search and ownership, and allow leaving on the opposite side.
export function stationDoors(world){
  for(const [id,secondary,type,a,b] of [
    [196,7426,'station','К поездам','На Привокзальную площадь'],
    [2054,7438,'bus_station','К платформам','На Ленинский проспект'],
  ]){
    const main=world.doors[id],front=world.doors[secondary]
    const tenant=main?.tenants?.find(t=>t.type===type)
    if(!tenant||!front?.extra||main.b!==front.b)continue
    main.exitLabel=a
    front.alternate=id
    front.exitLabel=b
    const {x,z,nx,nz}=front
    front.retailEntry??={door:main,tenant,p:{x,z,nx,nz}}
  }
}
