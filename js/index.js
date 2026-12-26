import { courses } from './config.js';
import { el, openInNewTab } from './dom.js';
import { articleUrl, pageUrl } from './github.js';
import { renderInline } from './markdown.js';
import { loadCourse } from './readme.js';
import { setUpSharing } from './share.js';

setUpSharing('Sidequests', '/');

const main = document.querySelector('#courses');
const nav = document.querySelector('#course-nav');
const search = document.querySelector('#search');
const status = document.querySelector('#search-status');

for (const course of courses) {
  nav.append(el('a', { href: `#${course.id}`, dataset: { course: course.id } }, course.label));
  main.append(
    el(
      'section',
      { id: course.id, className: 'course', dataset: { course: course.id } },
      el(
        'div',
        { className: 'course-head' },
        el('h2', {}, course.label),
        el('a', { href: articleUrl(course, 'README.md') }, 'About these lessons'),
      ),
      el('p', { className: 'message', role: 'status' }, 'Fetching the list from GitHub ...'),
    ),
  );
}

// One repository failing should not take the others down with it.
await Promise.all(courses.map(showCourse));

search.disabled = false;
search.value = new URLSearchParams(location.search).get('q') ?? '';
search.addEventListener('input', filter);
search.form.addEventListener('submit', (event) => event.preventDefault());
filter();

// The sections were empty when the browser first looked for the #course in the address.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

async function showCourse(course) {
  const section = document.getElementById(course.id);
  const message = section.querySelector('.message');
  try {
    const groups = await loadCourse(course);
    message.remove();
    section.append(...groups.map((group) => renderGroup(course, group)));
  } catch (error) {
    console.error(error);
    message.replaceChildren(
      'Could not fetch this list. Reload the page to try again, or ',
      openInNewTab(el('a', { href: pageUrl(course, 'README.md') }, 'read it on GitHub')),
      '.',
    );
  }
}

function renderGroup(course, group) {
  // "Module 1: Values, loops" becomes a short name with the topics below it.
  let [, name, topic] = group.title.match(/^(Module \d+):\s*(.+)$/) ?? [null, group.title, ''];
  // No need to say "Portfolio 1" again right below the course name.
  if (name.startsWith(course.label)) name = 'Articles';
  const heading = el('h3', {}, name);
  if (topic) heading.append(el('span', {}, topic));
  return el(
    'div',
    { className: 'group', dataset: { search: `${course.label} ${group.title}`.toLowerCase() } },
    heading,
    el('ul', {}, ...group.articles.map((article) => renderEntry(course, article))),
  );
}

function renderEntry(course, article) {
  const linkTo = (target) => {
    if (target.kind === 'article') {
      return el('a', { href: articleUrl(course, target.path, target.hash) }, target.title);
    }
    const href = target.kind === 'file' ? pageUrl(course, target.path) : target.href;
    return openInNewTab(el('a', { href }, target.title));
  };

  const title = el('p', { className: 'entry-title' }, linkTo(article));
  if (article.kind === 'external') {
    title.append(el('small', {}, `on ${new URL(article.href).hostname.replace(/^www\./, '')}`));
  }
  for (const extra of article.extras) title.append(el('small', {}, linkTo(extra)));

  const entry = el('li', { className: 'entry' }, title);
  if (article.summary) {
    entry.append(
      el('p', { className: 'entry-summary' }, renderInline(course, 'README.md', article.summary)),
    );
  }
  if (article.covers) {
    entry.append(
      el('p', { className: 'entry-covers' }, renderInline(course, 'README.md', article.covers)),
    );
  }
  entry.dataset.search = entry.textContent.toLowerCase();
  return entry;
}

function filter() {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;

  for (const section of main.children) {
    for (const group of section.querySelectorAll('.group')) {
      for (const entry of group.querySelectorAll('.entry')) {
        const text = `${group.dataset.search} ${entry.dataset.search}`;
        entry.hidden = !words.every((word) => text.includes(word));
        if (!entry.hidden) shown += 1;
      }
      group.hidden = !group.querySelector('.entry:not([hidden])');
    }
    section.hidden = words.length > 0 && !section.querySelector('.entry:not([hidden])');
  }

  if (!words.length) status.textContent = '';
  else if (shown) status.textContent = shown === 1 ? '1 match' : `${shown} matches`;
  else status.textContent = 'Nothing matches. Try one word, such as "events" or "typescript".';

  const url = new URL(location.href);
  if (words.length) url.searchParams.set('q', search.value.trim());
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);
}
