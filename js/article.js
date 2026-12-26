import { findCourse } from './config.js';
import { el, openInNewTab } from './dom.js';
import { articleUrl, fetchText, pageUrl, readArticleUrl } from './github.js';
import { renderArticle } from './markdown.js';
import { loadCourse } from './readme.js';
import { setUpSharing } from './share.js';

const { courseId, path } = readArticleUrl(location);
const course = findCourse(courseId);

const heading = document.querySelector('#title');
const body = document.querySelector('#article');
// Read out by screen readers, since the page is empty when it first opens.
const status = document.querySelector('#load-status');

if (!course || !/\.md$/i.test(path)) {
  showError('This link is incomplete, so there is no article to show.');
} else {
  document.body.dataset.course = course.id;
  const back = document.querySelector('#back');
  back.href = `/#${course.id}`;
  back.textContent = `All ${course.label} lessons`;

  const source = document.querySelector('#source');
  source.href = pageUrl(course, path);
  openInNewTab(source);
  source.hidden = false;

  try {
    showArticle(await fetchText(course, path));
    // Swap an old, long address for the short one, so that is what gets copied.
    history.replaceState(history.state, '', articleUrl(course, path, location.hash));
    setUpSharing(heading.textContent, articleUrl(course, path));
    showNeighbours().catch(console.error);
  } catch (error) {
    console.error(error);
    showError(
      error.status === 404
        ? 'This article does not exist, or it has been moved. Look for it in the list of lessons.'
        : 'Could not fetch this article. Reload the page to try again, or open it on GitHub.',
    );
  }
}

function showArticle(markdown) {
  const content = renderArticle(course, path, markdown);

  // The first heading moves up into the coloured band.
  const first = content.querySelector('h1');
  heading.textContent = first?.textContent ?? path.split('/').pop().replace(/\.md$/i, '');
  document.title = `${heading.textContent} - ${course.label}`;
  first?.remove();

  body.replaceChildren(content);
  status.textContent = 'The lesson has loaded.';
  buildContents();
  goToHash();
  window.addEventListener('hashchange', goToHash);
}

function buildContents() {
  const headings = [...body.querySelectorAll('h2')];
  if (headings.length < 3) return;
  const box = document.querySelector('#contents');
  box
    .querySelector('ol')
    .append(
      ...headings.map((h2) => el('li', {}, el('a', { href: `#${h2.id}` }, h2.textContent))),
    );
  box.hidden = false;
  // Open beside the text on wide screens, folded away above it on narrow ones.
  box.querySelector('details').open = matchMedia('(min-width: 70rem)').matches;
}

/** The article arrives after the browser has looked for the #heading, so go there by hand. */
function goToHash() {
  if (!location.hash) return;
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  for (let parent = target; parent; parent = parent.parentElement) {
    if (parent.tagName === 'DETAILS') parent.open = true;
  }
  target?.scrollIntoView();
}

async function showNeighbours() {
  const articles = (await loadCourse(course))
    .flatMap((group) => group.articles)
    .filter((article) => article.kind === 'article');
  const position = articles.findIndex((article) => article.path === path);
  if (position === -1) return;

  const nav = document.querySelector('#neighbours');
  const add = (label, article) => {
    if (!article) return;
    nav.append(
      el('a', { href: articleUrl(course, article.path) }, el('span', {}, label), article.title),
    );
  };
  add('Previous', articles[position - 1]);
  add('Next', articles[position + 1]);
  nav.hidden = false;
}

function showError(message) {
  heading.textContent = 'Nothing to show here';
  body.replaceChildren(el('p', {}, message));
  status.textContent = message;
}
