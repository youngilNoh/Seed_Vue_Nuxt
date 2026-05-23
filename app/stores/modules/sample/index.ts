/**
 * Sample Store 정의
 * Pinia 5-File 패턴의 중심 파일입니다.
 * 새로운 스토어를 생성할 때 이 파일을 참고하세요.
 */

import { defineStore } from 'pinia';
import { sampleActions } from './actions';
import { sampleGetters } from './getters';
import type { SampleStoreState } from './types';
import {
	PAGINATION_DEFAULT_CURRENT_PAGE,
	PAGINATION_DEFAULT_PAGE_COUNT,
	PAGINATION_DEFAULT_ROW_LIMIT,
	PAGINATION_DEFAULT_TOTAL_COUNT,
} from '@/utils/constants/common';

export const useSampleStore = defineStore('sample', {
	state: (): SampleStoreState => ({
		samples: [],
		selectedSample: null,
		samplesResponse: null,

		// Pagination
		totalCount: PAGINATION_DEFAULT_TOTAL_COUNT,
		currentPage: PAGINATION_DEFAULT_CURRENT_PAGE,
		totalPages: PAGINATION_DEFAULT_PAGE_COUNT,
		rowLimit: PAGINATION_DEFAULT_ROW_LIMIT,

		// State
		loading: false,
		error: null,
	}),

	getters: sampleGetters,
	actions: sampleActions,
});
