// One recording per line. A new subtitle produces a fresh URL even with HTTP caching.
export function recording(id, speaker, text) {
  let checksum = 0
  for (const char of speaker + text) checksum = (Math.imul(checksum, 31) + char.codePointAt(0)) >>> 0
  return { id, speaker, text, voice: 'voices/' + id + '-' + checksum.toString(36) + '.mp3' }
}
