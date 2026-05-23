/**
 * 공통 상수 정의
 * 프로젝트 전역에서 사용되는 공통 상수를 정의합니다.
 */

/**
 * Pagination 기본 설정
 */
export const PAGINATION_DEFAULT_ROW_LIMIT = 20 as const;
export const PAGINATION_DEFAULT_ROW_LIMIT_10 = 10 as const;
export const PAGINATION_DEFAULT_CURRENT_PAGE = 1 as const;
export const PAGINATION_DEFAULT_PAGE_COUNT = 1 as const;
export const PAGINATION_DEFAULT_TOTAL_COUNT = 0 as const;

/**
 * Pagination 객체
 */
export const DEFAULT_PAGINATION = {
	page: PAGINATION_DEFAULT_CURRENT_PAGE,
	limit: PAGINATION_DEFAULT_ROW_LIMIT,
} as const;

export const DEFAULT_PAGINATION_10 = { page: PAGINATION_DEFAULT_CURRENT_PAGE, limit: PAGINATION_DEFAULT_ROW_LIMIT_10 };

/**
 * 기본 정렬 설정
 */
export const DEFAULT_SORT = { createdAt: 'desc' } as const;

/**
 * Translation용 특수 Pagination (더 많은 데이터 로드)
 */
export const FETCH_ALL_LANGUAGE_TRANSLATION_PAGINATION = { page: PAGINATION_DEFAULT_CURRENT_PAGE, limit: 200 } as const;

/**
 * 타입 정의
 */
export type PaginationConfig = typeof DEFAULT_PAGINATION;
export type SortConfig = typeof DEFAULT_SORT;

/**
 * Language-translation용 특수 Pagination (더 많은 데이터 로드)
 */
export const LANGUAGE_TRANSLATION_DEFAULT_PAGINATION = { page: 1, limit: 40 };
