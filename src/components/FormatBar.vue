<template>
  <div class="format-bar">
    <button class="format-bar__button button" @click="undo" v-title="'Undo'" :disabled="!canUndo"><icon-undo></icon-undo></button>
    <button class="format-bar__button button" @click="redo" v-title="'Redo'" :disabled="!canRedo"><icon-redo></icon-redo></button>
    <template v-for="(button, index) in pagedownButtons">
      <button class="format-bar__button button" v-if="button.method" :key="button.method" @click="pagedownClick(button.method)" v-title="button.titleWithShortcut">
        <component :is="button.iconClass"></component>
      </button>
      <div class="format-bar__spacer" v-else :key="index"></div>
    </template>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import editorSvc from '../services/editorSvc';
import pagedownButtons from '../data/pagedownButtons';
import store from '../store';

// As NavigationBar, which shows these buttons in a row when StackEdit is not embedded.
const mod = /Mac|iPod|iPhone|iPad/.test(navigator.platform) ? 'Meta' : 'Ctrl';

const getShortcut = (method) => {
  let result = '';
  Object.entries(store.getters['data/computedSettings'].shortcuts).some(([keys, shortcut]) => {
    if (`${shortcut.method || shortcut}` === method) {
      result = keys.split('+').map(key => key.toLowerCase()).map((key) => {
        if (key === 'mod') {
          return mod;
        }
        return key && `${key[0].toUpperCase()}${key.slice(1)}`;
      }).join('+');
    }
    return result;
  });
  return result && ` – ${result}`;
};

/** Embedded in Codon: the format buttons in a column left of the editor. */
export default {
  computed: {
    ...mapState('layout', [
      'canUndo',
      'canRedo',
    ]),
    pagedownButtons() {
      return pagedownButtons.map(button => ({
        ...button,
        titleWithShortcut: `${button.title}${getShortcut(button.method)}`,
        iconClass: `icon-${button.icon}`,
      }));
    },
  },
  methods: {
    undo() {
      return editorSvc.clEditor.undoMgr.undo();
    },
    redo() {
      return editorSvc.clEditor.undoMgr.redo();
    },
    pagedownClick(name) {
      if (store.getters['content/isCurrentEditable']) {
        editorSvc.pagedownEditor.uiManager.doClick(name);
      }
    },
  },
};
</script>

<style lang="scss">
@import '../styles/variables.scss';

.format-bar {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 6px 0;
}

.format-bar__button {
  display: block;
  width: 26px;
  height: 26px;
  padding: 3px;
  margin: 2px 4px;
  color: rgba(0, 0, 0, 0.45);

  .app--dark & {
    color: rgba(255, 255, 255, 0.45);
  }

  &:active,
  &:focus,
  &:hover {
    color: rgba(0, 0, 0, 0.75);
    background-color: rgba(0, 0, 0, 0.06);

    .app--dark & {
      color: rgba(255, 255, 255, 0.75);
      background-color: rgba(255, 255, 255, 0.08);
    }
  }

  &[disabled] {
    opacity: 0.4;
  }
}

.format-bar__spacer {
  height: 1px;
  margin: 6px 7px;
  background-color: rgba(0, 0, 0, 0.1);

  .app--dark & {
    background-color: rgba(255, 255, 255, 0.1);
  }
}
</style>
