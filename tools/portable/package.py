"""Package an already built browser client and the local loopback launcher."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

here = Path(__file__).resolve().parent
client = Path(sys.argv[1]).resolve(strict=True)
target = Path(sys.argv[2]).resolve()
for name in ['index.html', 'credits.txt', 'data/world-1.bin', 'cast-1.bin']:
    assert (client / name).is_file()
with ZipFile(target, 'x', compression=ZIP_DEFLATED, compresslevel=6) as archive:
    for name in ['start.py', 'README.txt']:
        archive.write(here / name, name)
    for entry in sorted(client.rglob('*')):
        rel = entry.relative_to(client)
        if entry.is_symlink() or any(name.startswith('.') for name in rel.parts):
            raise ValueError(rel)
        if entry.is_file():
            assert entry.suffix not in {'.map', '.log', '.pem', '.key'}
            archive.write(entry, 'game/' + rel.as_posix())
with ZipFile(target) as archive:
    assert archive.testzip() is None
    print(len(archive.namelist()), 'entries,', target.stat().st_size, 'bytes')
