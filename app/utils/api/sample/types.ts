/**
 * Sample API 타입 정의
 * 새로운 도메인의 API 타입을 정의할 때 이 파일을 참고하세요.
 */

import type { Pagination } from '@/composables/api/types';

/**
 * Sort 방향
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Sample 엔티티
 */
export interface Sample {
	sampleId: string;
	name: string;
	description: string;
	status: 'active' | 'inactive';
	createdAt: string;
	updatedAt: string;
}

/**
 * Sort 가능한 필드
 */
type SampleSortableFields = 'createdAt' | 'name' | 'status';
export type SampleSort = { [key in SampleSortableFields]?: SortDirection };

/**
 * GET /sample 요청
 */
export interface SampleGetRequest {
	pagination?: Pagination;
	name?: string;
	description?: string;
	status?: 'active' | 'inactive';
	sort?: SampleSort;
}

/**
 * GET /sample 응답
 */
export interface SampleGetResponse {
	rows: Sample[];
	count: number;
}

/**
 * GET /sample/:id 응답
 */
export type SampleIdGetResponse = Sample;

/**
 * POST /sample 요청
 */
export interface SamplePostRequest {
	name: string;
	description: string;
}

/**
 * POST /sample 응답
 */
export type SamplePostResponse = Sample;

/**
 * PATCH /sample/:id 요청
 */
export interface SampleIdPatchRequest {
	name?: string;
	description?: string;
	status?: 'active' | 'inactive';
}
