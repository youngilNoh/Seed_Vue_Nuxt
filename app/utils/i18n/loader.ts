import type { LocaleCode, TranslationMessages, TranslationLoadResult } from '~/config/i18n/types';

interface LoaderConfig {
	mode: 'api' | 'static';
	apiBaseUrl: string;
	supportedLocales: LocaleCode[];
}

export async function loadTranslations(config: LoaderConfig): Promise<TranslationLoadResult[]> {
	const results = await Promise.allSettled(config.supportedLocales.map(locale => loadSingleLocale(locale, config)));

	return results
		.filter((result): result is PromiseFulfilledResult<TranslationLoadResult> => result.status === 'fulfilled')
		.map(result => result.value);
}

async function loadSingleLocale(locale: LocaleCode, config: LoaderConfig): Promise<TranslationLoadResult> {
	try {
		if (config.mode === 'api') {
			return await loadFromApiWithFallback(locale, config.apiBaseUrl);
		} else {
			return await loadFromStatic(locale);
		}
	} catch (error) {
		if (locale !== 'en') {
			return await loadFromStatic('en');
		}
		throw error;
	}
}

async function loadFromApiWithFallback(locale: LocaleCode, apiBaseUrl: string): Promise<TranslationLoadResult> {
	try {
		const messages = await loadFromApi(locale, apiBaseUrl);
		return { locale, messages, source: 'api' };
	} catch (_apiError) {
		const messages = await loadStaticFile(locale);
		return { locale, messages, source: 'fallback' };
	}
}

async function loadFromApi(locale: LocaleCode, apiBaseUrl: string): Promise<TranslationMessages> {
	const url = `${apiBaseUrl}/translations/${locale}`;

	const response = await $fetch<{ locale: LocaleCode; translations: TranslationMessages }>(url, {
		method: 'GET',
		credentials: 'include',
		retry: 2,
		retryDelay: 500,
	});

	if (!response || !response.translations) {
		throw new Error(`Invalid API response for locale ${locale}`);
	}

	return response.translations;
}

async function loadFromStatic(locale: LocaleCode): Promise<TranslationLoadResult> {
	const messages = await loadStaticFile(locale);
	return { locale, messages, source: 'static' };
}

async function loadStaticFile(locale: LocaleCode): Promise<TranslationMessages> {
	try {
		const messages = await import(`./locales/${locale}.json`);
		return messages.default || messages;
	} catch (_error) {
		throw new Error(`Translation file not found: ./locales/${locale}.json`);
	}
}
