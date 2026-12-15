import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // import '@/api/client' → src/api/client (RN의 babel-plugin-module-resolver 'src/...' 별칭과 같은 역할)
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // zod·react-query 등이 한 파일로 묶여 500KB 경고가 남. 화면이 늘면 React.lazy 로 페이지별 분할 권장
  build: { chunkSizeWarningLimit: 700 },
  server: {
    port: 5173,
    // 실제 백엔드를 붙일 때: 브라우저는 /api 로 요청 → Vite 개발 서버가 백엔드로 넘겨줌 (CORS 회피)
    // RN 앱에서는 없던 문제. 웹은 출처(origin)가 다르면 브라우저가 요청을 막는다.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
