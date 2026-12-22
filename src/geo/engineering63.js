// Move all incident paths at once. The stored road and node keys
// remain in the same order on both versions of the map.
export const machineBends=[
  [[11295],-3914.1,826.4,-3913.873,826.189],
  [[6498],-3608.5,908.6,-3608.19,908.603],
  [[11275,11288],-3659.2,977.2,-3659.23,978.33],
  [[11284,11288],-3641.1,977.1,-3641.083,978.41],
  [[11288],-3626.6,977.1,-3627.95,977.1],
  [[11254],-3479,985.9,-3478.19,985.884],
  [[13391],-3378.1,219,-3378.579,218.379],
  [[3882],-3289.4,833.5,-3289.428,833.809],
  [[10198,15277],-2619.8,612.9,-2620.041,613.095],
  [[15351],-2365.7,370.7,-2365.283,370.373],
  [[17355],-2371.3,275.2,-2370.82,275.82],
  [[2776],-1856.8,-564.5,-1855.923,-565.213],
  [[15044,17567],-1737.3,19.5,-1737.385,19.798],
  [[2068,2781,2782],-1646.7,-653.9,-1646.192,-653.243],
  [[2068,13636],-1664.4,-677,-1663.888,-676.347],
  [[1863,1867],-1555.6,-364.9,-1555.055,-365.323],
  [[1864,1865],-1533.8,-398.9,-1532.756,-399.692],
  [[1835,15155,15219],-1507,-272.4,-1506.761,-272.598],
  [[14755],-1426.7,-343.5,-1427.025,-343.918],
  [[15155],-1455.2,-295,-1456.492,-294.074],
  [[1839],-1392.5,-367.6,-1393.538,-368.805],
  [[1841],-1389.6,-375.9,-1391.054,-374.761],
  [[969,13638],-1282.4,-298.8,-1283.045,-298.278],
  [[2467,2470],-1184.4,-745.2,-1184.88,-744.183],
  [[2468],-1265.2,-679.1,-1264.461,-678.837],
  [[1842,11406],-1268.5,-309.1,-1267.845,-309.61],
  [[2920,16240],-1142.7,-1328.3,-1142.465,-1328.949],
  [[4745],-1079.5,-1355.2,-1080.252,-1355.422],
  [[4748],-1090.7,-1324.3,-1091.436,-1324.57],
  [[4750],-1085.1,-1339.7,-1085.834,-1339.975],
  [[4755],-1073.9,-1370.7,-1074.65,-1370.927],
  [[8154],-1100.5,-978.4,-1099.77,-978.115],
  [[8155],-1107.4,-960.4,-1106.668,-960.119],
  [[12873,14484],-1142.9,-992.5,-1141.692,-991.992],
  [[7798,14484],-1110.9,-1075.8,-1111.537,-1076.034],
  [[15603],-1053.7,-584.3,-1053.896,-584.54],
  [[4763,9832],-908.5,-2035.2,-908.546,-2034.371],
  [[2922,4749],-1011.1,-1762.6,-1010.79,-1762.595],
  [[9827,14025],-923,-1600.9,-923.83,-1600.9],
  [[64,14811],-965.5,-1514.7,-966.33,-1514.725],
  [[4743],-995.6,-1475.7,-994.816,-1475.691],
  [[4751],-996.7,-1513.5,-995.916,-1513.508],
  [[3850,4086],-1012,-1278,-1011.162,-1278.3],
  [[8689],-953,-1040.5,-952.711,-1041.229],
  [[4753],-891.2,-1268,-891.503,-1267.277],
  [[2644],-838.9,-1118.5,-838.634,-1119.237],
  [[1424],-853.4,-1973.1,-853.4,-1970.155]
]

// Suvorova 13V is one OSM building (1050846895). Only the ground floor
// was split during export for the covered service aisle 1412645102.
// Give the van a turning bay inside that split. The exterior perimeter,
// upper floor, doorway and 3.8 m soffit stay exactly where they were.
export function machineArch(data){
  const inner=data.buildings[29728],outer=data.buildings[29729]
  const cover=inner?.spans?.[0]
  if(cover?.base!==3.8||inner.p[4]!==-1591.7||outer?.p[4]!==-1592.3)return
  const x=-1592.87,z=-198.79
  const chamfer=[-1592.745,-206.839,-1590.351,-206.36]
  inner.p.splice(4,2,...chamfer)
  outer.p.splice(4,2,x,z)
  cover.p.splice(8,2,x,z)
  cover.p.splice(2,2,chamfer[2],chamfer[3],chamfer[0],chamfer[1])
  const r=data.roads[15037]
  if(r?.p[2]===-1592&&r.p[3]===-203.3)Object.assign(r,{width:2.86,drive:true,passage:true,fitted:true})
}

// Compute the bends from the existing line so that both ends still meet
// the original junctions. Delay new nodes until after all survey sheets.
export function deferMachineWalk(w,s,index){
  if(s.r.drive)return false
  let rule
  const at=(u,d=0)=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d]
  if(s.id===90905&&s.a.x===-1926.2)rule=[null,at(19),at(25,2),at(39,2),at(45),null]
  if(s.id===46986&&s.a.x===-3860.6)rule=[null,at(13),at(18,1.98),at(30,1.98),at(37),null]
  if(s.id===70021&&s.a.x===-1310.4&&s.r.p.length===4){
    // A portal is not shown on the Kobalt storefront. Keep the two
    // external approaches but sever the line across the solid office.
    rule=[null,at(18.47)]
    w.sites.arbatApproach={link:s,b:s.b,start:at(32.16)}
  }
  if(!rule)return false
  ;(w.access63??=[]).push({s,index,rule})
  return true
}

export function machineWalks(w,vertex,finish){
  if(!w.access63)return
  w.pendingWalks=w.access63
  finish(w,vertex)
  delete w.access63
  const q=w.sites.arbatApproach
  if(!q)return
  const {link,b,start}=q,a=vertex(...start),len=Math.hypot(b.x-a.x,b.z-a.z)
  const r={...link.r,p:[a.x,a.z,b.x,b.z]}
  const s=q.west={id:w.segments.length,r,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
  w.roads.push(r)
  w.segments.push(s)
  a.links.push(s)
  b.links.push(s)
  w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
}
