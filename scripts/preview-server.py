#!/usr/bin/env python3
"""Local preview server for content/_src that never lets the browser reuse stale files.

Usage: python3 scripts/preview-server.py [port]     (default 8095)
Plain `python3 -m http.server` lets Chrome cache pages and scripts heuristically, which can show an
old page next to a new script (wrong language, missing styles). This server sends no-store.
"""
import http.server, os, sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8095
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', '_src')


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=root, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()


http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
