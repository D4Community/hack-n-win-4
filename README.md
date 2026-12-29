<img src="assets/icon.svg" width="64" height="64" alt="">

# Hack N Win 4.0 teaser

Live at https://d4community.github.io/hack-n-win-4/, served by GitHub Pages from `main`.

A 12-second intro video plays first, then hands off to a looping background behind the title.

To publish, copy `index.html`, `style.css`, `reveal.js` and the `assets` directory into the same directory on a static host. All paths are relative, so a subdirectory such as `/hack-n-win/` works. There is no build step.

- Browsers only autoplay silent video, so sound is off until a visitor turns it on.
- Desktop, tablet and phone each get their own video crop (`wide`, `square`, `tall`).
- Visitors who prefer reduced motion, or whose browser blocks video, see a still image and the title.

The link preview tags in `index.html` contain the full site address. Update them if the page moves to another domain.
