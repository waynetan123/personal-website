// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // The resume had its own page at /resume. Send old links to the PDF.
  redirects: {
    '/resume': '/wayne-tan-resume.pdf',
  },
  build: {
    // Inline the CSS so each page is one self-contained HTML file.
    inlineStylesheets: 'always',
  },
});
