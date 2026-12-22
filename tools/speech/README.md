# Озвучка Red City

Свежие русские реплики собраны из [«Водилы 12»](../../src/story/shifts), [«Горько!»](../../src/story/script.js), [уличных разговоров](../../src/story/street.js), [реплик в помещениях](../../src/indoors/lines.js), [реакций на ограбление](../../src/story/alarm.js) и [двух радиостанций](../../src/story/radio.js). В игру включены готовые монофонические MP3 24 кГц, 56 кбит/с. Синтез и распознавание выполняются офлайн. Клиенту нужны только файлы из public/voices.

## Инструменты

Для повторного синтеза нужны Node.js 22, FFmpeg с libmp3lame и Python 3.12. Рабочий вариант окружения можно подготовить такими командами из корня проекта.

```sh
python3 -m venv /tmp/redcity-audio
. /tmp/redcity-audio/bin/activate
pip install numpy==2.5.5 vosk-tts==0.3.61 tokenizers==0.21.4 piper-tts==1.9.2 onnxruntime==1.32.0 vosk==0.3.45
```

Положите в один каталог следующие общедоступные голосовые модели.

- Подкаталог [vosk-model-tts-ru-0.7-multi](https://alphacephei.com/vosk/models/vosk-model-tts-ru-0.7-multi.zip), распакованный из архива. Пять русских голосов модели [Vosk от Alpha Cephei](https://huggingface.co/alphacep/vosk-tts-ru-multi) используются для Дани, Лиды, Тони, Сони, Вити, Полины, Марата, тёти Зои, ведущих Макса и Веры, сотрудников учреждений и части городских голосов. Модель распространяется под Apache 2.0.
- Файлы denis.onnx, denis.onnx.json, dmitri.onnx и dmitri.onnx.json из каталогов [Denis](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/denis/medium) и [Dmitri](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/dmitri/medium) для Грача, Ротора, Семёна, Кассира, Зубра и уличных реплик. После скачивания уберите из имён префикс ru_RU- и суффикс -medium. В карточках обеих моделей указан корпус OHF-Voice с лицензией CC0. Репозиторий моделей Piper распространяется под MIT.
- Для дополнительной автоматической сверки произношения можно распаковать [vosk-model-small-ru-0.22](https://alphacephei.com/vosk/models/vosk-model-small-ru-0.22.zip). Распознавание не обязательно для генерации.

```sh
node tools/speech/manifest.mjs
python tools/speech/render.py /path/to/voices
python tools/speech/render.py /path/to/voices --match '^d01-l3$' --force
python tools/speech/render.py /path/to/voices --match "^radio-"
python tools/speech/review.py
python tools/speech/review.py --asr /path/to/voices/vosk-model-small-ru-0.22
```

Проверка декодирует все записи, контролирует громкость и длительность. С флагом --asr она выводит коэффициент сходства с автоматической расшифровкой для поиска мест, которые стоит прослушать. Местные имена и разговорная речь часто распознаются неточно. Изменения произношения и обработки звука при неизменном тексте требуют флага --force. Интонация и длительность при повторном синтезе могут немного различаться.
