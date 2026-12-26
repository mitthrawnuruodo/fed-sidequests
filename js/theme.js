/**
 * The Auto / Light / Dark choice. Auto follows the device.
 *
 * An ordinary script in the head, not a module, so that the choice is in place
 * before the page is drawn. As a module it would flash the wrong colours first.
 */
{
  const key = 'theme';
  const root = document.documentElement;

  const read = () => {
    try {
      const saved = localStorage.getItem(key);
      return ['light', 'dark'].includes(saved) ? saved : 'auto';
    } catch {
      return 'auto'; // Some browsers block storage.
    }
  };

  const save = (theme) => {
    try {
      if (theme === 'auto') localStorage.removeItem(key);
      else localStorage.setItem(key, theme);
    } catch {
      // The choice still works, but only until the next page.
    }
  };

  const show = (theme) => {
    root.dataset.theme = theme;
    const option = document.querySelector(`.theme input[value="${theme}"]`);
    if (option) option.checked = true;
  };

  show(read());
  document.addEventListener('DOMContentLoaded', () => {
    show(read());
    document.querySelector('.theme')?.addEventListener('change', (event) => {
      show(event.target.value);
      save(event.target.value);
    });
  });

  // Follow a choice made in another tab, or on a page we came back from.
  addEventListener('storage', () => show(read()));
  addEventListener('pageshow', (event) => {
    if (event.persisted) show(read());
  });
}
