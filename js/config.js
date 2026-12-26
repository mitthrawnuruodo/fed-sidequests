/**
 * The only file you need to touch to add a course.
 *
 * id      short name used in URLs, for example index.html#js1
 * label   name shown in the menu
 * owner, repo, branch   where the articles live on GitHub
 * ignore  folders the check page should not report on
 * skip    optional, for two courses that share a repository: leave out README
 *         headings that start with this. Anything else is shown in both courses.
 *
 * The courses appear on the page in the order they have here.
 *
 * The colour for each course is set in css/style.css, under [data-course="..."].
 */
export const courses = [
  {
    id: 'por1',
    label: 'Portfolio 1',
    owner: 'mitthrawnuruodo',
    repo: 'fed1-fed2-portfolio-shorts',
    branch: 'main',
    ignore: [],
    skip: 'Portfolio 2',
  },
  {
    id: 'js1',
    label: 'JavaScript 1',
    owner: 'mitthrawnuruodo',
    repo: 'fed1-js1-shorts',
    branch: 'main',
    ignore: [],
  },
  {
    id: 'js2',
    label: 'JavaScript 2',
    owner: 'mitthrawnuruodo',
    repo: 'fed2-js2-shorts',
    branch: 'main',
    ignore: ['ymse/'],
  },
  {
    id: 'por2',
    label: 'Portfolio 2',
    owner: 'mitthrawnuruodo',
    repo: 'fed1-fed2-portfolio-shorts',
    branch: 'main',
    ignore: [],
    skip: 'Portfolio 1',
  },
];

export const findCourse = (id) => courses.find((course) => course.id === id);
