# Karl D. Carpentero — Portfolio

A responsive CV portfolio with a stormy rain and lightning backdrop, built with HTML, CSS, and vanilla JavaScript. The Snake and calculator demos run in the browser. There is no build step or package installation.

## Preview locally

Open `index.html` in a browser, or serve this folder with any static file server.

## Publish with GitHub Pages

The site files are at the repository root, so GitHub Pages can publish them directly:

1. Open the repository’s **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the `main` branch and the `/(root)` folder, then save.

GitHub Pages will publish the portfolio after its deployment finishes.

## Game controls

- Use the arrow keys or `W`, `A`, `S`, and `D` to steer.
- Press `Space` to pause or resume and `R` to restart while the game has focus.
- On touch screens, swipe on the board or use the direction pad.
- The snake grows when it eats an apple. Hitting a wall or itself ends the game.

## Update the portfolio

- Edit `index.html` to update your introduction, skills, education, email address, and project details.
- Replace `K.png` with a portrait you want to publish, keeping the same filename or updating its `src` in `index.html`.
- The portrait is softly blended into the dark background with CSS; adjust `.portrait-card img` in `style.css` if you use a different photo.
- The rain and lightning effects respect the visitor’s reduced-motion preference.
- Change the colors, layout, and motion in `style.css`.
- The best Snake score is saved in the visitor’s browser when local storage is available.
