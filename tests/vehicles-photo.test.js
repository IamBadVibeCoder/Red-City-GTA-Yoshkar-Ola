import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {photoFit,posingFit} from '../tools/vehicles-photo-fit.mjs'

test('Кисти держат смартфон с двух сторон и не попадают в объектив',()=>{
  for(let variant=0;variant<32;variant+=2)for(let lod=0;lod<3;lod++){
    const r=photoFit(variant,lod),info=JSON.stringify(r)
    assert.ok(r.steps>140&&r.removed,info)
    assert.ok(r.left<[.002,.010,.023][lod]&&r.right<.002,info)
    assert.ok(r.clear>.01&&r.tri<=(lod?24:520),info)
  }
})
test('Кисти у талии остаются у одежды, когда прохожая позирует',()=>{
  for(let variant=1;variant<32;variant+=2)for(let lod=0;lod<3;lod++)for(const dir of [-1,1]){
    const r=posingFit(variant,lod,dir),info=JSON.stringify(r)
    assert.ok(r.nearest<[.023,.048,.062][lod],info)
    assert.ok(r.height>.92&&r.height<1.125&&r.depth<-.08&&r.depth>-.16,info)
  }
})
