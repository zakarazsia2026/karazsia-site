# Zachary Karazsia — Academic Website

A static site: no build step, no dependencies (fonts load from Google Fonts).

## Files
- `index.html`  — all content. Search for text in [brackets] and replace it.
- `styles.css`  — design (colors/fonts are variables at the top).
- `script.js`   — theme toggle, filters, hex-grid animation.
- `assets/`     — put `portrait.jpg`, `Karazsia_CV.pdf`, `Teaching_Statement.pdf`, rules PDFs here.

## Preview locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder.

## Put it on your personal website
Upload the **contents** of this folder (not the folder itself) to your host's web root
(`public_html/`, `www/`, or similar) via the host's file manager or FTP/SFTP.
Free options: GitHub Pages, Netlify (drag-and-drop the folder), Cloudflare Pages.
If it's a subfolder (e.g. yoursite.com/academic), everything still works — all paths are relative.

## Editing tips
- Pages are `<section class="view" id="v-NAME">` blocks in `index.html`, reached by `#NAME`. Add a publication by copying a `<li class="pub">` block.
- Put a home-page cover photo at `assets/cover.jpg` (it appears behind the name).
- Add a wargame: copy an `<article class="game">` block.
- Change accent color: edit `--accent` and `--accent-2` in `styles.css`.

