import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite の設定ファイル(React プラグインを有効化)
export default defineConfig({
  plugins: [react()],
})
