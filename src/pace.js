// Metres per second. A key gives a steady jog. A thumb can move
// continuously from a slow walk through the same jog into a run.
export const jog=3.1,run=5.65
export function footSpeed(keys,room,aim){
  if(keys.lungeRate)return keys.lungeRate
  if(aim&&!room)return 2.22
  const effort=keys.runBlend??(keys.sprint?1:0)
  return jog+((room?3.46:run)-jog)*effort
}
