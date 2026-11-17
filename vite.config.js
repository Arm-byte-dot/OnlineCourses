import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import accountPlugin from './src/pages/script.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), accountPlugin()],
  server: {
    // Keep saved accounts private and avoid reloading the form after a signup.
    fs: {
      deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}',
        '.npmrc', '.yarnrc.yml', '**/.git/**', '**/data/users.json*',
      ],
    },
    watch: { ignored: ['**/data/users.json*'] },
  },
})
