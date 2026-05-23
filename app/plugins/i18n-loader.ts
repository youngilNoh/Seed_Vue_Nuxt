import type { Composer } from 'vue-i18n';
import type { I18nMode, LocaleCode } from '~/config/i18n/types';
import { loadTranslations } from '~/utils/i18n/loader';

export default defineNuxtPlugin({
	name: 'i18n-loader',
	dependsOn: ['i18n:plugin'],
	async setup(nuxtApp) {
		const config = useRuntimeConfig();
		const i18n = nuxtApp.$i18n as Composer;

		const supportedLocales = i18n.availableLocales as LocaleCode[];

		const { data: translations } = await useAsyncData('i18n-data', async () => {
			const results = await loadTranslations({
				mode: config.public.i18nMode as I18nMode,
				apiBaseUrl: config.public.apiBaseUrl,
				supportedLocales,
			});

			return results;
		});

		if (translations.value && i18n) {
			translations.value.forEach((result) => {
				i18n.setLocaleMessage(result.locale, result.messages);
			});
		}
	},
});
