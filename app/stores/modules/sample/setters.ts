/**
 * Sample Store Setters
 * 상태 변경 함수를 정의합니다. 불변성을 유지하며 상태를 업데이트합니다.
 * 새로운 스토어의 setters를 작성할 때 이 파일을 참고하세요.
 */

import type { SampleStoreState } from '@/stores/modules/sample/types';
import type { Sample, SampleGetResponse } from '@/utils/api/sample/types';

export const sampleSetters = {
	/**
	 * Sample 목록 설정
	 */
	setSamples(state: SampleStoreState, samples: Sample[]) {
		state.samples = samples;
	},

	/**
	 * 선택된 Sample 설정
	 */
	setSelectedSample(state: SampleStoreState, sample: Sample | null) {
		state.selectedSample = sample;
	},

	/**
	 * Sample 목록 응답 전체 설정
	 */
	setSamplesResponse(state: SampleStoreState, response: SampleGetResponse | null) {
		state.samplesResponse = response;
		if (response) {
			state.samples = response.rows;
			state.totalCount = response.count;
		}
	},

	/**
	 * Pagination
	 */
	setTotalCount(state: SampleStoreState, totalCount: number) {
		state.totalCount = totalCount;
	},

	setCurrentPage(state: SampleStoreState, currentPage: number) {
		state.currentPage = currentPage;
	},

	setTotalPages(state: SampleStoreState, totalPages: number) {
		state.totalPages = totalPages;
	},

	setRowLimit(state: SampleStoreState, rowLimit: number) {
		state.rowLimit = rowLimit;
	},

	/**
	 * Loading & Error State
	 */
	setLoading(state: SampleStoreState, loading: boolean) {
		state.loading = loading;
	},

	setError(state: SampleStoreState, error: string | null) {
		state.error = error;
	},

	/**
	 * Utility
	 */
	clearError(state: SampleStoreState) {
		state.error = null;
	},

	clearState(state: SampleStoreState) {
		state.samples = [];
		state.selectedSample = null;
		state.samplesResponse = null;
		state.totalCount = 0;
		state.currentPage = 1;
		state.totalPages = 1;
		state.loading = false;
		state.error = null;
	},
};
