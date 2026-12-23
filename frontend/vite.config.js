// ==============================================================
// Community Library web app - starter
// CSE 230 Lesson 8 - handed out in Class 2
//
// vite.config.js - Vite settings.
// The proxy sends every /api request to Express on port 3000.
// ==============================================================

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Every request to /api goes to the Express server: same origin, no CORS.
    proxy: { '/api': 'http://localhost:3000' },
  },
});
