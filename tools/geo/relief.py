"""Resample Mapzen Terrain Tiles / Skadi (SRTM) to Red City's metric grid.
Usage: python tools/geo/relief.py /path/to/tiles
Dependencies: numpy. Download both files described in docs/relief37.md first.
"""
import base64
import gzip
import hashlib
import json
from pathlib import Path
import sys
import numpy as np

FILES = {
    'N56E047.hgt.gz': 'd0406a935c6c0a0b31a0ffe5f7e36d6184c1aa1bb2016f61ad7d7d2f435e13fb',
    'N56E048.hgt.gz': '1587197f12b566fcea33a5b5968d91866184958bda715a45e8ecc0be2cc4ff00',
}
BASE = Path(__file__).resolve().parents[2]
STEP = 128
X = -16768
Z = -12416
W, H = 275, 198


def source(folder):
    tiles = []
    for name, digest in FILES.items():
        raw = (folder / name).read_bytes()
        if hashlib.sha256(raw).hexdigest() != digest:
            raise ValueError(f'{name} differs from the original survey. Check before updating.')
        samples = np.frombuffer(gzip.decompress(raw), dtype='>i2').reshape((3601, 3601))
        tiles.append(samples[:, :3600])  # drop duplicate at 48E
    return np.hstack(tiles)


def sample(tiles):
    # The game grid and a geographic HGT tile have different cell aspect ratios.
    xx = (47.89 - 47 + (X + np.arange(W)*STEP)/61370)*3600
    zz = (57 - 56.634 + (Z + np.arange(H)*STEP)/111350)*3600
    east, south = np.meshgrid(np.arange(-7, 8), np.arange(-4, 5))
    valid = (east*61370/3600)**2 + (south*111350/3600)**2 < 125**2
    x = np.rint(xx).astype(int)[:, None] + east[valid]
    z = np.rint(zz).astype(int)[:, None, None] + south[valid]
    patch = tiles[z, x]
    if patch.min() < 0 or patch.max() > 300:
        raise ValueError('Missing elevation or incorrect coordinates')
    # A lower quartile rejects spurious ridges over roofs and tree crowns.
    surface = np.percentile(patch, 25, axis=-1)
    # Repeated binomial filter suppresses small discontinuities left by buildings.
    for axis in (0, 1):
        surface = np.apply_along_axis(
            lambda line: np.convolve(np.pad(line, 2, mode='edge'), np.array([1,4,6,4,1])/16, 'valid'),
            axis, surface)
    return surface


def encode(grid):
    # Quarter metres, one signed difference per cell, first value of each row absolute.
    values = np.rint(grid*4).astype('int16')
    differences = np.diff(values, axis=1)
    if np.abs(differences).max() > 127:
        raise ValueError('Difference would overflow')
    streams = np.column_stack((values[:, 0] >> 8, values[:, 0] & 255, differences)).astype(np.uint8)
    return dict(x=X, z=Z, step=STEP, w=W, h=H, rows=base64.b64encode(streams).decode())


if __name__ == '__main__':
    data = sample(source(Path(sys.argv[1])))
    packed = encode(data)
    print(f'{data.min():.2f}..{data.max():.2f} m, max gradient {np.hypot(*np.gradient(data, STEP)).max():.4f}')
    (BASE / 'src/geo/relief-grid.json').write_text(json.dumps(packed, separators=(',', ':'))+'\n')
