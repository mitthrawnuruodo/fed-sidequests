/** Everything that knows about GitHub addresses. */

export const rawBase = ({ owner, repo, branch }) =>
  `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/`;

export const pageUrl = ({ owner, repo, branch }, path) =>
  `https://github.com/${owner}/${repo}/blob/${branch}/${encodeURI(path)}`;

/**
 * Turn a path into a raw file address, and refuse paths that climb out of the
 * repository. Without this check, a crafted link could make this site show a
 * file from somebody else's repository.
 */
export function rawUrl(course, path) {
  const base = rawBase(course);
  const url = new URL(path, base);
  if (!url.href.startsWith(base)) throw new Error('That address is outside the course repository.');
  return url.href;
}

/** Fetch a text file. GitHub lets browsers cache these for five minutes. */
export async function fetchText(course, path) {
  const response = await fetch(rawUrl(course, path));
  if (!response.ok) {
    const error = new Error(`GitHub answered ${response.status} for ${path}.`);
    error.status = response.status;
    throw error;
  }
  return response.text();
}

/** List every file in the repository. This API allows 60 calls an hour per IP address. */
export async function fetchFileList({ owner, repo, branch }) {
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
  );
  if (response.status === 403 || response.status === 429) {
    throw new Error('GitHub allows 60 of these checks an hour. Try again later.');
  }
  if (!response.ok) throw new Error(`GitHub answered ${response.status}.`);
  const { tree } = await response.json();
  return tree.filter((entry) => entry.type === 'blob').map((entry) => entry.path);
}

/**
 * Work out where a Markdown link leads, seen from the file it was written in.
 * Gives { kind: 'article', path, hash } for Markdown files in the same
 * repository, { kind: 'file', path } for other files there, and
 * { kind: 'external', href } for everything else.
 */
export function resolveLink(course, fromPath, href) {
  const base = rawBase(course);
  let url;
  try {
    url = new URL(href, new URL(fromPath, base));
  } catch {
    return { kind: 'external', href };
  }

  // A full github.com link to a file in this repository counts as a local link.
  const blob = `https://github.com/${course.owner}/${course.repo}/blob/${course.branch}/`;
  let path = null;
  if (url.href.startsWith(base)) path = url.pathname.slice(new URL(base).pathname.length);
  else if (url.href.startsWith(blob)) path = url.pathname.slice(new URL(blob).pathname.length);

  if (path === null) return { kind: 'external', href: url.href };
  path = decodeURIComponent(path);
  if (/\.md$/i.test(path)) return { kind: 'article', path, hash: url.hash };
  return { kind: 'file', path };
}

export function articleUrl(course, path, hash = '') {
  const params = new URLSearchParams({ course: course.id, path });
  return `article.html?${params.toString().replaceAll('%2F', '/')}${hash}`;
}
