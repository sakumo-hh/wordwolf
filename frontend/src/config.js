// 本番環境では VITE_API_URL / VITE_WS_URL を設定する
// 開発環境ではViteのプロキシが効くため空文字でOK
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
export const WS_BASE_URL = import.meta.env.VITE_WS_URL ?? ''
