# Sidequests - web frontend

A small site that lists and shows the articles in the shorts repositories. Vanilla JavaScript, no build step. Everything is static except one small Vercel function.

## How new articles appear

The README in each article repository is the list. When you add an article there, in a table row or as a list item starting with a link, it shows up here the next time someone loads the page. GitHub caches files for five minutes, so allow for that. This site does not need to be deployed again.

`check.html` finds Markdown files that are missing from a README, and README links to files that do not exist. It skips short pages that say "has moved".

## Running it locally

Use any local server, such as Live Server in VS Code, and open `index.html`. The server must start in this folder, not the one above it. It does not work from `file://`.

Articles have short addresses on Vercel, such as `/js1/Module-4/events`. Local servers use the long form, `/lesson.html?course=js1&path=Module-4/events.md`.

## Hosting on Vercel

Push this folder to a GitHub repository and import it in Vercel. Choose **Other** as the framework preset and leave the build command empty.

## Adding a course

Add an entry in `js/config.js`, and a colour for it in `css/style.css` (look for `[data-course='js1']`). For a sharing card, open `cards/card.html?course=js1` with the new id, and save the 1200 x 630 card in `cards/` as a PNG named after the id, such as `js1.png`.

## Files

| File | Job |
| --- | --- |
| `js/config.js` | Which repositories to show, and in what order |
| `js/github.js` | Addresses and fetching |
| `js/readme.js` | Turns a README into a list of articles |
| `js/markdown.js` | Turns an article into HTML: links, images, note boxes, code colours |
| `js/dom.js` | Small helpers for making elements and links |
| `js/share.js` | The Share button |
| `js/theme.js` | The Auto / Light / Dark choice |
| `js/index.js`, `js/article.js`, `js/check.js` | One per page |
| `lesson.html` | The page every article is shown in |
| `api/lesson.js` | Runs on Vercel. Adds the title, summary and sharing card, so shared links get a preview |
| `vercel.json` | Makes the short article addresses work |
| `package.json` | Tells Vercel that the function uses ES modules. No dependencies |
| `cards/` | Sharing cards, and the page they are made from |

## Third-party files in `vendor/`

- marked 18.4.4 MIT
- dompurify 3.5.2 (MPL-2.0 OR Apache-2.0)
- @highlightjs/cdn-assets 11.13.0 BSD-3-Clause

Fonts: Familjen Grotesk, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono (SIL Open Font License 1.1).
