/**
 * Sample API Service
 * 새로운 도메인의 API 서비스를 작성할 때 이 파일을 참고하세요.
 *
 * 패턴:
 * - apiFetcher를 통해 API 호출
 * - 공통 Pagination/Sort 상수 사용
 * - 각 메서드는 타입이 지정된 Promise 반환
 */

import type {
	SampleGetRequest,
	SampleGetResponse,
	SampleIdGetResponse,
	SamplePostRequest,
	SamplePostResponse,
	SampleIdPatchRequest,
} from './types';
import { apiFetcher } from '@/utils/api/fetcher';
import { DEFAULT_PAGINATION, DEFAULT_SORT } from '@/utils/constants/common';

export const SampleService = {
	/**
	 * Sample 목록 조회
	 */
	async getSamples(params?: SampleGetRequest): Promise<SampleGetResponse> {
		const request = {
			...params,
			pagination: JSON.stringify(params?.pagination || DEFAULT_PAGINATION),
			sort: JSON.stringify(params?.sort || DEFAULT_SORT),
		};

		return apiFetcher.get<SampleGetResponse>('/sample', { query: request });
	},

	/**
	 * Sample 상세 조회
	 */
	async getSampleById(id: string): Promise<SampleIdGetResponse> {
		return apiFetcher.get<SampleIdGetResponse>(`/sample/${id}`);
	},

	/**
	 * Sample 생성
	 */
	async createSample(payload: SamplePostRequest): Promise<SamplePostResponse> {
		return apiFetcher.post<SamplePostResponse>('/sample', payload);
	},

	/**
	 * Sample 수정
	 */
	async updateSample(id: string, payload: SampleIdPatchRequest): Promise<SampleIdGetResponse> {
		return apiFetcher.patch<SampleIdGetResponse>(`/sample/${id}`, payload);
	},

	/**
	 * Sample 삭제
	 */
	async deleteSample(id: string): Promise<undefined> {
		return apiFetcher.delete<undefined>(`/sample/${id}`);
	},
};
