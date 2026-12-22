import {courtApron} from './court-aprons.js'

// The wide forecourt and its small verge are on Baumana. The line of
// narrow trees stands behind the cars and in front of the shop windows.
export function baumanaGround(w){
  if(w.buildings[1020]?.p[0]!==-2718.8||w.buildings[978]?.p[0]!==-2660.3||!w.sites.north46)return
  const pads=w.sites.baumanaCourt=[]
  const pave=(p,kerbs,material='tar',access=false)=>pads.push(courtApron(w,{p,kerbs,material,access}))
  pave([-2770,-927.1,-2756,-927.9,-2754,-930.7,-2741,-931.3,
    -2739.5,-905.5,-2746,-898.2,-2755,-897.6,-2756.9,-902.1,-2768.7,-901.4],
    [[2,1.8,12.4],3,[5,3.8,8.2]],'tar',true)
  pave([-2733.2,-958.3,-2724.1,-958.8,-2720.4,-899.2,-2729.2,-898.7],[0,[3,7,30],[3,32,49]],'stone')
  pave([-2740.7,-927.8,-2732.2,-928.3,-2732,-925.5,-2740.5,-925])
  pave([-2739.8,-907.5,-2730.9,-908,-2730.7,-905.9,-2739.6,-905.4])
  // End of 11 facing Yyvana Kyrli and the shared driveway past 11A.
  pave([-2719.1,-866.5,-2674.1,-869.1,-2673.5,-861.8,-2718.7,-859.1],[2],'stone')
  pave([-2674.3,-883.5,-2669.3,-883.8,-2668.5,-862.1,-2673.3,-861.8],
    [0,[3,8.3,17.4]])
  pave([-2664.7,-875.3,-2660.5,-875.5,-2660.2,-870.8,-2655,-870.9,
    -2654.8,-866.3,-2664.5,-865.9],[4])
  pave([-2664.5,-864,-2647.4,-865.1,-2647.3,-863.2,-2664.3,-862.1],null,'stone')
}
