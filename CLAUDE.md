# Sidequests - notes for Claude Code

A small site, static apart from one function, that lists and shows Lasse's optional articles for Noroff front-end students. The articles live in three other GitHub repositories. This repository only holds the frontend. See `README.md` for the file overview, local running and hosting.

## Rules for the code

- Vanilla JavaScript (ES modules), HTML and CSS. No JS frameworks.
- No build step and no runtime package manager. `package.json` only tells Vercel that the function uses ES modules; it has no dependencies. Third-party code is copied into `vendor/`; do not edit it by hand.
- British English in text and comments.
- Plain ASCII punctuation: normal hyphens, straight quotes. No em dashes, icons or emoticons.
- If something is unclear, ask instead of guessing.

## Stay in this repository

- Never change anything in another repository unless Lasse explicitly asks for it. This includes the article repositories.
- Ask before reading another repository, and wait for a yes. A yes to reading is not a yes to changing.
- Do not search other folders on the computer. If something is not here, ask where it is.

## How it works

- The README in each article repository is the list. `js/readme.js` reads its tables, and list items that start with a link. Do not add a second list of articles here.
- READMEs and articles are fetched in the browser from raw.githubusercontent.com on each page load, with a cache of about five minutes. New articles need no redeploy.
- An article that is not in the README is not listed. This is deliberate: it lets drafts be pushed.
- Course order is Portfolio 1, JavaScript 1, JavaScript 2, Portfolio 2, set by the order in `js/config.js`.
- Portfolio 1 and 2 are separate courses sharing one repository. `skip` in the config leaves out the other course's heading. Anything else in that README shows in both.
- Articles have short addresses, such as `/js1/Module-4/events`. The rewrites in `vercel.json` send them to `api/lesson.js`, which sends `lesson.html` with the title, summary and sharing card filled in. Link previews need that, since they do not run JavaScript. The browser still fetches and shows the lesson.
- The first links to this site began with `/article.html?course=...`. They still work and are swapped for the short ones. Do not add a file called `article.html`, or it would be sent instead of the function's answer.
- Local servers do not have the rewrites, so an address with a port number gets the long form, `/lesson.html?course=js1&path=Module-4/events.md`. Both are made and read in `js/github.js`.
- Pages are ordinary page loads. There is no client-side router, so `#heading` links work as usual.
- Colours follow the device unless the visitor picks Light or Dark. `js/theme.js` keeps the choice in localStorage and sets `data-theme`, which only changes `color-scheme`.
- Links that leave the site open in a new tab, through `openInNewTab()` in `js/dom.js`. Links between articles stay in the same tab.

## Take care with

- `js/config.js`, `js/github.js` and `js/readme.js` also run in the function, so nothing in them may use `document` or `location` while loading.
- The function fills in `<title>` and the description in `lesson.html`. Keep each of them on one line.
- `index.html` has the site's full address in its sharing tags. Change it there if the site moves.
- Addresses in `lesson.html` must start with `/`, since the page is shown several folders deep.
- `rawUrl()` in `js/github.js` refuses paths that leave the course repository. Keep that check, or a crafted link could show someone else's file on this site.
- All Markdown goes through DOMPurify in `js/markdown.js` before it reaches the page.
- `slugify()` follows GitHub's heading rules, so the same links work on GitHub and here.
- The aim is WCAG 2.2 AA. Keep the skip links, the `role="status"` messages and visible focus. A focus ring in `currentColor` disappears where the text has the same colour as the background around it.
- `js/markdown.js` removes background and text colours written into articles, since they suit one theme only. It also makes code and tables a Tab stop only while they scroll sideways.
- Check that nothing scrolls sideways at 320 pixels wide, apart from code and tables.
- The colours come from the Noroff Design System (https://design.noroff.digital). The site does not use the Noroff logo. The green, amber and blue in code are our own additions, since the system has no colours for code. Each course has a `--field` and an `--on-field` text colour in `css/style.css`, the same in light and dark mode. Keep text contrast at 4.5:1 or more: the primary red `#e12b21` is too light for small text on the page background, so links use the darker red.
- `favicon.svg` and the pictures in `cards/` repeat the course colours. Update them when a course colour changes.
- Code colouring matters. After changing colours, check JS, TS, HTML and CSS snippets in both light and dark mode.
- Only `check.html` uses api.github.com, which allows 60 calls an hour per IP address without a login. Keep the student pages off that API.

## Status

- Tested in Chrome with local copies of the repositories: every listed article opens, and links between them work.
- Live at https://fed-sidequests.vercel.app, deployed from this repository. The lists, articles from each course and `check.html` were checked there on 26 December 2026.
- The short addresses, old links and the tags for the sharing cards were checked on the live site on 26 December 2026. How the cards look in Messages, Discord, Teams and Facebook has not been checked.
- Accessibility was tested on 26 December 2026 with our own browser scripts, not with a screen reader or in Windows high contrast.
- There are no automated tests in this repository.

## Undecided - ask Lasse first

- Code blocks have no copy button, because the JavaScript 1 README asks students to type the code. Lasse has not confirmed this choice.
- Links that open in a new tab say so only in a tooltip, which touch users never see. A visible note is a design choice.
- Search covers titles, summaries and lesson numbers, not article text.
