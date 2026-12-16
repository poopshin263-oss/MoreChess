# MoreChess

Learn chess by playing it. MoreChess is a friendly chess site for kids and beginners, written in plain HTML, CSS and JavaScript. There is nothing to install and no build step.

## What's inside

- **Play** three bots, each with his own openings, style and chat: Pokpong (420), Hobbes (700) and Shin (1450).
- **How to play**: the rules, one square at a time.
- **Puzzles** with a story.
- **Openings**: 20 openings and 13 famous variations, each with a short animated film, a lesson and a practice mode, plus 98 variations in all. The Hobbes Gambit unlocks after your first win over Hobbes.
- **Analysis**: load or set up a game and see every move rated Brilliant, Great, Mistake or Blunder by Stockfish.
- Light and dark themes, sound, premoves, arrows and board marks.

## Run it

Serve the folder with any static file server. The repository comes with a small one that never caches, so edits show on reload (needs Python 3):

```
python tests/serve.py 8364
```

Then open http://127.0.0.1:8364 in a browser.

## Tests

The test pages are in `tests/`. With the server running, open one in a browser and it runs by itself:

| Page | What it checks |
| --- | --- |
| `tests/rules.html` | The rules of chess, and the bots' openings and tactics |
| `tests/brill.html` | When a move counts as Brilliant or Great |
| `tests/content.html` | Openings, lessons, puzzles and the films |
| `tests/ui.html` | The whole interface (takes about ten minutes) |
| `tests/vrate.html` | That the films and the move ratings agree |

`tests/shin.html` is not a pass-or-fail test but a measuring tool: Shin as he is now and as he was in version 12 (`tests/engine-v12.js`) play the same games, and it counts his gifts, Brilliant moves, mistakes, queen trades and more. Its `judge()` loads Stockfish 10 from jsDelivr.

## Layout

- `index.html`: the page
- `css/`: the look, one file per part
- `js/`: the code, one file per part. Some to start with: `chess.js` (the rules), `engine.js` (the bots), `classify.js` (move ratings), `lines.js` (openings and variations), `special.js` and `video.js` (the films)
- `tests/`: the test pages and the preview server

## Credits

- Moves are judged by [Stockfish](https://stockfishchess.org/), free software under the GPL 3 license, through [stockfish.js](https://github.com/nmrugg/stockfish.js). It loads from a public library the first time it is needed and is not part of this repository.
- Fonts: Gabarito, Lexend and Outfit from Google Fonts.
- Pieces, characters, stories, pictures and sounds were made for MoreChess.
