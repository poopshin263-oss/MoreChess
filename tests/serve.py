"""Local preview server for MoreChess. Never caches, so edits show on reload."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


HOSTED = ("default-src 'none'; script-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; "
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; "
          "img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:")


class NoCache(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        path = getattr(self, "path", "")
        if "hosted" in path:  # ?hosted: the limits a published page has
            self.send_header("Content-Security-Policy", HOSTED)
        elif "alone" in path:  # ?alone: no background workers at all, so no Stockfish either
            self.send_header("Content-Security-Policy", "worker-src 'none'")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8364
root = Path(__file__).resolve().parent.parent
ThreadingHTTPServer(("127.0.0.1", port), partial(NoCache, directory=str(root))).serve_forever()
