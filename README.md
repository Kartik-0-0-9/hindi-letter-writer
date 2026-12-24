# सरकारी पत्र लेखक (Hindi letter writer)

A free web app that turns a few Hindi answers into an RTI request, a pension letter or a complaint.
No AI, no server, no account, no tracking. A strict security policy in the page blocks all network requests from it.

- `public/`: the finished app. Open `public/index.html` in a browser, or host the folder as it is.
- `src/templates.js`: every question, state rule and letter sentence. Change the Hindi here.
- `src/app.js`, `src/style.css`: how the app works and looks.
- `build.py`: run `python3 build.py` after a change to rebuild `public/`.
- `tests/`: browser tests (need the npm packages `playwright-core` and `@sparticuz/chromium`).

## Putting it online free with GitHub Pages
1. Make a public GitHub repository and upload everything inside `public/`, including `.nojekyll`.
2. In the repository open Settings > Pages, choose "Deploy from a branch", then the main branch and the root folder.
3. The address appears on that page. After the first visit the app also works without internet.

Rules were checked on 22 December 2026. State fees and forms change, so check them again from time to time.
Font: Noto Sans Devanagari, SIL Open Font License (see `public/FONT-LICENSE.txt`).

## Acknowledgement

The code was written with Claude, Anthropic's AI model.
