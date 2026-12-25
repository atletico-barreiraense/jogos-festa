/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

// Preenchidos pelo vite.config.ts na hora de gerar o app
declare const __DA_PLAY_STORE__: boolean; // true só no pacote feito para a Play Store
declare const __VERSAO__: string;     // ex.: "0.6.0" (do package.json)
declare const __COMMIT__: string;     // ex.: "d23d541" (código do commit)
declare const __DATA_BUILD__: string; // ex.: "2026-11-30T12:00:00.000Z"
