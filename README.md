# Dileep Kumar · Portfolio

This is the editable portfolio from 20 December 2026, including the new close-up of **Oh my Cinderella!**. The files in `dist/` are both the source you edit and the site you publish. There is no build step, account sign-in, package installation or CDN dependency for the site itself.

## Phone navigation

Hold the phone upright. Swipe up or left on the sky to move forward, swipe down or right to go back, or tap a destination in the menu or the bottom route. Scroll inside a panel to read it. Tap the Writings island or My work for the book and editorials. Both Resume buttons download the PDF.

## Preview on a laptop

Extract the entire ZIP first. Open the folder containing this guide.

- **Windows with Python 3.8+** — Double-click `Start-Windows.cmd` or run `py -3 preview.py`.
- **macOS or Linux with Python 3.8+** — Run `python3 preview.py`.
- **Other local servers** — Serve `dist/` as the web root. For example, open `dist/` in VS Code and use Live Server on `index.html`.

The provided helper opens a browser tab at the local address printed in the terminal, usually `http://127.0.0.1:8000/`. The preview listens only on this computer. Keep the terminal open, save your edits and refresh the browser. Use Ctrl+C to stop. If a browser blocks sound on startup, click once. Opening the HTML through a file URL can block JavaScript modules and the PDF worker.

## Edit the site

| Change | Where to edit |
| --- | --- |
| Homepage name, roles, menu and footer location | `dist/index.html` |
| About, Open to work, project descriptions, My work and Connect | `dist/main.js` · search for `pages`, `content`, `availability` or `contacts` |
| Book title, dedication, quote and cover | Search for `book-preview` in `dist/main.js`. The photo is `dist/assets/oh-my-cinderella-closeup.webp`. |
| Colour, fonts, layout and mobile rules | `dist/style.css` |
| Profile picture and logo | `dist/assets/dileep.webp` and `dist/assets/mark.svg` |
| Day and night backgrounds | `dist/assets/sky.png` and `dist/assets/night.png` |
| Aircraft, bungalow, laboratory, theatre and network hub | `dist/models.js` contains the 3D geometry. |
| Flight path, moon, stars and motion | `dist/flight.js` |
| Lighting and rendering | `dist/engine.js` |
| Theme switch, wind and transition sounds | `dist/main.js` generates audio with Web Audio. |
| Résumé | `dist/assets/Dileep-Resume.pdf`, `dist/assets/resume-page.svg` and the viewer under `dist/resume/` |

**Replacing the résumé** — The Resume buttons download `dist/assets/Dileep-Resume.pdf`. The optional standalone viewer displays one page. Replace both the PDF and the first-page SVG preview so the two always match. For a different page shape, update the aspect ratio in `dist/resume/index.html`. For a multipage document, update `dist/resume/document.js` as well.

**Changing images** — Keep filenames and letter case consistent or update the corresponding paths. If the shape changes, update the image width and height attributes. Back up your original folder before major edits.

## Publish from any static host

1. Choose a static site. If the host asks for a publish or output directory, use `dist`. Leave the build command empty.
2. For manual upload, copy the **contents** of `dist/` to the public web root, preserving subfolders. The web root should contain `index.html`, `main.js`, `assets/`, `resume/` and `vendor/` alongside the other code files.
3. Serve `.js` and `.mjs` as JavaScript and enable directory index pages for `resume/`. The site uses relative URLs and hash navigation. No special route rewrites are needed.
4. Test Home, About, Projects, Writings and Connect. Switch day/night, download the résumé and check the book photo. The email link opens a mail app. GitHub and LinkedIn lead to external sites.

The hosted site stays separate from this folder. A new host has its own visibility settings. Review the résumé, portrait, contact details and book photo before making the site public. The résumé can be retrieved by visitors who can view the site.

## Included resources

- Three.js core, PDF.js and its worker are in `dist/vendor/` with their licenses. Font files and the DM Sans and Barlow license notices are in `dist/assets/`.
- The original Sites configuration is preserved in `.openai/hosting.json` for reference. Its project ID belongs to the original hosted site. Deploy only `dist/` elsewhere.
- The book entry is a cover preview with a dedication. The four project panels are the portfolio demonstrations. A full book PDF and the separate source repositories for those projects were never part of this site.

Source revision `e610dbd5fd7023be7cb859ac632761ab36e76990`.
