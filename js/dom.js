/** Create an element: el('a', { href: '#' }, 'Text', otherElement) */
export function el(tag, properties = {}, ...children) {
  const element = document.createElement(tag);
  const { dataset, ...rest } = properties;
  Object.assign(element, rest);
  Object.assign(element.dataset, dataset);
  element.append(...children);
  return element;
}

/** For links that leave the site. The title tells people, and screen readers, what will happen. */
export function openInNewTab(link) {
  link.target = '_blank';
  link.rel = 'noopener';
  link.title = 'Opens in a new tab';
  return link;
}
