"""Local preview for Dileep's static portfolio. Uses only Python 3's standard library."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser

SITE = Path(__file__).resolve().parent / "dist"


class PreviewHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "text/javascript",
        ".js": "text/javascript",
        ".css": "text/css",
        ".webp": "image/webp",
        ".woff": "font/woff",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
        ".pdf": "application/pdf",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404, "No index page here")


def main():
    if not (SITE / "index.html").is_file():
        sys.exit("Extract the full ZIP first. Keep dist beside preview.py.")
    handler = partial(PreviewHandler, directory=str(SITE))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8000), handler)
    except OSError:
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    with server:
        address = f"http://127.0.0.1:{server.server_port}/"
        print("Open", address, flush=True)
        print("Save your edits and refresh the page. Press Ctrl+C here to stop.")
        if "--no-browser" not in sys.argv:
            try:
                webbrowser.open_new_tab(address)
            except webbrowser.Error:
                pass
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("Preview closed.")


if __name__ == "__main__":
    main()
