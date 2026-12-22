import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { World, dist } from '../src/geo/index.js'
import { Campaign, npcLine } from '../src/story/index.js'
import { chapters, endings, start } from '../src/story/script.js'
import { streetLines } from '../src/story/street.js'

const beats = chapters.flatMap(c => c.beats)
const restart = campaign => new Campaign(JSON.parse(JSON.stringify(campaign.snapshot())))

test('96 routes finish with the same actions after a reload at every line and goal', () => {
  const visited = new Set()
  for (let mask = 0; mask < 32; mask++) for (let final = 0; final < 3; final++) {
    const answers = { fare: mask & 1, truth: mask >> 1 & 1, partner: mask >> 2 & 1, archive: mask >> 3 & 1, shift: mask >> 4 & 1, final }
    const rewards = [], weapons = [], pursuits = [], goals = []
    let c = new Campaign(), steps = 0
    while (!c.done) {
      assert.ok(++steps <= beats.length)
      assert.ok(Boolean(c.dialogue) !== Boolean(c.goal))
      const checkpoint = c.snapshot()
      const current = c.dialogue || c.goal
      visited.add(current.id)
      assert.equal(c.number, current.number)
      assert.equal(c.title, chapters[c.number - 1].title)
      let option
      if (c.dialogue) {
        assert.equal(c.complete(), null)
        if (current.options) {
          option = answers[current.choice]
          for (const invalid of [undefined, -1, 0.1, '1', current.options.length]) {
            assert.equal(c.next(invalid), null)
          }
        } else assert.equal(c.next(1), null)
      } else {
        goals.push(current)
        assert.equal(c.next(), null)
      }
      assert.deepEqual(c.snapshot(), checkpoint)
      const restored = restart(c)
      assert.deepEqual(restored.snapshot(), checkpoint)
      assert.deepEqual(restored.dialogue || restored.goal, current)
      const event = c.dialogue ? c.next(option) : c.complete()
      assert.deepEqual(restored.dialogue ? restored.next(option) : restored.complete(), event)
      assert.ok(event)
      assert.deepEqual(restored.snapshot(), c.snapshot())
      c = restored
      if (current.options) {
        assert.equal(c.dialogue?.text, current.options[option])
        assert.equal(c.dialogue?.speaker, 'Даня')
      }
      if (event.reward) rewards.push(event.reward)
      if (event.unlock) weapons.push(event.unlock)
      if (event.wanted) {
        assert.equal(c.goal?.kind, 'escape')
        assert.equal(c.goal.wanted, event.wanted)
        pursuits.push(event.wanted)
      }
    }
    assert.equal(c.total, 9)
    assert.equal(goals.length, answers.truth ? 38 : 37)
    assert.equal(goals.some(g => g.kind === 'drive' && g.id === 'bridge'), !answers.fare)
    assert.equal(goals.some(g => g.id === 'crew'), Boolean(answers.truth))
    assert.equal(goals.find(g => ['bluff', 'rescue'].includes(g.id)).count, answers.partner ? 3 : 2)
    assert.equal(goals.find(g => ['witnesses', 'showdown'].includes(g.id)).count, answers.archive ? 4 : 3)
    assert.equal(goals.some(g => g.id === 'night'), Boolean(answers.shift))
    assert.equal(goals.some(g => g.id === 'veterans'), !answers.shift)
    assert.deepEqual(weapons, [1, 2, 3])
    assert.deepEqual(pursuits, [answers.fare ? 2 : 1, 2])
    assert.deepEqual(rewards, [650, answers.fare ? 2100 : 900, 1400, 1800, 2600, answers.partner ? 3600 : 2000, 3000, 3800, 5000])
    assert.equal(c.next(), null)
    assert.equal(c.complete(), null)
    assert.equal(c.goal, null)
    assert.equal(c.dialogue, null)
    assert.deepEqual(c.choices, answers)
    assert.equal(c.ending, endings[final])
    assert.equal(restart(c).ending, endings[final])
  }
  assert.equal(visited.size, beats.length)
})

test('Unreachable or malformed checkpoints cannot grant the ending or branch effects', () => {
  for (const [id, choices] of [
    ['finished', {}], ['finished', { final: 2 }], ['bridge', { fare: 1 }],
    ['wrong', { fare: 0 }], ['driver', null], ['envelope', { fare: 3 }],
  ]) {
    const c = new Campaign({ version: 1, id, choices })
    assert.deepEqual(c.choices, {})
    assert.equal(c.done, false)
    assert.ok(c.dialogue?.id === 'opening-0' || id === 'driver' && c.goal.id === 'driver')
  }
})

test('Street exchanges use paired indices, preserve speaker gender and do not depend on visual state', () => {
  const greetings = new Set()
  for (let i = 0; i < 8; i++) {
    for (const gender of ['m', 'f']) {
      const line = npcLine('greetings', gender, i)
      assert.equal(line.gender, gender)
      assert.equal(npcLine('greetings', gender, i - 8), line)
      greetings.add(line.text)
    }
  }
  assert.equal(greetings.size, 16)
  for (const event of ['talk','danger','witness','traffic','police','lost']) {
    assert.ok(npcLine(event, 'm', 10).text)
    assert.ok(npcLine(event, 'f', 100).text)
  }
  assert.equal(npcLine('unknown'), null)
})

