import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { proxyEnhancer } from 'vite-plugin-proxy-enhancer'

export default defineConfig({
  plugins: [
    react(),
    proxyEnhancer({
      proxies: [
        { pattern: '/login', target: 'http://localhost:8080', cookieRewrite: true },
        { pattern: '/logout', target: 'http://localhost:8080', cookieRewrite: true },
        { pattern: '/api', target: 'http://localhost:8080', cookieRewrite: true },
      ],
    }),
  ],
})