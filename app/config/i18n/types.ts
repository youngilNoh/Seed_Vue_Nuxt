export type I18nMode = 'api' | 'static';

export type LocaleCode = 'en' | 'ko';

export interface TranslationMessages {
	[key: string]: string;
}

export interface TranslationApiResponse {
	locale: LocaleCode;
	translations: TranslationMessages;
	version?: string;
}

export interface LocaleStorage {
	get(): LocaleCode | null;
	set(locale: LocaleCode): void;
	clear(): void;
}

export interface I18nLoaderConfig {
	mode: I18nMode;
	apiBaseUrl: string;
	defaultLocale: LocaleCode;
	fallbackLocale: LocaleCode;
	supportedLocales: LocaleCode[];
}

export interface TranslationLoadResult {
	locale: LocaleCode;
	messages: TranslationMessages;
	source: 'api' | 'static' | 'fallback';
}
