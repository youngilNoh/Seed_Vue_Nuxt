import { apiInterceptorChain } from './interceptors';
import type { ApiResponse, ApiErrorResponse, ApiSuccessResponse, ApiErrorDetails } from '@/composables/api/types';
import { isApiSuccessResponse, isApiErrorResponse } from '@/composables/api/types';

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class ApiErrorHandler {
	static async processApiResponse<T>(
		response: ApiResponse<T>,
	): Promise<{ data: T | null; error: ApiErrorDetails | null }> {
		try {
			if (isApiSuccessResponse<T>(response)) {
				const processedResponse = await this.handleSuccessResponse(response);
				return { data: processedResponse.data, error: null };
			} else if (isApiErrorResponse(response)) {
				const errorDetails = await this.handleErrorResponse(response);
				return { data: null, error: errorDetails };
			} else {
				throw new Error('Invalid API response format');
			}
		} catch (error) {
			return this.handleUnexpectedError(error);
		}
	}

	private static async handleSuccessResponse<T>(response: ApiSuccessResponse<T>): Promise<ApiSuccessResponse<T>> {
		try {
			return apiInterceptorChain.executeResponseInterceptors(response);
		} catch (error) {
			throw new Error(`Response interceptor error: ${error}`);
		}
	}

	private static async handleErrorResponse(errorResponse: ApiErrorResponse): Promise<ApiErrorDetails> {
		await apiInterceptorChain.executeErrorInterceptors(errorResponse);

		return {
			errorCode: errorResponse.error.errorCode,
			message: errorResponse.error.message,
			stack: errorResponse.error.stack,
			statusCode: errorResponse.statusCode,
		};
	}

	private static handleUnexpectedError(error: any): { data: null; error: ApiErrorDetails } {
		const errorDetails: ApiErrorDetails = {
			errorCode: 'UNEXPECTED_ERROR',
			message: error?.message || 'An unexpected error occurred',
			stack: error?.stack || '',
			statusCode: error?.statusCode || 500,
		};

		const unexpectedErrorResponse: ApiErrorResponse = {
			statusCode: errorDetails.statusCode,
			error: { errorCode: errorDetails.errorCode, message: errorDetails.message, stack: errorDetails.stack || '' },
		};

		apiInterceptorChain.executeErrorInterceptors(unexpectedErrorResponse).catch(() => {});

		return { data: null, error: errorDetails };
	}

	static convertFetchError(fetchError: any): ApiErrorDetails {
		let statusCode = 500;
		let errorCode = 'FETCH_ERROR';
		let message = 'Network request failed';

		if (fetchError.response) {
			statusCode = fetchError.response.status || 500;
			message = fetchError.response.statusText || message;

			if (fetchError.response._data) {
				const responseData = fetchError.response._data;
				if (responseData.error) {
					errorCode = responseData.error.errorCode || errorCode;
					message = responseData.error.message || message;
				}
			}
		} else if (fetchError.cause) {
			if (fetchError.cause.code === 'TIMEOUT') {
				statusCode = 408;
				errorCode = 'REQUEST_TIMEOUT';
				message = 'Request timeout';
			} else if (fetchError.cause.code === 'NETWORK_ERROR') {
				statusCode = 0;
				errorCode = 'NETWORK_ERROR';
				message = 'Network connection failed';
			}
		}

		return { errorCode, message, stack: fetchError?.stack || '', statusCode };
	}

	static async retryWithBackoff<T>(
		fetchFn: () => Promise<T>,
		maxRetries: number = 3,
		baseDelay: number = 1000,
	): Promise<T> {
		let lastError: any;

		for (let attempt = 0; attempt <= maxRetries; attempt++) {
			try {
				return await fetchFn();
			} catch (error) {
				lastError = error;

				if (attempt === maxRetries) {
					throw error;
				}

				if (this.shouldNotRetry(error)) {
					throw error;
				}

				const delay = baseDelay * Math.pow(2, attempt);
				await new Promise(resolve => setTimeout(resolve, delay));
			}
		}

		throw lastError;
	}

	private static shouldNotRetry(error: any): boolean {
		const noRetryStatusCodes = [400, 401, 403, 404, 422];
		const statusCode = error?.statusCode || error?.response?.status;

		return noRetryStatusCodes.includes(statusCode);
	}
}

/**
 * API 에러 처리 헬퍼 함수들
 */

/**
 * 에러 상세 정보에서 사용자 친화적 메시지 생성
 */
export const getUserFriendlyErrorMessage = (error: ApiErrorDetails): string => {
	const { statusCode, errorCode, message } = error;

	// 상태 코드별 기본 메시지
	const statusMessages: Record<number, string> = {
		400: '잘못된 요청입니다.',
		401: '인증이 필요합니다.',
		403: '권한이 없습니다.',
		404: '요청한 리소스를 찾을 수 없습니다.',
		408: '요청 시간이 초과되었습니다.',
		429: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
		500: '서버에 문제가 발생했습니다.',
		502: '서버에 일시적인 문제가 발생했습니다.',
		503: '서비스를 사용할 수 없습니다.',
	};

	// 에러 코드별 특별 메시지
	const errorCodeMessages: Record<string, string> = {
		NETWORK_ERROR: '네트워크 연결을 확인해 주세요.',
		REQUEST_TIMEOUT: '요청 시간이 초과되었습니다. 다시 시도해 주세요.',
		UNEXPECTED_ERROR: '예상치 못한 오류가 발생했습니다.',
	};

	return errorCodeMessages[errorCode] || statusMessages[statusCode] || message;
};
