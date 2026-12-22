// RCA1 stores six deinterleaved attribute bytes and three signed
// coordinate differences per vertex. A modulo-16-bit delta is reversible
// even when neighbouring Int16 values cross the sign boundary.
function vertices(bytes){
  const n=bytes.length/12
  const mesh=new Uint8Array(bytes.length)
  for(let k=0;k<6;k+=2){
    let value=0
    const base=k*n
    for(let i=0,at=k;i<n;i++,at+=12){
      const zz=bytes[base+i]+(bytes[base+n+i]<<8)
      value=(value+((zz>>>1)^-(zz&1)))&65535
      mesh[at]=value
      mesh[at+1]=value>>8
    }
  }
  for(let k=6;k<12;k++){
    const base=k*n
    for(let i=0,at=k;i<n;i++,at+=12)mesh[at]=bytes[base+i]
  }
  return mesh
}
export function unpackCast(raw){
  const invalid=()=>{throw Error('Повреждены данные моделей')}
  if(raw.length<8||raw[0]!==82||raw[1]!==67||raw[2]!==65||raw[3]!==49)invalid()
  const header=new DataView(raw.buffer,raw.byteOffset,8).getUint32(4,true)
  let cursor=8+header
  if(header>=512*1024||cursor>=raw.length)invalid()
  const cast=JSON.parse(new TextDecoder().decode(raw.subarray(8,cursor)))
  if(!cast.parts?.length||!cast.skins?.['hero.0'])invalid()
  function slice(n){
    if(!Number.isSafeInteger(n)||n<=0||cursor+n>raw.length)invalid()
    const start=cursor
    cursor+=n
    return raw.subarray(start,cursor)
  }
  for(const part of cast.parts){
    if(part.v%12)invalid()
    part.v=vertices(slice(part.v))
  }
  for(const part of cast.parts)part.f=slice(part.f)
  if(cursor!==raw.length)invalid()
  return cast
}

export async function fetchCast(suffix='',request=fetch){
  if(typeof DecompressionStream==='function'){
    try{
      const data=await request('./cast-1.bin'+suffix)
      if(!data.ok||!data.body)throw Error('cast')
      const decoded=data.body.pipeThrough(new DecompressionStream('gzip'))
      return unpackCast(new Uint8Array(await new Response(decoded).arrayBuffer()))
    }catch{
      // Older caches, partial deployments and WebViews with no gzip
      // support can still open the previous version of the same meshes.
    }
  }
  const fallback=await request('./actors-v6.json'+suffix)
  if(!fallback.ok)throw Error('Не удалось загрузить персонажей')
  return fallback.json()
}
