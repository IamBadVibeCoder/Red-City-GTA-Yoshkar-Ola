// Keep the small MP3s separate at runtime so the browser only fetches the
// lines the player hears. npm ci restores the files from the local archives.
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {unzipSync} from 'three/addons/libs/fflate.module.js'

const packs = fileURLToPath(new URL('../audio/', import.meta.url))
const output = fileURLToPath(new URL('../public/voices/', import.meta.url))
const seen = new Set()
for (const pack of readdirSync(packs).filter(f => f.endsWith('.zip')).sort()) {
  const entries = unzipSync(readFileSync(join(packs, pack)))
  for (const [name, data] of Object.entries(entries)) {
    if (!/^(?:[\w-]+\/)*[\w.-]+\.mp3$/.test(name) || seen.has(name)) {
      throw Error('Некорректный путь или повтор звукового файла ' + name)
    }
    const filename = join(output, name)
    mkdirSync(dirname(filename), {recursive: true})
    writeFileSync(filename, data)
    seen.add(name)
  }
}
if (!seen.size) throw Error('Не найдены архивы озвучки в audio/')
console.log('Распаковано реплик', seen.size)
