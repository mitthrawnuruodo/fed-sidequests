import { courses } from './config.js';
import { el, openInNewTab } from './dom.js';
import { fetchFileList, fetchText, pageUrl } from './github.js';
import { linkedPaths } from './readme.js';

const main = document.querySelector('#results');

// Two courses can share a repository, so check each repository only once.
const repos = new Map(courses.map((course) => [`${course.owner}/${course.repo}`, course]));

for (const [name, course] of repos) {
  const section = el('section', {}, el('h2', {}, name), el('p', {}, 'Checking ...'));
  main.append(section);
  checkCourse(course)
    .then((parts) => section.replaceChildren(section.firstChild, ...parts))
    .catch((error) => section.replaceChildren(section.firstChild, el('p', {}, error.message)));
}

async function checkCourse(course) {
  const [files, readme] = await Promise.all([
    fetchFileList(course),
    fetchText(course, 'README.md'),
  ]);
  const linked = linkedPaths(course, readme);
  const candidates = files.filter(
    (path) =>
      /\.md$/i.test(path) &&
      path !== 'README.md' &&
      !linked.has(path) &&
      !course.ignore.some((folder) => path.startsWith(folder)),
  );

  // Pages that only say "this lesson has moved" are left out of the README on purpose.
  const texts = await Promise.all(candidates.map((path) => fetchText(course, path)));
  const isMoved = (text) => text.length < 1000 && /has moved/i.test(text);
  const unlisted = candidates.filter((path, index) => !isMoved(texts[index]));
  const broken = [...linked].filter((path) => !files.includes(path));

  return [
    ...report('Not in the README, so not on this site', unlisted, course),
    ...report('In the README, but the file does not exist', broken, course),
    ...(unlisted.length || broken.length
      ? []
      : [el('p', {}, `All good: ${linked.size} articles listed, none missing.`)]),
  ];
}

function report(title, paths, course) {
  if (!paths.length) return [];
  return [
    el('h3', {}, title),
    el(
      'ul',
      {},
      ...paths.map((path) => el('li', {}, openInNewTab(el('a', { href: pageUrl(course, path) }, path)))),
    ),
  ];
}
