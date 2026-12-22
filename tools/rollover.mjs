// Retain only the previous release's changed, on-demand modules. A tab
// already running that release has the static import graph in its module
// map. It might still request a room, the hair salon or the evidence UI.
import {readFile,copyFile,mkdir,readdir,unlink} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
const previous=process.argv[2],next=process.argv[3]||'dist'
if(!previous)throw Error('Choose a previously built client')
const valid=/^(indoors|evidence-app|hair|landmark-worker)-[a-zA-Z0-9_-]+\.(js|css)$/
const directory='public/assets'
async function lazy(folder){
  const html=await readFile(join(folder,'index.html'),'utf8')
  const files=JSON.parse(html.match(/const files = (\[.*?\])/)[1])
  const ready=JSON.parse(html.match(/for \(const file of (\[.*?\])/)[1])
  const result=new Set()
  for(const path of files)if(!ready.includes(path)){
    const name=path.split('/').pop()
    assert.ok(valid.test(name)&&path==='./assets/'+name)
    const source=await readFile(join(folder,'assets',name),'utf8')
    for(const [,dependency] of source.matchAll(/from"(\.\/[^"]+\.js)"/g)){
      assert.ok(ready.includes('./assets/'+dependency.slice(2)),dependency+' missing from initial modules')
    }
    result.add(name)
  }
  return result
}
const old=await lazy(previous),updated=await lazy(next)
await mkdir(directory,{recursive:true})
const keep=new Set([...old].filter(name=>!updated.has(name)))
for(const name of keep)await copyFile(join(previous,'assets',name),join(directory,name))
for(const name of await readdir(directory))if(valid.test(name)&&!keep.has(name))await unlink(join(directory,name))
console.log('Previous deferred scripts for open tabs',Array.from(keep))
