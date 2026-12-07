# cheepurupalli

Bhanu Cheepurupalli's portfolio site: plain HTML, CSS and JavaScript, served by GitHub Pages at
`https://bhanurl.github.io/cheepurupalli/`. No build step: edit a file, commit, and it's live.

## Pages
| Path | Page |
|---|---|
| `index.html` | Intro: Hi!, the flock, the guide, contact links |
| `portfolio/` | Written work with context |
| `gallery/` | Wordless vertical scroll; every piece has a museum label behind its + |
| `updates/` | Monthly "what I'm up to now" |
| `about/` | About me + how to reach me |
| `contact/` | Email, LinkedIn, Book a call, Ask for my CV |
| `lab/` | Vibe-coded research tools (empty for now: the horse is "being built") |
| `404.html` | The missing page. It uses full `/cheepurupalli/...` paths because GitHub serves it at any missing address. |

## Everyday edits
- **A new month in Updates:** in `updates/index.html`, copy the `<section class="updates">` block, put it on top, and change the month and the text. Once there are two months, add a "Previously" list.
- **A gallery piece:** add a `.webp` to `assets/img/gallery/` (about 1400px wide), then copy one `<figure class="piece">` in `gallery/index.html`. Write real `alt` text and fill in its label lines. Give each label a new `id` (`lab-13`, `lab-14`, ...) and match it in the button's `aria-controls`.
- **A portfolio entry:** copy one `<article class="entry">` in `portfolio/index.html`.
- **The first LAB card:** follow the LabCard component in the design system (thumbnail, tags, status stamp, title, two lines, month, Build log). Then remove `(SOON)` and the arrow from the guide in `index.html`.
- **A custom domain later:** add a `CNAME` file, then change `/cheepurupalli/` to `/` in `404.html`.

## How it's built
- `assets/css/site.css` holds every colour, size and layout rule, from the design system's tokens.
- `assets/js/site.js` runs all the motion: the flock, the crossing bird, the guide bird, the three-horse gallop on arrival (3s) and between pages (0.5s), the museum labels, and Pause motion. Everything stops for visitors who've turned on reduced motion.
- `assets/js/glitch.js` draws the glitching horse on LAB ("being built") and 404 ("missing").
- **Fonts** are self-hosted (Poppins, Open Sans, Courier Prime; SIL Open Font License, see `assets/fonts/`), so nothing loads from Google.
- **The Hi! lettering** is an image traced from a Canva design set in Hitchcut, a paid font. Never load Hitchcut as a web font.
