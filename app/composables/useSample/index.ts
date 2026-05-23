/**
 * useSample Composable
 * Sample 도메인의 공통 로직을 캡슐화합니다.
 * 새로운 composable을 작성할 때 이 파일을 참고하세요.
 *
 * Composable vs Utility:
 * - Composable: Vue Composition API 사용, 반응형 상태 관리, 라이프사이클 훅 사용 가능
 * - Utility: 순수 함수, Vue 의존성 없음, 프레임워크 비의존적
 */

import { computed } from 'vue';
import { useSampleStore } from '~/stores/modules/sample';

export function useSample() {
	const sampleStore = useSampleStore();

	/**
	 * Sample 목록 (반응형)
	 */
	const samples = computed(() => sampleStore.getSamples);

	/**
	 * 선택된 Sample (반응형)
	 */
	const selectedSample = computed(() => sampleStore.getSelectedSample);

	/**
	 * 로딩 상태
	 */
	const isLoading = computed(() => sampleStore.isLoading);

	/**
	 * 에러 상태
	 */
	const error = computed(() => sampleStore.getError);

	/**
	 * Sample 목록 조회
	 */
	const fetchSamples = async (request = {}) => {
		await sampleStore.fetchSamples(request);
	};

	/**
	 * Sample 상세 조회
	 */
	const fetchSampleById = async (id: string) => {
		await sampleStore.fetchSampleById(id);
	};

	return {
		// 반응형 상태
		samples,
		selectedSample,
		isLoading,
		error,

		// 메서드
		fetchSamples,
		fetchSampleById,
	};
}
