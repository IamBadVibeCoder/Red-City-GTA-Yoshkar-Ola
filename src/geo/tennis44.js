import {courtApron} from './court-aprons.js'
import {listedBranches} from './branches.js'

// Bolshaya Nolya. The public marker gives the entrance and its bearing.
// The map predates the opening. The three equal spans and their length are
// estimates from the gables in the photographs and the size of one court.
export function tennisCentre(w,box,contains){
  if(!w.sites.druzhba)return []
  const a=115.312886*Math.PI/180,nx=Math.sin(a),nz=-Math.cos(a)
  const ring=points=>points.flatMap(([u,v])=>[-3389.946+u*nz+v*nx,3269.753-u*nx+v*nz])
  const p=ring([[-27,-3.86],[-9,-3.86],[-9,0],[9,0],[9,-3.86],[27,-3.86],[27,-37.4],[-27,-37.4]])
  const addr='Большая Ноля, Спортивная улица, 1'
  const b={id:w.buildings.length,p,...box(p),addr,h:10.23,type:'sports_centre',levels:1,
    estimated:true,doors:[],porches:[],tennisCentre:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  const club=listedBranches(w,contains,[['Теннисный центр «Дружба»','sports_centre','tennis44',[[b.id,addr,2,9]]]])
  if(club.length)club[0].branchHours='06:00-24:00'
  // Access strip meeting the near lane of the Bolshaya Nolya road.
  const pad=ring([[-27.4,-3.96],[-27.4,11.86],[-20.9,11.86],[-20.9,31.12],
    [-14.45,31.12],[-14.45,11.86],[27.4,11.86],[27.4,-3.96]])
  courtApron(w,{p:pad})
  return club
}
