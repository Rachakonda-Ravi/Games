# Ravi’s Games

A small collection of browser games built with HTML, CSS, and vanilla JavaScript. Each game runs in the browser without a package install or application server. The source is designed for local play; no shared online multiplayer service is included.

**Play:** [Ravi’s Games on GitHub Pages](https://rachakonda-ravi.github.io/Games/)

**Source:** [Rachakonda-Ravi/Games](https://github.com/Rachakonda-Ravi/Games)

## Games

| Game | Open from the home page | What it includes |
| --- | --- | --- |
| AstaChamma | **Asta-Chamma** | Gavva rolls, Knights and a King, 2–4 player setup with supported human/local AI combinations, display customization, and a central Core. |
| Snakes & Ladders | **Snakes & Ladders** | 1–100 board, local multiplayer or a computer opponent, configurable randomized snakes and ladders, themes, sound settings, and exact-100 victory. |
| Tambola (Bingo) | **Tambola (Bingo)** | A 1–90 number caller with no-repeat draws, called-number history, voice announcements, sound effects, themes, and saved game/preferences. It is a caller; players use their own tickets. |
| Tic-Tac-Toe | **TicTacToe** | Two-player local play or an offline Minimax opponent, score and round tracking, themes, sound, animations, and round settings. |

### AstaChamma

The root `AstaChamma.html` is the setup and rules page. Choose 2–4 players and one of the supported modes: 2 players (H-H or H-A), 3 players (H-H-H, H-H-A, or H-A-A), and 4 players (H-H-H-H, H-H-H-A, H-H-A-A, or H-A-A-A). `H` means human; `A` means the built-in local AI. The setup also lets players choose Ember, Ivory, or Jade styling, piece size, and board animation preference. These choices are passed through session storage to `AstaChamma/AstaChamma.html`, which is the gameplay screen; starting a new game returns to setup.

The game implementation uses a modular browser engine. Its code covers the 24-space outer route, center Core, three Knights and one King per player, gavva rolls, safe positions, type-matched captures, bonus rolls, Core entry, and turn movement assignment. The agreed rules also include an 8-triggered extra roll, 32-point turn limit, Teen Tigada cancellation, indivisible rolls, the no-waste rule, even-roll King movement, and a capture requirement before Core entry. Engine schema and state-transition verification is complete, including entry, movement, winning, cancellation, and restoration of a saved position. A live restored match was also completed on GitHub Pages.

The nested page loads `state.js`, `coins.js`, `gameplay.js`, `rules.js`, and `core.js`. The older duplicate `actions.js` and `turn.js` modules were removed because they were not loaded and their responsibilities are implemented by `core.js`.

### Snakes & Ladders

Play locally with other people or against the built-in computer player. The board uses numbered squares 1–100. Game setup includes player and snake/ladder configuration; the page protects squares 1 and 100 and prevents endpoint reuse when generating snakes and ladders. Reaching 100 requires an exact roll. Themes, sound settings, and other preferences are saved in the browser.

### Tambola

Draw numbers from 1 to 90 without repeats, review the called-number grid and recent calls, and reset the caller when starting another game. Optional browser speech announces calls when supported and enabled. The page also provides themes, animation preferences, and sound effects. It does not generate Tambola tickets or adjudicate claims.

### Tic-Tac-Toe

Choose local two-player mode or play against the built-in Minimax AI. The page tracks scores, rounds, and draws; highlights winning lines; and offers themes, sound, animation, starter, and auto-reset settings. No remote AI provider or API key is used.

## Run locally

You can open `index.html` directly in a modern browser. Serving the folder over HTTP is recommended, especially for consistent storage and browser behavior:

```sh
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Python is only used to serve the static files; the games themselves run in the browser.

## Project structure

```text
Games/
├── .github/
│   └── workflows/deploy.yml       # Validate local page assets and deploy Pages
├── AstaChamma.html                # AstaChamma seat setup and rules popup
├── AstaChamma/
│   ├── AstaChamma.html            # AstaChamma board, UI, and local AI flow
│   ├── backend/
│   │   ├── state.js               # Player and piece state
│   │   ├── coins.js               # Gavva results
│   │   ├── gameplay.js             # Board routes and coordinates
│   │   ├── rules.js                # Rule and move validation
│   │   └── core.js                 # Loaded game engine/controller
│   └── frontend/
│       ├── board.css
│       └── ui.css
├── img/                            # Shared image assets
├── index.html                      # Home page and theme toggle
├── LICENSE
├── S&L.html                        # Snakes & Ladders
├── Tambola.html                    # Tambola caller
├── TicTacToe.html                  # Tic-Tac-Toe
└── README.md
```

Most games are self-contained HTML pages. AstaChamma is the exception: its nested page loads the engine scripts and styles from neighboring files. Keep those relative paths intact when moving or renaming files.

## Browser storage and capabilities

- Theme and game preferences, scores, or active caller state are stored in browser storage where the game implements persistence. AstaChamma uses session storage to hand setup choices to its game page.
- Storage is local to the browser and device. Clearing site data may reset saved progress or preferences.
- Tambola voice announcements use the browser’s Web Speech API and depend on available voices and browser support. Speech is optional.
- Sound effects use browser audio capabilities. Browsers may require a user interaction before audio can start.
- Multiplayer is local to the same device/browser session. Online rooms, invites, matchmaking, synchronization, and chat are future work, not current features.

### Planned private online multiplayer

The agreed design is an invite-code room. A host creates a game and shares its code; other players select Connect and enter it. Keep GitHub Pages for the frontend and evaluate Cloudflare Workers with D1 for room state and move validation. No public matchmaking, chat, or WebSockets are planned.

Use a 15-second human move deadline and poll room state every 16 seconds to reduce requests. After the server deadline, a connected client can trigger the game’s existing local AI to choose a legal fallback move. The backend must validate the move and atomically reject stale or duplicate submissions. Human moves submitted after the deadline are rejected. Polling can delay updates, and fallback requires a connected client. This is a design for later implementation; online play is not available yet.

## Deployment

GitHub Actions publishes the static project to GitHub Pages when code is pushed to `main`. The workflow can also be started manually from the repository’s **Actions** tab. It checks local page assets, packages the repository, and deploys the artifact. No build or dependency installation is needed.

For deployment, the repository’s Pages publishing source must be **GitHub Actions**. The workflow needs permission to read the Actions artifact and publish to Pages. Check the latest **Deploy to GitHub Pages** run in Actions; the live site only reflects a change after a successful deployment.

## Development notes

- Keep game pages usable without a backend and avoid putting secrets in HTML or JavaScript.
- Test changes both by opening the affected page and by checking links/assets from the home page.
- For AstaChamma rule changes, update the engine and verify the UI passes the selected rolls and player count correctly.
- The repository includes AstaChamma engine tests covering schema/state transitions. The GitHub Pages workflow validates local file references and deployment. It does not run browser automation for every game.

## License and assets

Original project source code is offered under the MIT License; see [`LICENSE`](LICENSE). The repository does not record the provenance or separate licensing terms for the images in `img/`. The MIT grant should not be assumed to cover assets whose rights are not held by the project author.

## Author

Rachakonda Ravi — [GitHub](https://github.com/Rachakonda-Ravi)
