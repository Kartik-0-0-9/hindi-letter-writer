#!/usr/bin/env python3
"""Builds public/ (the real app, ready to host) and preview/ (private test page). Run: python3 build.py"""
import base64, hashlib, pathlib, shutil
R = pathlib.Path(__file__).resolve().parent; S = R / "src"
rd = lambda n: (S / n).read_text(encoding="utf-8")
RANGE = {"devanagari": "U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF",
         "latin": "U+0000-00FF,U+2000-200B,U+200E-206F,U+20AC,U+2212"}
fonts = "/* Noto Sans Devanagari, (c) The Noto Project Authors, SIL Open Font License 1.1 */\n" + "\n".join(
    '@font-face{font-family:"Noto Sans Devanagari";font-weight:%d;font-display:swap;unicode-range:%s;src:url(data:font/woff2;base64,%s) format("woff2")}'
    % (w, RANGE[s], base64.b64encode((S / "fonts" / f"noto-sans-devanagari-{s}-{w}-normal.woff2").read_bytes()).decode())
    for s in RANGE for w in (400, 700))
TITLE = "<title>सरकारी पत्र लेखक</title>\n"
# The security policy below blocks every network request, so answers cannot leave the page by themselves.
PUBLIC_HEAD = TITLE + '''<meta name="description" content="कुछ आसान सवालों के जवाब दें और आरटीआई, पेंशन या शिकायत का पत्र मुफ़्त बनाएँ।">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'self'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="theme-color" content="#17529c">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'''
PREVIEW_HEAD = TITLE + '''<meta name="claude:search" content="A Hindi letter writer. A person answers simple questions one screen at a time and gets a ready letter: an RTI request, a pension follow-up or a complaint to a government office. Large text, three big coloured buttons, and a white letter page at the end. Also called a form filler or letter generator.">'''
def page(head, preview):
    h = rd("shell.html")
    for k, v in {"HEAD": head, "FONTS": fonts, "CSS": rd("style.css"), "PREVIEW": "true" if preview else "false", "TEMPLATES": rd("templates.js"), "APP": rd("app.js")}.items():
        h = h.replace("{{" + k + "}}", v)
    return h
for d in ("public", "preview"): (R / d).mkdir(exist_ok=True)
html = page(PUBLIC_HEAD, False)
(R / "public/index.html").write_text(html, encoding="utf-8")
(R / "preview/index.html").write_text(page(PREVIEW_HEAD, True), encoding="utf-8")
ver = hashlib.sha256(html.encode()).hexdigest()[:12]
(R / "public/sw.js").write_text(rd("sw.js").replace("{{VER}}", ver), encoding="utf-8")
for n in ("manifest.webmanifest", "icon-192.png", "icon-512.png"): shutil.copyfile(S / n, R / "public" / n)
shutil.copyfile(S / "fonts/OFL-LICENSE.txt", R / "public/FONT-LICENSE.txt")
(R / "public/.nojekyll").write_text("")
print("built", ver, len(html) // 1024, "KB")
