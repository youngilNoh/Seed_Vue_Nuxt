/**
 * API 공통 타입 정의
 * API 통신에 필요한 공통 인터페이스를 정의합니다.
 */

/**
 * API 요청 옵션
 */
export interface ApiOptions {
	headers?: Record<string, string>;
	timeout?: number;
	retry?: number;
	cache?: boolean;
	credentials?: 'include' | 'omit' | 'same-origin';
	skipAuth?: boolean;
}

/**
 * Pagination 인터페이스
 */
export interface Pagination {
	page: number;
	limit: number;
}

/**
 * API 성공 응답
 */
export interface ApiSuccessResponse<T> {
	statusCode: number;
	data: T;
}

/**
 * API 에러 응답
 */
export interface ApiErrorResponse {
	statusCode: number;
	error: { errorCode: string; message: string; stack: string };
}

/**
 * API 에러 상세 정보
 */
export interface ApiErrorDetails {
	errorCode: string;
	message: string;
	stack: string;
	statusCode: number;
}

/**
 * API 응답 Union 타입
 */
export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/**
 * 타입 가드: 성공 응답 확인
 */
export function isApiSuccessResponse<T>(response: ApiResponse<T>): response is ApiSuccessResponse<T> {
	return 'data' in response && !('error' in response);
}

/**
 * 타입 가드: 에러 응답 확인
 */
export function isApiErrorResponse<T>(response: ApiResponse<T>): response is ApiErrorResponse {
	return 'error' in response;
}
