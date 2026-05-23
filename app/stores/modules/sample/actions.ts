/**
 * Sample Store Actions
 * 비동기 API 호출과 비즈니스 로직을 정의합니다.
 * 새로운 스토어의 actions를 작성할 때 이 파일을 참고하세요.
 */

import { sampleSetters } from './setters';
import type {
	SampleStoreState,
	CreateSampleData,
	UpdateSampleData,
	SampleFilterOptions,
} from '@/stores/modules/sample/types';
import { SampleService } from '@/utils/api/sample/service';
import type { SampleGetRequest } from '@/utils/api/sample/types';
import { DEFAULT_PAGINATION } from '@/utils/constants/common';

export const sampleActions = {
	/**
	 * Sample 목록 조회
	 */
	async fetchSamples(this: SampleStoreState, params?: SampleGetRequest) {
		sampleSetters.setLoading(this, true);
		sampleSetters.setError(this, null);

		try {
			const data = await SampleService.getSamples(params);

			sampleSetters.setSamples(this, data.rows);

			const count = data.count;
			const limit: number = params?.pagination?.limit || DEFAULT_PAGINATION.limit;
			const page: number = params?.pagination?.page || DEFAULT_PAGINATION.page;
			sampleSetters.setTotalCount(this, count);
			sampleSetters.setTotalPages(this, Math.ceil(count / limit));
			sampleSetters.setCurrentPage(this, page);
			sampleSetters.setRowLimit(this, limit);
		} catch (error: unknown) {
			sampleSetters.setError(this, error instanceof Error ? error.message : String(error));
		} finally {
			sampleSetters.setLoading(this, false);
		}
	},

	/**
	 * Sample 상세 조회
	 */
	async fetchSampleById(this: SampleStoreState, sampleId: string) {
		sampleSetters.setLoading(this, true);
		sampleSetters.setError(this, null);

		try {
			const data = await SampleService.getSampleById(sampleId);
			sampleSetters.setSelectedSample(this, data);
		} catch (error: unknown) {
			sampleSetters.setError(this, error instanceof Error ? error.message : String(error));
		} finally {
			sampleSetters.setLoading(this, false);
		}
	},

	/**
	 * Sample 생성
	 */
	async createSample(this: SampleStoreState, sampleData: CreateSampleData) {
		sampleSetters.setLoading(this, true);
		sampleSetters.setError(this, null);

		try {
			await SampleService.createSample(sampleData);
		} catch (error: unknown) {
			sampleSetters.setError(this, error instanceof Error ? error.message : String(error));
			throw error;
		} finally {
			sampleSetters.setLoading(this, false);
		}
	},

	/**
	 * Sample 수정
	 */
	async updateSample(this: SampleStoreState, sampleId: string, updateData: UpdateSampleData) {
		sampleSetters.setLoading(this, true);
		sampleSetters.setError(this, null);

		try {
			await SampleService.updateSample(sampleId, updateData);

			if (this.selectedSample && this.selectedSample.sampleId === sampleId) {
				await sampleActions.fetchSampleById.call(this, sampleId);
			}
		} catch (error: unknown) {
			sampleSetters.setError(this, error instanceof Error ? error.message : String(error));
			throw error;
		} finally {
			sampleSetters.setLoading(this, false);
		}
	},

	/**
	 * Sample 삭제
	 */
	async deleteSample(this: SampleStoreState, sampleId: string) {
		sampleSetters.setLoading(this, true);
		sampleSetters.setError(this, null);

		try {
			await SampleService.deleteSample(sampleId);
		} catch (error: unknown) {
			sampleSetters.setError(this, error instanceof Error ? error.message : String(error));
			throw error;
		} finally {
			sampleSetters.setLoading(this, false);
		}
	},

	/**
	 * 페이지 변경
	 */
	async changePage(this: SampleStoreState, page: number, filters?: SampleFilterOptions) {
		await sampleActions.fetchSamples.call(this, { pagination: { page, limit: this.rowLimit }, ...filters });
	},

	/**
	 * 페이지 크기 변경
	 */
	async changePageSize(this: SampleStoreState, limit: number, filters?: SampleFilterOptions) {
		await sampleActions.fetchSamples.call(this, { pagination: { page: 1, limit }, ...filters });
	},

	/**
	 * 상태 초기화
	 */
	clearState(this: SampleStoreState) {
		sampleSetters.clearState(this);
	},

	/**
	 * 에러 상태 초기화
	 */
	clearError(this: SampleStoreState) {
		sampleSetters.clearError(this);
	},
};
