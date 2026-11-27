# Games

A collection of browser based tabletop and classic games built with HTML, CSS, and JavaScript. The games run in a modern browser without installation.

## Games

- **AstaChamma** — traditional Indian board game with gavva rolls, safe squares, captures, Knights, and Kings.
- **Snakes & Ladders** — classic 100 square board with local multiplayer and computer play.
- **Tambola** — Housie number caller with number history, voice announcements, themes, sound effects, and saved preferences.
- **Tic-Tac-Toe** — local two player and Minimax AI modes, with optional external AI providers.

## Run locally

Open `index.html` in a browser, or serve this folder with any static file server. The home page links to each game. GitHub Pages hosts the public version at [rachakonda-ravi.github.io/Games](https://rachakonda-ravi.github.io/Games).

## Project layout

```text
Games/
├── .github/workflows/deploy.yml
├── AstaChamma.html                 # Current home page entry
├── AstaChamma/
│   ├── AstaChamma.html             # Modular UI (integration in progress)
│   ├── backend/                    # Browser-side game modules
│   └── frontend/                   # Board and UI styles
├── img/
├── index.html
├── S&L.html
├── Tambola.html
├── TicTacToe.html
└── README.md
```

The root `AstaChamma.html` remains the version linked from the home page. The nested modular page is not yet wired to the checked-in module paths; see `PROJECT_HANDOFF.md` for integration notes.

## Deployment

The GitHub Actions workflow publishes the static files to GitHub Pages when changes are pushed to `main`.

## Tic-Tac-Toe external AI

The local Minimax opponent works without an API key. Optional external providers require a user supplied key. The key is held in page memory and is not written to local storage. Requests go directly from the browser to the selected provider, so use a key intended for browser-side use and review that provider's key restrictions.

## License

No standard open source license is currently included. Ask the repository owner before reusing or redistributing the games.

## Author

Rachakonda Ravi — [GitHub](https://github.com/Rachakonda-Ravi)
