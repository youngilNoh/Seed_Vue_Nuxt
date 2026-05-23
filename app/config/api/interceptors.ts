import { toast } from 'vue-sonner';
import { isApiDebugMode } from './config';
import type { ApiErrorResponse, ApiSuccessResponse } from '@/composables/api/types';
import { useLogger } from '~/composables/useLogger';

export type RequestInterceptor = (config: any) => any | Promise<any>;
export type ResponseInterceptor<T = any> = (response: ApiSuccessResponse<T>) => ApiSuccessResponse<T>;
export type ErrorInterceptor = (error: ApiErrorResponse) => Promise<never> | ApiErrorResponse;

/**
 * 인터셉터 체인 관리자
 */
class ApiInterceptorChain {
	private requestInterceptors: RequestInterceptor[] = [];
	private responseInterceptors: ResponseInterceptor[] = [];
	private errorInterceptors: ErrorInterceptor[] = [];

	addRequestInterceptor(interceptor: RequestInterceptor) {
		this.requestInterceptors.push(interceptor);
	}

	addResponseInterceptor(interceptor: ResponseInterceptor) {
		this.responseInterceptors.push(interceptor);
	}

	addErrorInterceptor(interceptor: ErrorInterceptor) {
		this.errorInterceptors.push(interceptor);
	}

	async executeRequestInterceptors(config: any): Promise<any> {
		let processedConfig = config;

		for (const interceptor of this.requestInterceptors) {
			processedConfig = await interceptor(processedConfig);
		}

		return processedConfig;
	}

	executeResponseInterceptors<T>(response: ApiSuccessResponse<T>): ApiSuccessResponse<T> {
		return this.responseInterceptors.reduce((acc, interceptor) => {
			return interceptor(acc);
		}, response);
	}

	async executeErrorInterceptors(error: ApiErrorResponse): Promise<void> {
		for (const interceptor of this.errorInterceptors) {
			try {
				await interceptor(error);
			} catch {
				// ignore interceptor error
			}
		}
	}

	clear() {
		this.requestInterceptors = [];
		this.responseInterceptors = [];
		this.errorInterceptors = [];
	}
}

export const apiInterceptorChain = new ApiInterceptorChain();

/**
 * Request 인터셉터들
 */

// 요청 로깅 인터셉터
const requestLoggingInterceptor: RequestInterceptor = (config) => {
	if (isApiDebugMode()) {
		const { logger } = useLogger();
		logger.debug('API 요청 시작', {
			method: config.method?.toUpperCase(),
			endpoint: `${config.baseURL}${config.url || ''}`,
		});
	}
	return config;
};

/**
 * Response 인터셉터들
 */

// 응답 로깅 인터셉터
const responseLoggingInterceptor: ResponseInterceptor = (response) => {
	if (isApiDebugMode()) {
		const { logger } = useLogger();
		const duration = Date.now() - (response as any).metadata?.startTime || 0;
		logger.info('API 요청 성공', {
			statusCode: response.statusCode,
			duration,
			dataSize: JSON.stringify(response.data).length,
		});
	}
	return response;
};

/**
 * Error 인터셉터들
 */

// 에러 로깅 인터셉터
const errorLoggingInterceptor: ErrorInterceptor = (error) => {
	if (isApiDebugMode()) {
		const { logger } = useLogger();
		logger.error('API 요청 실패', {
			statusCode: error.statusCode,
			errorCode: error.error.errorCode,
			message: error.error.message,
			stack: error.error.stack,
		});
	}
	return error;
};

// 에러 알림 인터셉터
const toastErrorInterceptor: ErrorInterceptor = (error) => {
	const { statusCode, error: errorDetails } = error;

	toast.error(`[${statusCode}] ${errorDetails.errorCode}`, { description: errorDetails.message });

	return error;
};

export const setupDefaultApiInterceptors = () => {
	// Request 인터셉터
	apiInterceptorChain.addRequestInterceptor(requestLoggingInterceptor);

	// Response 인터셉터
	apiInterceptorChain.addResponseInterceptor(responseLoggingInterceptor);

	// Error 인터셉터
	apiInterceptorChain.addErrorInterceptor(errorLoggingInterceptor);
	apiInterceptorChain.addErrorInterceptor(toastErrorInterceptor);
};
