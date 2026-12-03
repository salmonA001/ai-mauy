import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * micromark ships U+FFFD (the replacement character) as a literal, and some hosts, the claude.ai artifact host
 * among them, refuse text files containing it as likely corruption. The escape means the same in any JS literal.
 * Runs after minification, which would otherwise print the character back.
 */
function escapeReplacementCharacter(): Plugin {
  return {
    name: 'escape-replacement-character',
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') file.code = file.code.replaceAll('\uFFFD', '\\uFFFD');
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), escapeReplacementCharacter()],
  // Relative asset URLs, so the build runs from whatever path it is hosted at
  base: './',
  build: {
    // One stylesheet in source order. Lazily injected route CSS would land in <head>, ahead of the main
    // stylesheet whenever a host places the page's links in <body>, and lose equal-specificity overrides.
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (/node_modules\/(katex|react-markdown|remark-|rehype-|micromark|mdast|hast|highlight\.js|lowlight)/.test(id))
            return 'markdown';
          return undefined;
        },
      },
    },
  },
});
