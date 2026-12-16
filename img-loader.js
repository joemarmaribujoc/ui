/* ---------------------------------------------------------
   Loading state for images.

   While a file downloads, its frame shows a dark panel with a
   circular progress ring and that image's caption. When the file
   lands the panel fades out and the image is revealed.

   Cached images never flash it, and a MutationObserver picks up
   any image added later.
   --------------------------------------------------------- */
(() => {
  const SELECTOR = '.zoom img, .shot img, .card-img, .cs-frame img';

  function captionFor(img) {
    const fig = img.closest('figure');
    const figcap = fig && fig.querySelector('figcaption');
    if (figcap) {
      const name = figcap.querySelector('b, strong');
      const note = figcap.querySelector('span');
      return {
        name: name ? name.textContent.trim() : figcap.textContent.trim(),
        note: note && note !== name ? note.textContent.trim() : '',
      };
    }
    const card = img.closest('.card');
    if (card) {
      const title = card.querySelector('h3');
      const subtitle = card.querySelector('.ttl, p');
      return {
        name: title ? title.textContent.trim() : '',
        note: subtitle ? subtitle.textContent.trim() : '',
      };
    }
    return { name: img.alt || '', note: '' };
  }

  function markReady(img) {
    const box = img.closest('.img-frame');
    if (box) box.classList.add('is-ready');
  }

  function initImageLoaders(root = document) {
    root.querySelectorAll(SELECTOR).forEach((img) => {
      const box = img.parentElement;
      if (!box) return;

      if (box.dataset.loader === 'on') {
        if (img.complete && img.naturalWidth) markReady(img);
        return;
      }
      box.dataset.loader = 'on';
      box.classList.add('img-frame');

      if (img.complete && img.naturalWidth) {
        markReady(img);
        return;
      }

      const { name, note } = captionFor(img);
      const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const hold = document.createElement('span');
      hold.className = 'img-hold';
      hold.setAttribute('aria-hidden', 'true');
      hold.innerHTML =
        '<span class="img-spin"></span>' +
        '<span class="img-hold-cap">' +
          (name ? `<b>${esc(name)}</b>` : '') +
          (note ? `<i>${esc(note)}</i>` : '') +
        '</span>';
      box.insertBefore(hold, box.firstChild);

      img.addEventListener('load', () => markReady(img), { once: true });
      img.addEventListener('error', () => {
        hold.remove();
        box.classList.remove('img-frame');
        box.classList.add('is-ready');
      }, { once: true });
    });
  }

  window.initImageLoaders = initImageLoaders;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initImageLoaders());
  } else {
    initImageLoaders();
  }

  if ('MutationObserver' in window) {
    let scheduled = false;
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        initImageLoaders();
      });
    };
    const start = () => new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    if (document.body) start();
    else document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
