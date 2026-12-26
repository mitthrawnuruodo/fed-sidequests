import { marked } from '../vendor/marked.js';
import { fetchText, resolveLink } from './github.js';

/**
 * The README in each repository is the list of articles. This file turns it into data:
 *
 *   ## Module 1: Values and loops              a group
 *   | [Title](path.md) | Covers | Summary |    an article, in a table
 *   - [Title](path.md) - Summary               an article, in a list
 *
 * Headings without any articles below them are left out.
 */
export async function loadCourse(course, options) {
  return parseReadme(course, await fetchText(course, 'README.md', options));
}

export function parseReadme(course, markdown) {
  const groups = [];
  let group = null;

  for (const token of marked.lexer(markdown)) {
    if (token.type === 'heading' && token.depth <= 2) {
      group = { title: token.text, articles: [] };
      groups.push(group);
    } else if (token.type === 'table' && group) {
      for (const row of token.rows) addArticle(group, course, fromRow(row));
    } else if (token.type === 'list' && group) {
      for (const item of token.items) addArticle(group, course, fromListItem(item));
    }
  }
  return groups.filter(
    ({ title, articles }) =>
      articles.length > 0 && !(course.skip && title.startsWith(course.skip)),
  );
}

/** Every link in the README that leads to a Markdown file in the same repository. */
export function linkedPaths(course, markdown) {
  const paths = new Set();
  marked.walkTokens(marked.lexer(markdown), (token) => {
    if (token.type !== 'link') return;
    const target = resolveLink(course, 'README.md', token.href);
    if (target.kind === 'article') paths.add(target.path);
  });
  return paths;
}

/** A line of Markdown as plain text, for places that cannot show formatting. */
export function plainText(markdown) {
  const read = (tokens) =>
    tokens.map((token) => (token.tokens ? read(token.tokens) : (token.text ?? ''))).join('');
  return read(marked.Lexer.lexInline(markdown)).trim();
}

function fromRow([title, covers, summary]) {
  // The first link is the article. Any others are extras, such as "([solutions](file.md))".
  const links = title.tokens.filter((token) => token.type === 'link');
  if (!links.length) return null;
  return {
    link: links[0],
    extras: links.slice(1),
    covers: covers?.text ?? '',
    summary: summary?.text ?? '',
  };
}

function fromListItem(item) {
  const inline = item.tokens.find((token) => token.tokens)?.tokens ?? [];
  if (inline[0]?.type !== 'link') return null;
  const rest = inline.slice(1).map((token) => token.raw).join('');
  return { link: inline[0], extras: [], covers: '', summary: rest.replace(/^\s*[-:]\s*/, '') };
}

function addArticle(group, course, entry) {
  if (!entry) return;
  const describe = (link) => ({
    title: link.text,
    ...resolveLink(course, 'README.md', link.href),
  });
  group.articles.push({
    ...describe(entry.link),
    extras: entry.extras.map(describe),
    covers: entry.covers,
    summary: entry.summary,
  });
}
