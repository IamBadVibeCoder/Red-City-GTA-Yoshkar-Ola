import {lessons} from '../../src/story/instructor.js'
import {stopAudio} from './stops.mjs'
import {railLines} from '../../src/story/railway.js'
import {ticketLines} from '../../src/story/train-ticket.js'
import {stationLines} from '../../src/story/station.js'
import { directions } from '../../src/story/directions.js'
import { meterLines } from '../../src/story/meter.js'
import { alarmLines } from '../../src/story/alarm.js'
import { radioLines } from '../../src/story/radio.js'
import { indoorLines } from '../../src/indoors/lines.js'
import { driverBeats } from '../../src/story/driver.js'
import { streetLines } from '../../src/story/street.js'
import { chapters } from '../../src/story/script.js'

const lines = chapters.flatMap(chapter => chapter.beats.filter(beat => beat.speaker))
console.log(JSON.stringify([...lessons, ...railLines, ...ticketLines, ...stationLines, ...stopAudio, ...Object.values(directions), ...meterLines, ...alarmLines, ...radioLines, ...indoorLines, ...streetLines, ...lines, ...driverBeats.filter(beat=>beat.speaker)]))
