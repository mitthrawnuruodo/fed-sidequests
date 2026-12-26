import { marked } from '../vendor/marked.js';
import DOMPurify from '../vendor/purify.js';
import hljs from '../vendor/highlight.js';
import { openInNewTab } from './dom.js';
import { articleUrl, pageUrl, rawUrl, resolveLink } from './github.js';

const alertTitles = {
  NOTE: 'Note',
  TIP: 'Tip',
  IMPORTANT: 'Important',
  WARNING: 'Warning',
  CAUTION: 'Caution',
};

/** Same rules as GitHub, so links to headings work in both places. */
export const slugify = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

/** A whole Markdown file as a document fragment, ready to put on the page. */
export function renderArticle(course, path, markdown) {
  const fragment = DOMPurify.sanitize(marked.parse(markdown), { RETURN_DOM_FRAGMENT: true });
  removeColours(fragment);
  addHeadingIds(fragment);
  fixLinks(fragment, course, path);
  fixImages(fragment, course, path);
  buildAlerts(fragment);
  highlightCode(fragment);
  wrapTables(fragment);
  return fragment;
}

/** A single line of Markdown, such as a table cell. */
export function renderInline(course, path, markdown) {
  const fragment = DOMPurify.sanitize(marked.parseInline(markdown), { RETURN_DOM_FRAGMENT: true });
  fixLinks(fragment, course, path);
  return fragment;
}

/** Colours written into an article suit one theme only, and can be unreadable in the other. */
function removeColours(root) {
  for (const element of root.querySelectorAll('[style], [color], [bgcolor]')) {
    element.style.removeProperty('background');
    element.style.removeProperty('color');
    element.removeAttribute('color');
    element.removeAttribute('bgcolor');
  }
}

function addHeadingIds(root) {
  const used = new Map();
  for (const heading of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const slug = slugify(heading.textContent);
    const count = used.get(slug) ?? 0;
    used.set(slug, count + 1);
    heading.id = count ? `${slug}-${count}` : slug;
  }
}

function fixLinks(root, course, path) {
  for (const link of root.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) continue;
    const target = resolveLink(course, path, href);
    if (target.kind === 'article') {
      link.href = articleUrl(course, target.path, target.hash);
      continue;
    }
    link.href = target.kind === 'file' ? pageUrl(course, target.path) : target.href;
    // Leaves out mailto: links, which open the mail program instead.
    if (link.protocol.startsWith('http')) openInNewTab(link);
  }
}

function fixImages(root, course, path) {
  for (const image of root.querySelectorAll('img')) {
    const target = resolveLink(course, path, image.getAttribute('src') ?? '');
    if (target.kind === 'file') image.src = rawUrl(course, target.path);
    image.loading = 'lazy';
    // "h:560px" is sizing left over from a slide tool, not a description.
    if (/^[hw]:\d+px$/.test(image.alt)) image.alt = '';
  }
}

/** GitHub's "> [!NOTE]" boxes. */
function buildAlerts(root) {
  for (const quote of root.querySelectorAll('blockquote')) {
    const first = quote.querySelector('p');
    const match = first?.innerHTML.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<br>)?\s*/);
    if (!match) continue;
    first.innerHTML = first.innerHTML.slice(match[0].length);
    if (!first.innerHTML) first.remove();

    const box = document.createElement('div');
    box.className = 'alert';
    box.dataset.kind = match[1].toLowerCase();
    const title = document.createElement('p');
    title.className = 'alert-title';
    title.textContent = alertTitles[match[1]];
    box.append(title, ...quote.childNodes);
    quote.replaceWith(box);
  }
}

function highlightCode(root) {
  for (const code of root.querySelectorAll('pre > code')) {
    const language = code.className.match(/language-(\S+)/)?.[1];
    if (language && language !== 'text' && hljs.getLanguage(language)) {
      code.innerHTML = hljs.highlight(code.textContent, { language }).value;
    }
    scrollable(code.parentElement, 'Code');
  }
}

function wrapTables(root) {
  for (const table of root.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    table.replaceWith(wrapper);
    wrapper.append(table);
    scrollable(wrapper, 'Table');
  }
}

/** Lets keyboard users scroll a wide box sideways. A box that fits is not a stop for Tab. */
function scrollable(box, label) {
  const update = () => {
    if (box.scrollWidth > box.clientWidth + 1) {
      box.tabIndex = 0;
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', `${label}, scrolls sideways`);
    } else {
      for (const name of ['tabindex', 'role', 'aria-label']) box.removeAttribute(name);
    }
  };
  new ResizeObserver(update).observe(box);
  // The text gets wider when the code font arrives, but the box itself does not.
  document.fonts.addEventListener('loadingdone', update);
}
