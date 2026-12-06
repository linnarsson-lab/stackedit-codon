import utils from './utils';

/**
 * Codon embeds StackEdit in its file viewer and states, in the URL hash next
 * to StackEdit's own origin/fileName/contentText:
 *   layout: reader (the preview alone), editor (the Markdown alone) or split
 *   theme:  light or dark, to match Codon's
 * They are read here once, as syncSvc rewrites the hash when it starts.
 */
const { layout, theme } = utils.queryParams;

const layouts = {
  reader: { showEditor: false },
  editor: { showEditor: true, showSidePreview: false },
  split: { showEditor: true, showSidePreview: true },
};

export default {
  layoutSettings: layouts[layout] || null,
  theme: theme === 'dark' || theme === 'light' ? theme : null,
};
