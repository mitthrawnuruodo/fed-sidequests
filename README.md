# Extra lessons - web frontend

A small static site that lists and shows the articles in the shorts repositories. Vanilla JavaScript, no build step.

## How new articles appear

The README in each article repository is the list. When you add an article there, in a table row or as a list item starting with a link, it shows up here the next time someone loads the page. GitHub caches files for five minutes, so allow for that. This site does not need to be deployed again.

`check.html` finds Markdown files that are missing from a README, and README links to files that do not exist. It skips short pages that say "has moved".

## Running it locally

Use any local server, such as Live Server in VS Code, and open `index.html`. It does not work from `file://`.

## Hosting on Vercel

Push this folder to a GitHub repository and import it in Vercel. Choose **Other** as the framework preset and leave the build command empty.

## Adding a course

Add an entry in `js/config.js`, and a colour for it in `css/style.css` (look for `[data-course='js1']`).

## Files

| File | Job |
| --- | --- |
| `js/config.js` | Which repositories to show, and in what order |
| `js/github.js` | Addresses and fetching |
| `js/readme.js` | Turns a README into a list of articles |
| `js/markdown.js` | Turns an article into HTML: links, images, note boxes, code colours |
| `js/index.js`, `js/article.js`, `js/check.js` | One per page |

## Third-party files in `vendor/`

- marked 18.4.4 MIT
- dompurify 3.5.2 (MPL-2.0 OR Apache-2.0)
- @highlightjs/cdn-assets 11.13.0 BSD-3-Clause

Fonts: Familjen Grotesk, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono (SIL Open Font License 1.1).
