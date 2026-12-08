import { defineConfig } from 'vite';

// GitHub Pages 주소가 https://kimmn138.github.io/ow-pick/ 이라서 base를 /ow-pick/ 으로 둡니다.
// public/data/ 아래 JSON은 빌드 때 그대로 dist/data/ 로 복사됩니다.
export default defineConfig({
  base: '/ow-pick/',
  build: {
    target: 'es2022',
  },
});
