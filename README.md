# Ravi’s Games

[Play on GitHub Pages](https://rachakonda-ravi.github.io/Games/) · [Source](https://github.com/Rachakonda-Ravi/Games)

Five browser games for local play. Choose a card on the homepage and use the light or dark theme switch to change the collection’s appearance.

| Game | How to play |
| --- | --- |
| [Business Game](BusinessGame.html) | Buy cities, collect rent, develop properties and trade with other players. Each player can hold up to three active mortgages. Choose 2–4 seats, adjust house rules or resume a saved game. |
| [AstaChamma](AstaChamma.html) | Cast the gavva and guide three Knights and a King to the Core. Choose 2–4 players with local computer opponents available. |
| [Snakes & Ladders](S&L.html) | Race to exactly 100 on a randomized board with friends or a computer opponent. |
| [Tambola](Tambola.html) | Draw numbers from 1 to 90 without repeats. Follow the history or enable voice announcements in supported browsers. Players supply their own tickets. |
| [Tic-Tac-Toe](TicTacToe.html) | Play a friend or the local Minimax opponent and track scores across rounds. |

On the Business Game and AstaChamma boards, hover over or tap the top handle to reveal the menu. Pin it to keep controls visible or use full-page mode to give the board more space.

## Run locally

Serve the repository root over HTTP so the browser can load JavaScript modules. With Python 3 installed, run this command from the project folder.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the homepage](http://127.0.0.1:8000/). The games run in the browser without a build step or package installation. Saves and preferences stay in browser storage for the current site and browser profile. Clearing site data can erase them.

## Files and deployment

Keep the homepage, game pages, shared `games.css` and `img/` icons together. The two setup pages load their boards and supporting files from `BusinessGame/` and `AstaChamma/`. Both games run their rules and computer players in the browser. Business Game uses the two PNG sheets in `BusinessGame/assets/` for deed illustrations.

The [Git allowlist](.gitignore) includes runtime files, this guide, the license and the [Pages workflow](.github/workflows/deploy.yml). Add any new runtime dependency explicitly and check its path and capitalization in a clean checkout. Keep original artwork, previews, tests, local tools and backups outside the release. A push to `main` triggers local asset validation and GitHub Pages deployment.

## License and assets

Original project source code is available under the [MIT License](LICENSE). Image rights may differ. Check permissions before reusing artwork separately.

Rachakonda Ravi · [GitHub](https://github.com/Rachakonda-Ravi)
