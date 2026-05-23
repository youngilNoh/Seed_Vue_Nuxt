/**
 * Sample Store 타입 정의
 * 새로운 도메인의 스토어 타입을 정의할 때 이 파일을 참고하세요.
 */

import type { Sample, SampleGetResponse, SamplePostRequest, SampleIdPatchRequest } from '@/utils/api/sample/types';

/**
 * Sample Store State 인터페이스
 */
export interface SampleStoreState {
	/** Sample 목록 */
	samples: Sample[];
	/** 선택된 Sample */
	selectedSample: Sample | null;
	/** API 응답 전체 데이터 */
	samplesResponse: SampleGetResponse | null;

	/** Pagination */
	totalCount: number;
	currentPage: number;
	totalPages: number;
	rowLimit: number;

	/** State */
	loading: boolean;
	error: string | null;
}

/**
 * 생성 요청 타입 (re-export)
 */
export type CreateSampleData = SamplePostRequest;

/**
 * 수정 요청 타입 (re-export)
 */
export type UpdateSampleData = SampleIdPatchRequest;

/**
 * 필터 옵션
 */
export interface SampleFilterOptions {
	name?: string;
	description?: string;
	status?: 'active' | 'inactive';
}
