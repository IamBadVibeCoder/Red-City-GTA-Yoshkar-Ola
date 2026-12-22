import {gradedSurface} from './grade-surface.js'
import {building} from './buildings.js'

export function gradedBuilding(group,b,detail){
  return gradedSurface(group,b,detail,building)
}
