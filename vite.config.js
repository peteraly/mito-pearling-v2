import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Test configuration
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.{test,spec}.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['node_modules/', 'src/test/']
    }
  },

  build: {
    // Increase chunk size warning limit (optional)
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks(id) {
          // React core - rarely changes
          if (id.includes('node_modules/react')) {
            return 'react-vendor';
          }

          // Visualization primitives
          if (id.includes('/components/viz/primitives/')) {
            return 'viz-primitives';
          }

          // Visualization renderers
          if (id.includes('/components/viz/renderers/')) {
            return 'viz-renderers';
          }

          // Phase 7 - Advanced traceability
          if (id.includes('PDFViewer') || id.includes('ConfidenceHeatmap') || id.includes('triangulation')) {
            return 'traceability';
          }

          // Phase 8 - Knowledge graph
          if (id.includes('knowledgeGraph') || id.includes('conceptExtraction') || id.includes('KnowledgeGraphViz')) {
            return 'knowledge-graph';
          }

          // Core viz components
          if (id.includes('/components/viz/') && !id.includes('primitives') && !id.includes('renderers')) {
            return 'viz-core';
          }

          // UI components
          if (id.includes('/components/ui/')) {
            return 'ui';
          }

          // Utilities
          if (id.includes('/lib/') && !id.includes('triangulation') && !id.includes('knowledgeGraph') && !id.includes('conceptExtraction')) {
            return 'utils';
          }
        },

        // Asset file naming
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          if (/css/i.test(ext)) {
            return `assets/css/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },

        // Chunk file naming
        chunkFileNames: 'assets/js/[name]-[hash].js',

        // Entry file naming
        entryFileNames: 'assets/js/[name]-[hash].js',
      },
    },

    // Enable source maps for production debugging
    sourcemap: true,

    // Use esbuild for minification (faster, bundled with Vite)
    minify: 'esbuild',
  },

  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },

  // Development server options
  server: {
    port: 3000,
    open: true,
  },

  // Preview server options
  preview: {
    port: 4173,
  },
})
