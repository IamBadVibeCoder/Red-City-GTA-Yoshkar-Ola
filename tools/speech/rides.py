"""Generate and validate the optional taxi chats. Only touches files for rides."""
import argparse
import difflib
import json
from pathlib import Path
import re
import subprocess as sp
from tempfile import TemporaryDirectory

import numpy as np

from render import CAST, WORDS, PROJECT, generate
from review import normalized

# Independent voice mixtures for casual riders. The five original voices
# remain unmodified. Columns 0,1,2 are female and 3,4 male in Vosk RU 0.7.
PASSENGERS = {
    'Миша': ([0, 0, 0, .28, .72], 1.095, 1.92),
    'Слава': ([0, 0, 0, .81, .19], 1.024, .17),
    'Валерий': ([0, 0, 0, .51, .49], .977, -2.35),
    'Илья': ([0, 0, 0, .76, .24], 1.092, -.88),
    'Зина': ([.81, .10, .09, 0, 0], 1.02, -1.32),
    'Ася': ([.09, .69, .22, 0, 0], 1.12, .78),
    'Марина': ([.26, .07, .67, 0, 0], 1.038, -.64),
    'Валя': ([.26, .48, .26, 0, 0], 1.065, .22),
    'Механик': ([0, 0, 0, .66, .34], 1.066, -1.5),
    'Свидетельница': ([.46, .32, .22, 0, 0], 1.033, .52),
    'Свидетель': ([0, 0, 0, .49, .51], 1.08, .95),
    'Ревизор': ([0, 0, 0, .41, .59], .938, -1.76),
    'Кондуктор': ([.62, .08, .3, 0, 0], .987, -.52),
    'Пассажир': ([0, 0, 0, .33, .67], 1.068, 1.65),
    'Водитель': ([0, 0, 0, .53, .47], 1.009, -1.72),
    'Распорядитель': ([0, 0, 0, .72, .28], 1.12, .27),
}
WORDS.update({
    'Кокшаге': 'Кокша́ге', 'Медведева': 'Медве́дева', 'Йошка': 'Йо́шка',
    'начальника': 'нача́льника', 'граблями': 'гра́блями', 'слышимость': 'слы́шимость',
    'Кокшагу': 'Кокша́гу', 'Медведеве': 'Медве́деве',
    'Лебедева': 'Ле́бедева', 'Семёном': 'Семёном', 'счастливые': 'счастли́вые',
    'Тонь': 'То́нь', 'Соне': 'Со́не', 'Казани': 'Каза́ни', 'Садовой': 'Садо́вой',
    'обернулась': 'оберну́лась', 'универа': 'униве́ра', 'салоне': 'сало́не',
})


def manifest():
    source = "import {rideLines} from './src/story/rides.js';import {cabLines} from './src/story/cab-stories.js';console.log(JSON.stringify(Object.values({...rideLines,...cabLines}).flat()))"
    return json.loads(sp.check_output(['node', '--input-type=module', '-e', source], cwd=PROJECT))


def passenger_model(root, output):
    import onnx
    from onnx import numpy_helper
    name = 'vosk-model-tts-ru-0.7-multi'
    source, target = root/name, output/name
    target.mkdir()
    model = onnx.load(source/'model.onnx')
    table = next(x for x in model.graph.initializer if x.name == 'emb_g.weight')
    rows = numpy_helper.to_array(table)
    if rows.shape != (5, 256):
        raise ValueError(f'Unexpected voice table in {source}')
    for index, (role, (_, speed, pitch)) in enumerate(PASSENGERS.items(), len(rows)):
        CAST[role] = (index, speed, pitch)
    levels = np.array([weights for weights, _, _ in PASSENGERS.values()], dtype=rows.dtype)
    new = np.concatenate((rows, levels @ rows))
    table.CopyFrom(numpy_helper.from_array(new, table.name))
    onnx.save(model, target/'model.onnx')
    config = json.loads((source/'config.json').read_text())
    config['num_speakers'] = len(new)
    (target/'config.json').write_text(json.dumps(config))
    (target/'dictionary').symlink_to((source/'dictionary').resolve())
    for file in root.glob('*.onnx*'):
        (output/file.name).symlink_to(file.resolve())


def generate_rides(lines, args):
    with TemporaryDirectory() as work:
        models = Path(work)
        passenger_model(args.models, models)
        for line in lines:
            if not re.search(args.match, line['id']):
                continue
            path = PROJECT/'public'/line['voice']
            if path.exists() and not args.force:
                continue
            path.parent.mkdir(exist_ok=True, parents=True)
            print(line['id'], line['speaker'], line['text'], flush=True)
            if line['speaker'] == 'Грач':
                speed = {'ride-d23-g5-0': .95, 'ride-d23-g5-2': .929}.get(line['id'], 1.044)
                CAST['Грач'] = ('dmitri', speed, -1.6)
            generate(line, models, path)


def verify(lines, args):
    if args.asr:
        from vosk import Model, KaldiRecognizer, SetLogLevel
        SetLogLevel(-1)
        model = Model(str(args.asr))
    durations = {}
    for line in lines:
        path = PROJECT/'public'/line['voice']
        pcm = sp.check_output(['ffmpeg', '-xerror', '-loglevel', 'error', '-threads', '1',
                               '-i', path, '-ar', '16000', '-f', 's16le', 'pipe:1'])
        audio = np.frombuffer(pcm, '<i2').astype('f') / 32768
        if len(audio) < 4000 or np.mean(audio ** 2) < 1e-5 or abs(audio).max() >= 1:
            raise ValueError(f'Check level and duration of {path.name}')
        duration = round(len(audio)/16000, 3)
        durations[line['voice']] = duration
        if args.check and duration != line['duration']:
            raise ValueError(f'Stale duration for {path.name}')
        if args.asr:
            rec = KaldiRecognizer(model, 16000)
            rec.AcceptWaveform(pcm)
            guess = json.loads(rec.FinalResult())['text']
            score = difflib.SequenceMatcher(None, normalized(line['text']), normalized(guess)).ratio()
            print(f'{score:.3f} {line["id"]} {duration:.3f} {line["text"]} | {guess}', flush=True)
    if not args.check:
        source = '// Generated from the decoded audio by tools/speech/rides.py. Values are in seconds.\n'
        source += 'export const rideLengths=' + json.dumps(durations, indent=2) + '\n'
        (PROJECT/'src/story/ride-lengths.js').write_text(source)
    lengths = list(durations.values())
    print(f'{len(lengths)} clips, total {sum(lengths):.1f}s, range {min(lengths):.1f}–{max(lengths):.1f}s')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path)
    parser.add_argument('--match', default='.')
    parser.add_argument('--force', action='store_true')
    parser.add_argument('--check', action='store_true', help='Validate all existing files without writing')
    parser.add_argument('--asr', type=Path)
    params = parser.parse_args()
    clips = manifest()
    if not params.check:
        generate_rides(clips, params)
    verify(clips, params)
