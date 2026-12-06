import store from '../store';
import codonParams from './codonParams';

/**
 * Messages with the Codon page that embeds StackEdit, beyond StackEdit's own
 * ready/fileChange:
 *
 *   Codon -> StackEdit  { type: 'layout', layout: 'reader' | 'editor' | 'split' }
 *   StackEdit -> Codon  { type: 'image', path }   an image the preview shows by
 *                                                 a relative path, as written
 *   Codon -> StackEdit  { type: 'image', path, blob } or { ..., error: true }
 *
 * This page may load images only from itself, data: and blob:, so a document
 * shows a project image only as Codon fetches it for it, and no web image.
 * The images keep their paths in the Markdown; only the preview's <img> change.
 */

const images = new Map(); // path as written -> { url } once Codon has sent it
const isProjectPath = src => !!src && !/^[a-z][a-z0-9+.-]*:/i.test(src)
  && !src.startsWith('//') && !src.startsWith('#');

const post = message => window.parent.postMessage(message, codonParams.parentOrigin);

function showImages(root) {
  root.querySelectorAll('img').forEach((img) => {
    const path = img.getAttribute('data-codon-src') || img.getAttribute('src');
    if (!isProjectPath(path)) {
      return;
    }
    img.setAttribute('data-codon-src', path);
    const image = images.get(path);
    if (image && image.url) {
      if (img.getAttribute('src') !== image.url) {
        img.setAttribute('src', image.url);
      }
      return;
    }
    // Not from this host: it has only StackEdit.
    img.removeAttribute('src');
    if (!image) {
      images.set(path, {});
      post({ type: 'image', path });
    }
  });
}

export default {
  start() {
    if (!codonParams.parentOrigin || window.parent === window) {
      return;
    }
    const preview = document.querySelector('.preview__inner-2');
    if (preview) {
      new MutationObserver(() => showImages(preview))
        .observe(preview, { childList: true, subtree: true });
      showImages(preview);
    }
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent || event.origin !== codonParams.parentOrigin) {
        return;
      }
      const {
        type,
        layout,
        path,
        blob,
      } = event.data || {};
      if (type === 'layout' && codonParams.layouts[layout]) {
        store.dispatch('data/patchLayoutSettings', codonParams.layouts[layout]);
      } else if (type === 'image' && typeof path === 'string' && images.has(path)) {
        if (blob instanceof Blob && /^image\//.test(blob.type)) {
          images.set(path, { url: URL.createObjectURL(blob) });
          if (preview) {
            showImages(preview);
          }
        }
      }
    });
  },
};
