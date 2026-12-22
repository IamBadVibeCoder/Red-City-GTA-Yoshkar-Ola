// Source order is a game-save contract. Keep road and polygon records in
// order and replace only their decimetre paths with paired signed deltas.
export const series=['roads','buildings','areas']
export function unpackCity(bytes){
  const corrupt=()=>{throw Error('Повреждены данные города')}
  if(!(bytes.length>=8&&bytes[0]===82&&bytes[1]===67&&bytes[2]===87&&bytes[3]===49))corrupt()
  const n=new DataView(bytes.buffer,bytes.byteOffset,8).getUint32(4,true)
  let cursor=8+n
  if(n>12*1024*1024||cursor>=bytes.length)corrupt()
  const data=JSON.parse(new TextDecoder().decode(bytes.subarray(8,cursor)))
  const read=()=>{
    let code=0
    for(let shift=0;shift<=28;shift+=7){
      if(cursor>=bytes.length)corrupt()
      const v=bytes[cursor++]
      code|=(v&127)<<shift
      if(v<128)return (code>>>1)^-(code&1)
    }
    corrupt()
  }
  for(const name of series){
    if(!Array.isArray(data[name]))corrupt()
    let lastX=0,lastZ=0
    for(const obj of data[name]){
      const len=obj.p
      if(!Number.isSafeInteger(len)||len<0||len%2||len>bytes.length-cursor)corrupt()
      const points=obj.p=new Array(len)
      let x=lastX,z=lastZ
      for(let j=0;j<len;j+=2){
        x+=read();z+=read()
        points[j]=x/10;points[j+1]=z/10
      }
      lastX=x;lastZ=z
    }
  }
  if(cursor!==bytes.length)corrupt()
  return data
}
export async function fetchCity(base,suffix,request=fetch){
  if(typeof DecompressionStream==='function'){
    try{
      const data=await request(base+'world-1.bin'+suffix)
      if(!data.ok||!data.body)throw Error('map')
      const decoded=data.body.pipeThrough(new DecompressionStream('gzip'))
      return unpackCity(new Uint8Array(await new Response(decoded).arrayBuffer()))
    }catch{
      // The uncompressed source is always published alongside the pack.
    }
  }
  const response=await request(base+'world.json'+suffix)
  if(!response.ok)throw Error('Не удалось загрузить карту ('+response.status+')')
  return response.json()
}
