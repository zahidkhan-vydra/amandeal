import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' is liye hai ke website GitHub Pages par /amandeal/ folder me chalegi.
export default defineConfig({ plugins: [react()], base: './' });
