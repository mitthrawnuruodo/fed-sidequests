# Extra lessons - notes for Claude Code

A static site that lists and shows Lasse's optional articles for Noroff front-end students. The articles live in three other GitHub repositories. This repository only holds the frontend. See `README.md` for the file overview, local running and hosting.

## Rules for the code

- Vanilla JavaScript (ES modules), HTML and CSS. No JS frameworks.
- No build step and no runtime package manager. Third-party code is copied into `vendor/`; do not edit it by hand.
- British English in text and comments.
- Plain ASCII punctuation: normal hyphens, straight quotes. No em dashes, icons or emoticons.
- If something is unclear, ask instead of guessing.

## How it works

- The README in each article repository is the list. `js/readme.js` reads its tables, and list items that start with a link. Do not add a second list of articles here.
- READMEs and articles are fetched in the browser from raw.githubusercontent.com on each page load, with a cache of about five minutes. New articles need no redeploy.
- An article that is not in the README is not listed. This is deliberate: it lets drafts be pushed.
- Course order is Portfolio 1, JavaScript 1, JavaScript 2, Portfolio 2, set by the order in `js/config.js`.
- Portfolio 1 and 2 are separate courses sharing one repository. `skip` in the config leaves out the other course's heading. Anything else in that README shows in both.
- Pages are ordinary page loads, such as `article.html?course=js1&path=Module-4/events.md`. There is no client-side router, so `#heading` links work as usual.
- Links that leave the site open in a new tab, through `openInNewTab()` in `js/dom.js`. Links between articles stay in the same tab.

## Take care with

- `rawUrl()` in `js/github.js` refuses paths that leave the course repository. Keep that check, or a crafted link could show someone else's file on this site.
- All Markdown goes through DOMPurify in `js/markdown.js` before it reaches the page.
- `slugify()` follows GitHub's heading rules, so the same links work on GitHub and here.
- The colours are muted on purpose, based on the Pantone palette "A Place in Space". Each course has a `--field` in `css/style.css`. A field that is dark in light mode also needs its own `--on-field` text colour. Keep text contrast at 4.5:1 or more.
- Code colouring matters. After changing colours, check JS, TS, HTML and CSS snippets in both light and dark mode.
- Only `check.html` uses api.github.com, which allows 60 calls an hour per IP address without a login. Keep the student pages off that API.

## Status

- Tested in Chrome with local copies of the repositories: every listed article opens, and links between them work.
- Live at https://fed-sidequests.vercel.app, deployed from this repository. The lists, articles from each course and `check.html` were checked there on 26 December 2026.
- There are no automated tests in this repository.

## Undecided - ask Lasse first

- The name "Extra lessons" is a suggestion.
- Code blocks have no copy button, because the JavaScript 1 README asks students to type the code. Lasse has not confirmed this choice.
- Search covers titles, summaries and lesson numbers, not article text.
