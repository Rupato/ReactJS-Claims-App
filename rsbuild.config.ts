import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

// Add Node.js types for process
declare const process: {
  env: Record<string, string | undefined>;
};

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    entry: {
      index: './src/main.tsx',
    },
    define: {
      'import.meta.env.PUBLIC_API_URL': JSON.stringify(
        process.env.PUBLIC_API_URL || 'http://localhost:8001'
      ),
    },
  },
  resolve: {
    alias: {
      '@': './src',
    },
  },
  html: {
    template: './index.html',
    // Optimize script loading for better performance
    scriptLoading: 'defer',
    // Inject CSS asynchronously to prevent render blocking
    inject: 'body',
  },
  server: {
    port: 3000,
    headers: {
      // Cache static assets for better performance (Lighthouse optimization)
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  },
});
