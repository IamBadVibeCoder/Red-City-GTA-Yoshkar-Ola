import {build} from 'vite'
import {fileURLToPath} from 'node:url'
import {cpSync,writeFileSync} from 'node:fs'

const root=fileURLToPath(new URL('.',import.meta.url))
process.chdir(root)
await build({
  configFile:false,root,publicDir:false,
  build:{ssr:'server.mjs',outDir:'dist',target:'node22',minify:true,emptyOutDir:true,
    rolldownOptions:{output:{entryFileNames:'src/geo/server.mjs'}}},
  ssr:{noExternal:true,external:['ws']},
  json:{stringify:true},
})
// The synchronous World loader resolves its additional map sheets relative
// to src/geo via import.meta.dirname. Keep that layout inside dist as well.
writeFileSync('dist/server.mjs',"import './src/geo/server.mjs'\n")
for(const sheet of ['frontier42.json','north46.json','south48.json'])
  cpSync('../public/data/'+sheet,'dist/public/data/'+sheet)
cpSync('node_modules/ws','dist/node_modules/ws',{recursive:true})
cpSync('load.mjs','dist/load.mjs')
cpSync('check-duel.mjs','dist/check-duel.mjs')
