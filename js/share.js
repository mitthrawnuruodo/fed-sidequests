/**
 * The Share button. Opens the device's own share menu where the browser has one,
 * and copies the link everywhere else.
 */
export function setUpSharing(title, address) {
  const button = document.querySelector('#share');
  const status = document.querySelector('#share-status');
  const url = new URL(address, location.href).href;
  let timer;

  const say = (message) => {
    button.textContent = message;
    status.textContent = message; // Read out by screen readers.
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = 'Share';
      status.textContent = '';
    }, 2500);
  };

  button.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        say('Link copied');
      }
    } catch (error) {
      // AbortError means that the visitor closed the share menu.
      if (error.name === 'AbortError') return;
      console.error(error);
      say('Could not share');
    }
  });
  button.hidden = false;
}
