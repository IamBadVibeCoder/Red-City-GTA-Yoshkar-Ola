import {busModel} from '../life/transit-doors.js'

// The same limit is enforced on the server and used for nearby prompts.
// Seat 0 is always the driver. Numbered seats match the rendered layouts.
const transitSeats={trolley:9,nefaz:19,vega:14,vector:10,lineCab:9,stepCab:9,midCab:14}
const fourSeat=new Set(['0','1','3','sedan','hatch','taxi','cab','police','patrol','cross','retro',
  'liftback','wagon','executive','city','touring','importSedan','importLux','importSuv','importExtra'])
const twoSeat=new Set(['2','van','patrolVan','pickup','sport','bread','lorry','tipper'])
export const isTransit=p=>p.car==='bus'||p.car==='trolley'||p.car==='4'
export function passengerLimit(p){
  if(isTransit(p)){
    const model=p.car==='bus'?busModel({bus:true,routeNumber:p.routeNumber,shortBus:p.shortBus}):'trolley'
    return transitSeats[model]||0
  }
  return fourSeat.has(p.car)?3:twoSeat.has(p.car)?1:0
}
export const firstSeat=p=>p.ridingCab||p.transitRider?2:1
