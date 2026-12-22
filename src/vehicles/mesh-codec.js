// The Blender exporter rounds to 0.1 mm. Encode differences from the
// previous point on each axis, then the material and three index deltas.
// Only the build and round-trip tests use the encoder.
export function encodeMesh(mesh,encode){
  const {p,f,...rest}=mesh
  const indices=new Map(),table=[],data=[]
  const store=v=>{
    if(!Number.isSafeInteger(v)||Math.abs(v)>0x3fffffff)throw new Error('Delta outside mesh range')
    let value=(v<<1)^(v>>31)
    while(value>127){data.push(value&127|128);value>>>=7}
    data.push(value)
  }
  if(p.length%3||f.length%4)throw new Error('Incomplete mesh')
  const last=[0,0,0]
  for(let i=0;i<p.length;i++){
    const fixed=Math.round(p[i]*10000)
    if(fixed/10000!==p[i])throw new Error('Unexpected mesh precision')
    store(fixed-last[i%3])
    last[i%3]=fixed
  }
  let prev=0
  for(let i=0;i<f.length;i+=4){
    const c=f[i]
    if(!indices.has(c)){
      indices.set(c,table.length)
      table.push(c)
    }
    store(indices.get(c))
    for(let j=1;j<=3;j++){
      const index=f[i+j]
      if(index<0||index>=p.length/3)throw new Error('Invalid mesh index')
      store(index-prev)
      prev=index
    }
  }
  return {...rest,packed:[p.length,f.length,table,encode(data)]}
}

function unpack(mesh){
  const [np,nf,table,src]=mesh.packed
  const bytes=atob(src)
  let cursor=0
  const read=()=>{
    let v=0,shift=0,n
    do{
      n=bytes.charCodeAt(cursor++)
      v|=(n&127)<<shift
      shift+=7
    }while(n>127)
    return (v>>>1)^-(v&1)
  }
  const p=new Float64Array(np),f=new Int32Array(nf)
  const last=[0,0,0]
  for(let i=0;i<np;i++)p[i]=(last[i%3]+=read())/10000
  let prev=0
  for(let i=0;i<nf;i+=4){
    f[i]=table[read()]
    f[i+1]=prev+=read()
    f[i+2]=prev+=read()
    f[i+3]=prev+=read()
  }
  if(cursor!==bytes.length)throw new Error('Incomplete vehicle geometry')
  delete mesh.packed
  Object.defineProperties(mesh,{p:{value:p,enumerable:true},f:{value:f,enumerable:true}})
  return mesh
}

// A stop, route or tail light needs metadata only. Defer the numeric
// arrays until a design is actually rendered, then retain it once.
export function meshLibrary(data){
  for(const mesh of Object.values(data))if(mesh.packed){
    for(const key of ['p','f'])Object.defineProperty(mesh,key,{
      enumerable:true,configurable:true,get(){return unpack(this)[key]}
    })
  }
  return data
}
