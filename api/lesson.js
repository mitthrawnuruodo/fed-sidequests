/**
 * Runs on Vercel, not in the browser. Sends lesson.html with the title, summary and
 * course card of one lesson filled in, because the apps that make link previews do
 * not run JavaScript. The browser still fetches and shows the lesson itself.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { findCourse } from '../js/config.js';
import { readArticleUrl, shortUrl } from '../js/github.js';
import { loadCourse, plainText } from '../js/readme.js';

const siteName = 'Sidequests';

export default async function handler(request, response) {
  const origin = `https://${request.headers.host}`;
  const page = await readFile(join(process.cwd(), 'lesson.html'), 'utf8');
  const { courseId, path } = readArticleUrl(new URL(request.url, origin));
  const course = findCourse(courseId);

  let lesson = null;
  let cache = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';
  if (course) {
    try {
      lesson = await findLesson(course, path);
    } catch (error) {
      // Without GitHub there is no title, but the page itself can still be sent.
      console.error(error);
      cache = 'no-store';
    }
  }

  response.statusCode = course ? 200 : 404;
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', cache);
  response.end(fillIn(page, { course, path, lesson, origin }));
}

/** The title and summary come from the README, like everything on the front page. */
async function findLesson(course, path) {
  const groups = await loadCourse(course, { signal: AbortSignal.timeout(3000) });
  for (const article of groups.flatMap((group) => group.articles)) {
    if (article.path === path) {
      return { title: plainText(article.title), summary: plainText(article.summary) };
    }
    const extra = article.extras.find((link) => link.path === path);
    if (extra) {
      return { title: `${plainText(article.title)} - ${plainText(extra.title)}`, summary: '' };
    }
  }
  return null;
}

function fillIn(page, { course, path, lesson, origin }) {
  const title = lesson?.title ?? course?.label ?? siteName;
  const summary = lesson?.summary || 'Optional reading for front-end students at Noroff.';
  const tags = [
    ['name', 'description', summary],
    ['property', 'og:type', 'article'],
    ['property', 'og:site_name', siteName],
    ['property', 'og:title', title],
    ['property', 'og:description', summary],
    ['property', 'og:url', origin + (course ? shortUrl(course, path) : '/')],
    ['property', 'og:image', `${origin}/cards/${course?.id ?? 'home'}.png`],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', course ? `${siteName}: ${course.label}` : siteName],
    ['name', 'twitter:card', 'summary_large_image'],
  ].map(([kind, name, content]) => `<meta ${kind}="${name}" content="${escape(content)}" />`);

  const fullTitle = lesson ? `${title} - ${course.label}` : title;
  // Functions as replacements, since a "$" in a title has a special meaning in a string.
  return page
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(fullTitle)}</title>`)
    .replace(/<meta name="description".*?\/>/, () => tags.join('\n    '));
}

const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
