import type { ApiOptions } from '@/composables/api/types';

interface ApiConfig {
	baseURL: string;
	timeout: number;
	headers: Record<string, string>;
	credentials: 'include' | 'omit' | 'same-origin';
	retryAttempts: number;
	retryDelay: number;
}

export const getApiConfig = (): ApiConfig => {
	const config = useRuntimeConfig();

	return {
		baseURL: config.public.apiBaseUrl,
		timeout: 10000,
		headers: { 'Content-Type': 'application/json' },
		credentials: 'include',
		retryAttempts: 3,
		retryDelay: 1000,
	};
};

export const mergeApiOptions = (userOptions: ApiOptions = {}): ApiOptions => {
	const defaultConfig = getApiConfig();

	return {
		headers: { ...defaultConfig.headers, ...userOptions.headers },
		timeout: userOptions.timeout ?? defaultConfig.timeout,
		retry: userOptions.retry ?? defaultConfig.retryAttempts,
		cache: userOptions.cache ?? true,
		credentials: userOptions.credentials ?? defaultConfig.credentials,
	};
};

export const createApiFetchOptions = (method: string, url: string, options: ApiOptions = {}) => {
	const mergedOptions = mergeApiOptions(options);
	const config = getApiConfig();

	return {
		method,
		baseURL: config.baseURL,
		headers: mergedOptions.headers,
		credentials: mergedOptions.credentials,
		timeout: mergedOptions.timeout,
		retry: mergedOptions.retry,
	};
};

export const isApiDebugMode = (): boolean => {
	const config = useRuntimeConfig();
	return config.public.environment === 'development';
};
