import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {encodeMesh} from './src/vehicles/mesh-codec.js'
import {packBanks} from './src/geo/bank-codec.js'
import {defineConfig} from 'vite'
const licensePath=resolve('LICENSE')
// Static hosts may serve text/plain without a charset. The UTF-8 marker
// keeps the Russian text readable when opened directly in the browser.
const browserLicense=()=>'\uFEFF'+readFileSync(licensePath,'utf8').replace(/^\uFEFF/,'')
export default defineConfig({
  base:'./',
  plugins:[{
    name:'red-city-license',
    configureServer(server){
      server.middlewares.use('/LICENSE.txt',(_req,res)=>{
        res.setHeader('Content-Type','text/plain; charset=utf-8')
        res.end(browserLicense())
      })
    },
    generateBundle(){
      this.addWatchFile(licensePath)
      this.emitFile({type:'asset',fileName:'LICENSE.txt',source:browserLicense()})
    }
  },{
    name:'retry-module-map',apply:'build',
    transformIndexHtml:{order:'post',handler(html,ctx){
      const files=Object.keys(ctx.bundle||{}).filter(name=>!ctx.bundle[name].isEntry&&/^assets\/[\w.-]+\.js$/.test(name))
      const initial=new Set()
      function collect(name){
        if(!name||initial.has(name))return
        initial.add(name)
        for(const child of ctx.bundle?.[name]?.imports||[])collect(child)
      }
      const entry=Object.values(ctx.bundle).find(mod=>mod.isEntry&&mod.fileName.endsWith('.js'))
      const src='./'+entry.fileName
      const tag='<script type="module" crossorigin src="'+src+'"></script>'
      if(!html.includes(tag))throw Error('Missing Vite entry script in startup guard')
      html=html.replace(tag,'').replace('/* RC_ENTRY */null',JSON.stringify(src))
      for(const [name,mod] of Object.entries(ctx.bundle))
        if(mod.isEntry||mod.name==='game')collect(name)
      const layout=files.find(f=>ctx.bundle[f].facadeModuleId?.endsWith('/src/indoors/index.js'))
      if(layout)html=html.replace('</head>','<meta name="city-layouts" content="./'+layout+'">\n</head>')
      const urls=files.map(file=>'./'+file)
      return html.replace('/* RC_CHUNKS */[]',JSON.stringify(urls))
        .replace('/* RC_PRELOAD */[]',JSON.stringify([src,...urls.filter((_,i)=>initial.has(files[i]))]))
    }}
  },{
    name:'vehicle-geometry',apply:'build',enforce:'pre',
    resolveId(source,importer){
      if(importer?.endsWith('/src/render/coast.js')&&source==='../geo/banks.json')return '\0geo/banks.json.js'
      if(importer?.endsWith('/src/render/fixtures.js')&&source==='../vehicles/live-set.json')return '\0vehicles/live-set.json.mesh'
      if(!importer?.includes('/src/vehicles/')||!/^\.\/(?:fleet|commuters|imports|bikes|scooter|city-bus|shuttle|railbus|rail-seats|live-set)\.json$/.test(source))return
      return '\0vehicles/'+source.slice(2)+'.mesh'
    },
    load(id){
      if(id==='\0geo/banks.json.js'){
        const path=resolve('src/geo/banks.json')
        this.addWatchFile(path)
        const banks=packBanks(JSON.parse(readFileSync(path,'utf8')))
        return "import {unpackBanks} from '/src/geo/bank-codec.js';export default unpackBanks("+JSON.stringify(banks)+')'
      }
      if(!id.startsWith('\0vehicles/'))return
      const path=resolve('src',id.slice(1,-5))
      this.addWatchFile(path)
      const shapes=JSON.parse(readFileSync(path,'utf8'))
      const single=!!(shapes.p&&shapes.f)
      const models=single?{body:shapes}:shapes
      for(const [key,shape] of Object.entries(models))if(shape.p&&shape.f)
        models[key]=encodeMesh(shape,v=>Buffer.from(v).toString('base64'))
      return "import {meshLibrary} from '/src/vehicles/mesh-codec.js';export default meshLibrary("+JSON.stringify(models)+')'+(single?'.body':'')
    }
  }],
  cacheDir:'node_modules/.vite-city',
  server:{hmr:false},
  build:{
    target:'es2022',
    // The document preloads the initial set using the same URIs as its import map.
    modulePreload:{resolveDependencies:()=>[]},
    chunkSizeWarningLimit:850,
    rolldownOptions:{output:{codeSplitting:{
      groups:[
        {name:'vessels',test:/src\/render\/pedalo\.json/},
        {name:'webgl',test:/node_modules\/three\//},
        {name:'banks',test:/geo\/banks\.json/},
        {name:'estates',test:/geo\/yard-lines\.json/},
        {name:'shore',test:/geo\/foreshore\.json/},
        {name:'geometry',test:/vehicles\/mesh-codec/},
        {name:'park',test:/src\/(?:render\/grove|geo\/recreation)\.json/},
        {name:'districts',test:/render\/(?:district|quay|masonry|town-|embankment|retail|heritage|bruges|landmark|ferris)/},
        {name:'neighbourhoods',test:/src\/(?:geo\/(?:parking|workzones|termini|freight|coach-data|railway-data|walk-detours)|life\/bus-lines)\.json/},
        {name:'transport',test:/(?:routes|fleet|railbus)\.json/},
        {name:'imports',test:/vehicles\/imports\.json/},
        {name:'buses',test:/vehicles\/(?:city-bus|shuttle)\.json/},
        {name:'riders',test:/vehicles\/(?:bikes|scooter)\.json/},
        {name:'lorries',test:/vehicles\/(?:heavy|commuters)\.json/},

        {name:'missions',test:/src\/story\//},
        {name:'traffic',test:/src\/(?:life|vehicles)\/[^/]+\.js$/},
      ]
    }}}
  }
})
