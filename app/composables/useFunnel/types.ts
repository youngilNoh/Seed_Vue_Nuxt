/**
 * useFunnel Composable 타입 정의
 * Multi-step 흐름(생성 폼, 회원가입 등)을 위한 Funnel 상태 머신 타입.
 * 새로운 Funnel을 생성할 때 이 타입을 참고하세요.
 */

import type { ComputedRef } from 'vue';

/**
 * Step 간 축적되는 데이터
 * key: step 이름, value: 해당 step에서 수집된 데이터
 */
export type StepDataAccumulator = Record<string, Record<string, unknown>>;

/**
 * useFunnel 옵션
 */
export interface FunnelOptions<T extends string> {
	/** Step 목록 (순서대로) */
	steps: T[];
	/** 초기 Step (기본값: steps[0]) */
	initialStep?: T;
	/** 마지막 Step에서 next() 호출 시 실행되는 콜백 */
	onComplete?: (data: StepDataAccumulator) => Promise<void> | void;
}

/**
 * useFunnel 반환 타입
 */
export interface FunnelReturn<T extends string> {
	/** 현재 Step */
	currentStep: ComputedRef<T>;
	/** 현재 Step 인덱스 */
	currentStepIndex: ComputedRef<number>;
	/** 축적된 데이터 */
	stepData: ComputedRef<StepDataAccumulator>;
	/** 다음 Step으로 이동 (데이터 축적 가능) */
	next: (data?: Record<string, unknown>) => Promise<void>;
	/** 이전 Step으로 이동 */
	prev: () => void;
	/** 특정 Step으로 직접 이동 */
	goTo: (step: T) => void;
	/** 진행률 (0~100) */
	progress: ComputedRef<number>;
	/** 첫 번째 Step 여부 */
	isFirst: ComputedRef<boolean>;
	/** 마지막 Step 여부 */
	isLast: ComputedRef<boolean>;
}
