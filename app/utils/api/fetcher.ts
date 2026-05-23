import type { ApiOptions, ApiResponse } from '@/composables/api/types';
import { createApiFetchOptions } from '@/config/api/config';
import { ApiErrorHandler } from '@/config/api/error-handler';
import { setupDefaultApiInterceptors, apiInterceptorChain } from '@/config/api/interceptors';

let interceptorsInitialized = false;

function ensureInterceptorsInitialized(): void {
	if (!interceptorsInitialized) {
		setupDefaultApiInterceptors();
		interceptorsInitialized = true;
	}
}

async function apiFetch<T>(
	url: string,
	method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
	options: ApiOptions & { body?: any } = {},
): Promise<T> {
	ensureInterceptorsInitialized();

	try {
		const fetchOptions = createApiFetchOptions(method, url, options);

		const processedOptions = await apiInterceptorChain.executeRequestInterceptors({ ...fetchOptions, url, ...options });

		const fetchData = await $fetch<ApiResponse<T>>(url, processedOptions);

		const result = await ApiErrorHandler.processApiResponse(fetchData);

		if (result.error) {
			throw new Error(result.error.message);
		}

		if (!result.data) {
			throw new Error('No data received from API');
		}

		return result.data;
	} catch (fetchError) {
		const errorDetails = ApiErrorHandler.convertFetchError(fetchError);

		const result = await ApiErrorHandler.processApiResponse({
			statusCode: errorDetails.statusCode,
			error: { errorCode: errorDetails.errorCode, message: errorDetails.message, stack: errorDetails.stack || '' },
		});

		throw new Error(result.error?.message || 'API request failed');
	}
}

export const apiFetcher = {
	/**
	 * GET 요청
	 * @example
	 * const users = await apiFetcher.get<User[]>('/users', { query: { page: 1 } })
	 */
	async get<T>(url: string, options?: ApiOptions & { query?: any }): Promise<T> {
		return apiFetch<T>(url, 'GET', options);
	},

	/**
	 * POST 요청
	 * @example
	 * const user = await apiFetcher.post<User>('/users', { name: 'John' })
	 */
	async post<T, B = any>(url: string, body?: B, options?: ApiOptions): Promise<T> {
		return apiFetch<T>(url, 'POST', { ...options, body });
	},

	/**
	 * PUT 요청
	 * @example
	 * const user = await apiFetcher.put<User>('/users/1', { name: 'John' })
	 */
	async put<T, B = any>(url: string, body?: B, options?: ApiOptions): Promise<T> {
		return apiFetch<T>(url, 'PUT', { ...options, body });
	},

	/**
	 * PATCH 요청
	 * @example
	 * const user = await apiFetcher.patch<User>('/users/1', { name: 'John' })
	 */
	async patch<T, B = any>(url: string, body?: B, options?: ApiOptions): Promise<T> {
		return apiFetch<T>(url, 'PATCH', { ...options, body });
	},

	/**
	 * DELETE 요청
	 * @example
	 * const result = await apiFetcher.delete<void>('/users/1')
	 */
	async delete<T>(url: string, options?: ApiOptions): Promise<T> {
		return apiFetch<T>(url, 'DELETE', options);
	},
};
