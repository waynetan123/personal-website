// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  build: {
    // Inline the CSS so each page is one self-contained HTML file.
    inlineStylesheets: 'always',
  },
});
