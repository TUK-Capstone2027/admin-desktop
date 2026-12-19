import { resolve } from 'path'
import { defineConfig, loadEnv } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // .env에 없거나 비면 기본 주소 사용, index.html CSP에도 같은 값 들어감
  process.env.VITE_ADMIN_API_URL ||= loadEnv(mode).VITE_ADMIN_API_URL || 'http://localhost:8081'

  return {
    main: {},
    preload: {},
    renderer: {
      resolve: {
        alias: {
          '@renderer': resolve('src/renderer/src')
        }
      },
      // chat-web이 5173 사용 -> 5174 고정, 사용 중이면 다른 포트로 안 넘어가고 에러
      server: {
        port: 5174,
        strictPort: true
      },
      plugins: [react()]
    }
  }
})
