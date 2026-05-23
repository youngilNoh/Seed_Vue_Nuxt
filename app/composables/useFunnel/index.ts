/**
 * useFunnel Composable
 * Multi-step 흐름을 위한 상태 머신입니다.
 * Step 전환, 데이터 축적, 진행률 계산을 담당합니다.
 *
 * Composable은 "무엇을 보여줘야 하는 상황인지"를 알려주고,
 * Component는 "그 상황에서 무엇을 보여줄지"를 결정합니다.
 *
 * @example
 * ```ts
 * type Steps = 'basic-info' | 'detail-config' | 'confirm';
 *
 * const funnel = useFunnel<Steps>({
 *   steps: ['basic-info', 'detail-config', 'confirm'],
 *   onComplete: async (data) => {
 *     await createSample(data);
 *   },
 * });
 * ```
 */

import { ref, computed } from 'vue';
import type { Ref } from 'vue';
import type { FunnelOptions, FunnelReturn, StepDataAccumulator } from './types';

export function useFunnel<T extends string>(options: FunnelOptions<T>): FunnelReturn<T> {
	const { steps, initialStep, onComplete } = options;

	const initialIndex = initialStep ? steps.indexOf(initialStep) : 0;
	const stepIndex = ref(initialIndex >= 0 ? initialIndex : 0);
	const accumulatedData: Ref<StepDataAccumulator> = ref({});

	const currentStep = computed<T>(() => steps[stepIndex.value] as T);
	const currentStepIndex = computed(() => stepIndex.value);
	const stepData = computed<StepDataAccumulator>(() => accumulatedData.value);
	const progress = computed(() => ((stepIndex.value + 1) / steps.length) * 100);
	const isFirst = computed(() => stepIndex.value === 0);
	const isLast = computed(() => stepIndex.value === steps.length - 1);

	/**
	 * 다음 Step으로 이동
	 * 현재 Step의 데이터를 축적하고, 마지막이면 onComplete 호출
	 */
	async function next(data?: Record<string, unknown>) {
		const stepName = steps[stepIndex.value] as string;

		if (data) {
			accumulatedData.value = { ...accumulatedData.value, [stepName]: data };
		}

		if (isLast.value) {
			await onComplete?.(accumulatedData.value);
		} else {
			stepIndex.value++;
		}
	}

	/**
	 * 이전 Step으로 이동
	 */
	function prev() {
		if (!isFirst.value) {
			stepIndex.value--;
		}
	}

	/**
	 * 특정 Step으로 직접 이동
	 */
	function goTo(step: T) {
		const index = steps.indexOf(step);
		if (index >= 0) {
			stepIndex.value = index;
		}
	}

	return { currentStep, currentStepIndex, stepData, next, prev, goTo, progress, isFirst, isLast };
}
