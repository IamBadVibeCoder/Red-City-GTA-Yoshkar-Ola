import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'

export function packVertices(bytes){
  if(bytes.length%12)throw Error('Partial vertex')
  const n=bytes.length/12,out=Buffer.alloc(bytes.length)
  for(let k=0;k<6;k+=2){
    let last=0
    const base=k*n
    for(let i=0,at=k;i<n;i++,at+=12){
      const v=bytes.readInt16LE(at)
      const delta=(v-last)<<16>>16
      const zigzag=delta<<1^delta>>31
      out[base+i]=zigzag
      out[base+n+i]=zigzag>>>8
      last=v
    }
  }
  for(let k=6;k<12;k++){
    const base=k*n
    for(let i=0,at=k;i<n;i++,at+=12)out[base+i]=bytes[at]
  }
  return out
}
export function bakeCast(cast){
  const points=[],indices=[]
  const parts=cast.parts.map(p=>{
    const v=packVertices(Buffer.from(p.v,'base64')),f=Buffer.from(p.f,'base64')
    points.push(v)
    indices.push(f)
    return {...p,v:v.length,f:f.length}
  })
  const header=Buffer.from(JSON.stringify({...cast,parts}))
  const signature=Buffer.alloc(8)
  signature.write('RCA1')
  signature.writeUInt32LE(header.length,4)
  return gzipSync(Buffer.concat([signature,header,...points,...indices]),{level:9})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const source=readFileSync('public/actors-v6.json')
  const buf=bakeCast(JSON.parse(source))
  writeFileSync('public/cast-1.bin',buf)
  console.log('cast',gzipSync(source).length,buf.length)
}
