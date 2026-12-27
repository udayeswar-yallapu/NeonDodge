# Neon Dodge — Static Arcade Game

A responsive, single-player arcade survival game built with plain HTML, CSS and JavaScript.

## Run locally
Open `index.html` in a modern browser. No build step or dependencies are required.

## Controls
- **← / →** or **A / D**: move
- **P**: pause / resume
- **Mobile**: drag your ship across the game area
- **Enter**: start or replay

## Deploy to GitHub Pages
1. Create a new GitHub repository, for example `neon-dodge`.
2. Upload `index.html`, `style.css`, `game.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/ (root)**, then save.
6. Wait for GitHub Pages to publish your site. Your game URL will look like:
   `https://YOUR-USERNAME.github.io/neon-dodge/`

## Customize
- Change colors in `:root` in `style.css`.
- Adjust movement speed and obstacle difficulty in `game.js`.
- The best score is stored locally in the player's browser using `localStorage`.

No server, API keys, database, or framework required.