test('Passengers have six two-part conversations of their own',()=>{
  const replies=new Set()
  for(let i=0;i<6;i++)for(const g of ['m','f']){
    const line=npcLine('commute',g,i)
    assert.equal(line.speaker,g==='m'?'Пассажир':'Пассажирка')
    assert.equal(npcLine('commute',g,i+6),line)
    replies.add(line.text)
  }
  assert.equal(replies.size,12)
})

test('Уличное фото. В каждой паре прохожая просит о снимке, прохожий отвечает',()=>{
  const takes=new Set()
  for(let i=0;i<3;i++)for(const g of ['f','m']){
    const line=npcLine('photoPose',g,i)
    assert.equal(line.speaker,g==='f'?'Прохожая':'Прохожий')
    assert.equal(line,npcLine('photoPose',g,i+3))
    takes.add(line.voice)
  }
  assert.equal(takes.size,6)
})

test('Катамаран. Два голоса приглашают, реагируют на угон и прощаются',()=>{
  const takes=new Set()
  for(const gender of ['m','f'])for(let i=0;i<3;i++){
    const line=npcLine('riverRide',gender,i)
    assert.equal(line.speaker,gender==='m'?'Турист':'Туристка')
    assert.match(line.text,[/справа/i,/руль/i,/Бывай|Спасибо/][i])
    assert.equal(line,npcLine('riverRide',gender,i+3))
    takes.add(line.voice)
  }
  assert.equal(takes.size,6)
})

test('Бригада просит пропустить, обращается к пострадавшему и докладывает о прибытии',()=>{
  const parts=[/Пропустите/,/Я рядом/,/Диспетчер/]
  for(let i=0;i<parts.length;i++){
    const line=npcLine('responder','m',i)
    assert.equal(line.speaker,'Бригада')
    assert.match(line.text,parts[i])
    assert.equal(line,npcLine('responder','m',i+3))
  }
})

test('Passengers respond to crashes, dangerous rides and attempted car theft', () => {
  const replies = new Set()
  for (const event of ['crash','getOut','rideThreat']) {
    for (const gender of ['m','f']) for (const index of [0,1]) {
      const line = npcLine(event, gender, index)
      assert.equal(line.speaker, gender==='m'?'Пассажир':'Пассажирка')
      assert.equal(line.gender, gender)
      assert.equal(npcLine(event, gender, index+2), line)
      replies.add(line.text)
    }
  }
  assert.equal(replies.size, 12)
})

test('Patrol questions, witness responses and chase calls have four independent takes per speaker', () => {
  const texts = new Set()
  for (const event of ['question', 'testimony', 'inspect', 'surrender', 'blockade', 'pursuit']) {
    for (const gender of (event === 'testimony' ? ['m', 'f'] : ['m'])) {
      for (let i=0;i<4;i++) {
        const line = npcLine(event, gender, i)
        const speaker = event !== 'testimony' ? 'Патруль' : gender === 'm' ? 'Прохожий' : 'Прохожая'
        assert.equal(line.speaker, speaker)
        assert.equal(line, npcLine(event, gender, i+4))
        assert.ok(!texts.has(line.text))
        texts.add(line.text)
      }
    }
  }
  assert.equal(texts.size,28)
})

test('Dialogue and street speech are fully voiced with original local MP3 clips', () => {
  const lines = [...streetLines, ...beats.filter(beat => beat.speaker)]
  assert.equal(new Set(lines.map(line => line.voice)).size, lines.length)
  assert.equal(lines.length, 286)
  assert.equal(streetLines.filter(l=>l.speaker==='Соперник').length,24)
  for (const line of lines) {
    assert.match(line.voice, /^voices\/[a-z\d-]+\.mp3$/)
    const clip = readFileSync(new URL('../public/' + line.voice, import.meta.url))
    assert.equal(clip.toString('utf8', 0, 3), 'ID3', line.id)
    assert.ok(clip.length > 2000, line.id)
  }
})

test('Objective locations, entrances and camera targets match the shipped city', () => {
  const world = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
  assert.equal(world.blocked(start.x, start.z, .8), false)
  const doors = []
  let previous = start
  for (const goal of beats.filter(b => b.kind)) {
    const { x, z, kind, id } = goal
    if (kind === 'photo') {
      assert.ok(Number.isFinite(goal.y) && goal.y > 0)
      assert.ok(dist(goal, previous) < goal.radius ||
        [0, 1, 2, 3].some(i => !world.blocked(x + 24 * Math.sin(i * 1.57), z + 24 * Math.cos(i * 1.57), 1)))
    } else {
      assert.equal(world.blocked(x,z,.8), false, id)
      if (kind === 'enter') {
        const d = world.doors.find(d => dist(d, goal) < 3 && d.tenants.some(t => t.name === goal.venue))
        assert.ok(d, id)
        doors.push(d.b.addr)
      }
      if (kind === 'fight') {
        assert.ok(goal.count > 0 && goal.count <= 4)
        assert.equal(world.blocked(x,z,7), false, id)
      }
      if (kind === 'stop' || kind === 'drive') {
        assert.ok(world.nearest(x,z,3), id)
        assert.equal(world.blocked(x,z,2.1), false, id)
      }
      assert.ok(world.path(previous, goal).length, id)
      previous = goal
    }
  }
  assert.deepEqual(doors, ['Ленинский проспект, 49', 'улица Волкова, 166'])
})
