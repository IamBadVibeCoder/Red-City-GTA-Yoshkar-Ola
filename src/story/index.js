// Legacy entry point for the independent wedding campaign, including version
// 1 saves. The main game uses the multi-campaign interface in driver.js.
import { Campaign as Driver } from './driver.js'
export { npcLine } from './street.js'

export class Campaign extends Driver {
  constructor(saved) { super(saved, {wedding:true}) }
}
