import {trials} from './road-test.mjs'
import {catalogue} from '../src/garage.js'
import {writeFileSync} from 'node:fs'

const results=trials(),report={}
for(const v of catalogue){
  const {dry,wet}=results.find(t=>t.name===v.name)
  const neat=x=>Number(x.toFixed(2))
  report[v.key]={accel:neat(dry.seconds),wet:neat(wet.stop),turn:neat(dry.radius)}
}
writeFileSync(new URL('../src/vehicles/road-test.json',import.meta.url),JSON.stringify(report,null,2)+'\n')
