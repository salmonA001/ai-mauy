import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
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
