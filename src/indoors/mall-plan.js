// The retail tenants only identify the building and sometimes the floor.
// Frontage widths, sequencing and the treatment of the common areas are
// interpreted. Keep the directory tied to World, never to a second tenant list.
const addresses={
  1107:['Аврора','aurora',3.24,0x434a94,0xd4d8d6],
  1451:['Планета','planet',15.84,0x96405c,0xddd4c6],
  1748:['Плаза','plaza',3.64,0x584432,0xcac1b2],
  2060:['Zelen','zelen',3.79,0x306346,0xdcc8b6],
  2452:['Ананас','ananas',3.23,0xa2322c,0xccc8be],
}

export function mallPlan(door,t,layout){
  const count=door.b.doors?.reduce((a,d)=>a+d.tenants.filter(a=>a!==t&&a.type!=='residential'&&!a.streetAccessOnly).length,0)
  const {depth:d,height:h}=layout
  // The Rusalka entrance faces the *short* wall. Allow the full 10.2 m
  // frontage to keep the counters on opposite sides of its 10.9 × 17.2 m shell.
  const narrowFront=door.b.sixth==='mermaid'&&t.name==='Русалка'
  const w=narrowFront?10.2:layout.width
  if(!count||w<10||d<8.6)return layout
  // Only the short wing of the Tereshkovsky shops is used for
  // the public corridor, the other wing consists of homes and shops.
  if(door.b.kyrliHall&&t.type==='department_store'){
    const small=door.b.kyrliHall==='festival71'
    return {...layout,width:small?17.85:19.832,depth:small?22.39:29.81,height:small?7.944:10.503,
      profile:{family:'mall',code:door.b.kyrliHall,clearLandings:true,evidence:'part',hall:small?5.497:6.094,
        tiles:0xd9d3c7,accent:small?0x8d2b37:0x8a583f,basement:small,color:0xefede2,blind:true,
        linear:true,grid:.6,rib:0x9a928d,ceiling:0xf1e8dc}}
  }
  if(t.begemot77==='west'&&t.type==='mall')return {...layout,width:16.732,depth:36.816,height:10.539,
    profile:{family:'mall',code:'begemot77',clearLandings:true,evidence:'part',hall:5.143,
      tiles:0xd9c8b7,accent:0x177c80,color:0xeee9e4,blind:true,
      linear:true,grid:.605,rib:0x9a928d,ceiling:0xf1eded}}
  if(t.coliseum62&&t.type==='department_store')return {...layout,width:15.74,depth:34.638,height:7.18,
    profile:{family:'mall',code:'coliseum62',clearLandings:true,evidence:'part',hall:5.146,
      tiles:0xd2cabb,accent:0x8f2d2c,color:0xefede2,blind:true,
      linear:true,grid:.618,rib:0x9a928d,ceiling:0xf1e8dc}}
  if(t.century61&&t.type==='mall')return {...layout,width:18.82,depth:33.69,height:17.695,
    profile:{family:'mall',code:'century61',clearLandings:true,evidence:'part',hall:6.293,
      tiles:0xd9cec2,accent:0x225688,basement:true,color:0xefede2,blind:true,
      linear:true,grid:.6,rib:0x9a928d,ceiling:0xf1e8dc}}
  if(t.pushkin60&&t.type==='department_store'){
    const first=t.pushkin60==='first'
    return {...layout,width:first?16.61:14.89,depth:first?25.77:22.49,height:first?13.952:10.47,
      profile:{family:'mall',code:first?'first60':'second60',clearLandings:true,evidence:'part',hall:first?5.39:5.076,
        tiles:0xd8c6b6,accent:first?0x225688:0x9d322d,basement:true,color:0xefede2,blind:true,
        linear:true,grid:.6,rib:0x9a928d,ceiling:0xf1e8dc}}
  }
  if(t.trade48==='corner'&&t.type==='mall')return {...layout,width:13.41,depth:23.34,height:3.34,profile:{
    family:'mall',code:'ter22',narrowFront:true,evidence:'analogue',hall:3.953,tiles:0xd7cbb4,accent:0xb14231,
    color:0xeee7d9,linear:true,grid:.584,rib:0xaca89e,ceiling:0xf3f2ea}}
  if(door.b.danada46&&t.name==='ДаНада'){
    // This is the public arcade between stores. The shops themselves
    // are separate rooms and share the street entrance and directory.
    return {...layout,width:21.9,depth:37.5,height:12.81,profile:{
      family:'mall',code:'west46',evidence:'part',hall:8.81,tiles:0xd9cbb4,accent:0x992531,
      basement:true,blind:true,color:0xe9e9e9,linear:true,grid:1.16,rib:0x393834,ceiling:0x202327}}
  }
  if(t.fresh53)return {...layout,width:16.136,depth:28.84,height:8.042,profile:{
    family:'mall',code:'fresh53',evidence:'part',hall:5.953,tiles:0xd9cdb7,accent:0x841342,
    color:0xeee7d8,linear:true,grid:.613,rib:0xbbb2a4,ceiling:0xf8f8ef,blind:true}}
  if(t.torg58==='main')return {...layout,width:18.44,depth:45.86,height:8.27,profile:{
    family:'mall',code:'torg58',evidence:'part',hall:5.205,tiles:0xd0b7a3,accent:0x1d3779,
    color:0xf0e9dd,blind:true,linear:true,grid:.618,rib:0x827e74,ceiling:0xddd8cd}}
  if(t.medCentres57==='novo')return {...layout,width:12.817,depth:22.879,height:9.66,profile:{
    family:'mall',code:'novo57',evidence:'part',hall:4.53,tiles:0xd6c6b6,accent:0x893537,basement:true,
    color:0xf1d3c4,blind:true,linear:true,grid:.605,rib:0xb6b0a7,ceiling:0xf7f4ed}}
  if(t.medCentres57==='med')return {...layout,width:26.95,depth:24.11,height:3.71,profile:{
    family:'mall',code:'med57',evidence:'part',hall:5.452,tiles:0xd5cbc0,accent:0xb52a36,
    color:0xe9e0db,linear:true,grid:.604,rib:0xbeb9b0,ceiling:0xefe9e1,blind:true}}
  if(t.service55){
    const smena=t.service55==='smena'
    return {...layout,width:smena?15.29:17.81,depth:smena?30.18:43.54,height:smena?9.3:12.4,profile:{
      family:'mall',code:smena?'smena55':'dom55',evidence:'part',hall:smena?5.68:6.25,linear:true,blind:true,
      color:smena?0xeed8b2:0xe6e5df,accent:smena?0x93302c:0x29508a,tiles:smena?0xd4bf9e:0xd9d6d0,
      grid:smena?.633:1.04,rib:0xbab5a8,ceiling:0xeeece7,tileSpan:smena?2.36:2.842}}
  }
  const p=addresses[door.id]
  if(door.b.chavayna46&&t.name==='Ананас')return {...layout,width:26.3,depth:33.92,height:3.546,profile:{
    family:'mall',code:'ananas',evidence:'part',hall:3.58,tiles:0xd9cdb6,accent:0xb43e2d,
    color:0xeeebe4,linear:true,grid:.59,ceiling:0xf6f5f2,blind:true}}
  const known=p?.[0]===t.name
  const [,code,top,accent,tiles]=known?p:['','arcade',Math.min(h,3.54+(door.id%4)*.26),
    [0x842f43,0x2d594f,0x22577d,0x50464d][door.id%4],0xd6cdbf]
  const planet=code==='planet',narrow=code==='ananas'||code==='aurora'
  const hall=planet?11.468:Math.min(w/2-1.6,narrow?4.989:
    code==='plaza'?6.277:code==='zelen'?7.626:count>6?8.21:5.493)
  const profile={code,family:'mall',evidence:known?'part':'analogue',hall,tiles,accent,narrowFront,
    color:narrow?0xe6e1d8:0xe9e5e0,linear:true,grid:planet?1.31:.646,ceiling:planet?0x484441:0xf0f0ec}
  return {...layout,width:w,profile,height:top}
}
