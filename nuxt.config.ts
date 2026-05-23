import tailwindcss from '@tailwindcss/vite';

// 환경 이름 설정
const nuxtEnv = process.env.NUXT_ENV || 'development';

// 프로젝트별 API URL은 환경 변수로 주입합니다. Seed에는 실제 조직/환경 URL을 포함하지 않습니다.
const apiBaseUrl = process.env.NUXT_PUBLIC_API_BASE_URL || '';

const getDevtoolsConfig = () => {
	return nuxtEnv !== 'production';
};

const isAnalyticsEnabled = () => process.env.NUXT_PUBLIC_ENABLE_ANALYTICS === 'true';

export default defineNuxtConfig({
	modules: ['shadcn-nuxt', '@pinia/nuxt', '@nuxtjs/i18n'],
	ssr: false,
	devtools: { enabled: getDevtoolsConfig(), timeline: { enabled: getDevtoolsConfig() } },
	css: ['@/assets/css/main.css'],
	runtimeConfig: {
		public: {
			apiBaseUrl,
			environment: nuxtEnv,
			enableAnalytics: isAnalyticsEnabled(),
			// i18n mode: 'api' (Backend API) or 'static' (bundled files)
			i18nMode: 'static',
			entraClientId: process.env.NUXT_PUBLIC_ENTRA_CLIENT_ID || '',
			entraTenantId: process.env.NUXT_PUBLIC_ENTRA_TENANT_ID || '',
		},
	},
	compatibilityDate: '2024-11-01',
	vite: { plugins: [tailwindcss()] },
	i18n: {
		locales: [
			{ code: 'en', name: 'English' },
			{ code: 'ko', name: '한국어' },
		],
		defaultLocale: 'ko',
		vueI18n: './app/config/i18n/i18n.config.ts',
	},
	pinia: { storesDirs: ['./app/stores/modules/**'] },
	shadcn: { prefix: '', componentDir: '@/components/ui' },
});
