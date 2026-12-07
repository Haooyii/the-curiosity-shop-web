import { defineConfig } from 'vite';

// Web de varias páginas: cada HTML es una entrada para "npm run build".
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        heroes: 'heroes.html',
        heroe: 'heroe.html',
        objetos: 'objetos.html',
        objeto: 'objeto.html',
        builds: 'builds.html',
        build: 'build.html',
        editor: 'editor.html',
        admin: 'admin.html',
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Bootstrap 5.3 todavía usa @import: ocultamos sus avisos, no los nuestros
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
});
