"""Local game and Studio preview. Run from any directory with Python 3."""

import argparse
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class PreviewServer(ThreadingHTTPServer):
    # Chrome can request the stylesheet and classic scripts in a single burst.
    request_queue_size = 64


class GameFiles(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        # Prevent browsers from serving stale cached JS/CSS/HTML across local dev iterations.
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if path != ROOT and path not in (ROOT / "index.html", ROOT / "studio.html", ROOT / "styles.css"):
            if not path.is_relative_to(ROOT / "src") or path.suffix != ".js":
                self.send_error(404)
                return None
        return super().send_head()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    with PreviewServer(("127.0.0.1", args.port), GameFiles) as server:
        url = f"http://127.0.0.1:{args.port}/"
        print(f"Astral Stick: Apex Brawl is ready at {url}")
        if args.open:
            webbrowser.open(url)
        server.serve_forever()
