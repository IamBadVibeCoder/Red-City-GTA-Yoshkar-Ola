"""Start Red City from an extracted release on this computer."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser

root = Path(__file__).resolve().parent / "game"
if not (root / "index.html").is_file():
    sys.exit("Распакуйте архив целиком. Рядом со start.py нужна папка game.")


class GameFiles(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{
        ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2",
        ".mp3": "audio/mpeg", ".bin": "application/octet-stream",
    })

    def log_message(self, fmt, *args):
        pass


address = ("127.0.0.1", 8397)
url = "http://%s:%s/" % address
try:
    httpd = ThreadingHTTPServer(address, partial(GameFiles, directory=str(root)))
except OSError:
    sys.exit("Порт 8397 занят. Проверьте, запущена ли другая копия игры.")
with httpd:
    print("Red City - короли улиц\n" + url + "\nДля остановки нажмите Ctrl+C.", flush=True)
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
