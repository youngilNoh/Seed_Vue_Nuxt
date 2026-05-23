/**
 * Sample Store Getters
 * 상태에서 파생된 계산 값을 정의합니다.
 * 새로운 스토어의 getters를 작성할 때 이 파일을 참고하세요.
 */

import type { SampleStoreState } from '@/stores/modules/sample/types';
import type { Sample } from '@/utils/api/sample/types';

export const sampleGetters = {
	/**
	 * Sample 목록
	 */
	getSamples: (state: SampleStoreState): Sample[] => state.samples,

	/**
	 * 선택된 Sample
	 */
	getSelectedSample: (state: SampleStoreState): Sample | null => state.selectedSample,

	/**
	 * Pagination
	 */
	getTotalCount: (state: SampleStoreState): number => state.totalCount,

	getCurrentPage: (state: SampleStoreState): number => state.currentPage,

	getTotalPages: (state: SampleStoreState): number => state.totalPages,

	getRowLimit: (state: SampleStoreState): number => state.rowLimit,

	/**
	 * Loading & Error State
	 */
	isLoading: (state: SampleStoreState): boolean => state.loading,

	getError: (state: SampleStoreState): string | null => state.error,
};
