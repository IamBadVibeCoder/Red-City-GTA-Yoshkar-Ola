import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import {series} from '../src/geo/world-codec.js'
export function packCity(world){
  const result={...world},path=[]
  function append(value){
    if(!Number.isSafeInteger(value)||Math.abs(value)>0x3fffffff)throw Error('delta')
    let code=value<<1^value>>31
    while(code>127){path.push(code&127|128);code>>>=7}
    path.push(code)
  }
  for(const name of series){
    let x=0,z=0
    result[name]=world[name].map(item=>{
      if(item.p.length%2)throw Error('Unpaired coordinates')
      for(let i=0;i<item.p.length;i+=2){
        const X=item.p[i]*10,Z=item.p[i+1]*10
        append(X-x);append(Z-z)
        x=X;z=Z
      }
      return {...item,p:item.p.length}
    })
  }
  const header=Buffer.from(JSON.stringify(result,(_,v)=>Object.is(v,-0)?JSON.rawJSON("-0"):v))
  const signature=Buffer.alloc(8)
  signature.write('RCW1')
  signature.writeUInt32LE(header.length,4)
  return gzipSync(Buffer.concat([signature,header,Buffer.from(path)]),{level:9})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const source=readFileSync('public/data/world.json')
  const buf=packCity(JSON.parse(source))
  writeFileSync('public/data/world-1.bin',buf)
  console.log('city',source.length,gzipSync(source).length,buf.length)
}
