<script setup lang="ts">
/**
 * Sample 생성 페이지 (Funnel 패턴)
 * useFunnel을 활용한 Multi-step 생성 폼입니다.
 * 새로운 도메인의 Funnel 생성 페이지를 작성할 때 이 파일을 참고하세요.
 *
 * 구조:
 * - useFunnel<CreateSteps>() 호출
 * - v-if 기반 3개 Step 영역 직접 렌더링
 *   - 'basic-info': name, description 입력 (Zod + vee-validate)
 *   - 'detail-config': status 선택 + 이전 step 요약
 *   - 'confirm': 전체 데이터 확인 + 제출
 * - onComplete: sampleStore.createSample() → router.push('/sample')
 */
import { toTypedSchema } from '@vee-validate/zod';
import { useForm, useField } from 'vee-validate';
import { ref } from 'vue';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useAlert } from '@/composables/useAlert';
import { useFunnel } from '@/composables/useFunnel';
import type { StepDataAccumulator } from '@/composables/useFunnel/types';
import { useSampleStore } from '~/stores/modules/sample';

const router = useRouter();
const sampleStore = useSampleStore();
const alert = useAlert();

/** Step 정의 */
type CreateSteps = 'basic-info' | 'detail-config' | 'confirm';

const isSubmitting = ref(false);

/** Funnel 초기화 */
const funnel = useFunnel<CreateSteps>({
	steps: ['basic-info', 'detail-config', 'confirm'],
	onComplete: async (data: StepDataAccumulator) => {
		isSubmitting.value = true;
		try {
			const basicInfo = data['basic-info'] || {};

			await sampleStore.createSample({ name: basicInfo.name as string, description: basicInfo.description as string });
			alert.success('생성 완료', `${basicInfo.name}이(가) 생성되었습니다.`);
			router.push('/sample');
		} catch {
			alert.error('생성 실패', '생성 중 오류가 발생했습니다.');
		} finally {
			isSubmitting.value = false;
		}
	},
});

/** Step 라벨 */
const stepLabels: Record<CreateSteps, string> = {
	'basic-info': '기본 정보',
	'detail-config': '상세 설정',
	'confirm': '확인',
};

// ─── Step 1: Basic Info ────────────────────────────────────

const basicInfoSchema = toTypedSchema(
	z.object({ name: z.string().min(1, '이름을 입력해주세요'), description: z.string().min(1, '설명을 입력해주세요') }),
);

const { handleSubmit: handleBasicInfoSubmit } = useForm({ validationSchema: basicInfoSchema });

const { value: nameValue, errorMessage: nameError } = useField<string>('name');
const { value: descriptionValue, errorMessage: descriptionError } = useField<string>('description');

const onBasicInfoNext = handleBasicInfoSubmit(async (values) => {
	await funnel.next(values);
});

// ─── Step 2: Detail Config ─────────────────────────────────

const selectedStatus = ref<'active' | 'inactive'>('active');

async function onDetailConfigNext() {
	await funnel.next({ status: selectedStatus.value });
}

// ─── Step 3: Confirm ───────────────────────────────────────

async function onConfirmSubmit() {
	await funnel.next();
}

/** 목록으로 돌아가기 */
function goBack() {
	router.push('/sample');
}
</script>

<template>
	<div class="mx-auto flex max-w-2xl flex-col gap-6">
		<!-- Header -->
		<div>
			<h1 class="text-2xl font-bold tracking-tight">
				Sample 생성
			</h1>
			<p class="text-muted-foreground">
				단계별로 Sample 정보를 입력합니다.
			</p>
		</div>

		<!-- Progress -->
		<div class="flex flex-col gap-2">
			<div class="flex justify-between text-sm text-muted-foreground">
				<span>{{ stepLabels[funnel.currentStep.value] }}</span>
				<span>{{ funnel.currentStepIndex.value + 1 }} / 3</span>
			</div>
			<Progress
				:model-value="funnel.progress.value"
				class="h-2"
			/>
		</div>

		<!-- Step 1: Basic Info -->
		<Card v-if="funnel.currentStep.value === 'basic-info'">
			<CardHeader>
				<CardTitle>기본 정보</CardTitle>
				<CardDescription>Sample의 이름과 설명을 입력하세요.</CardDescription>
			</CardHeader>
			<form @submit.prevent="onBasicInfoNext">
				<CardContent class="flex flex-col gap-4">
					<div class="flex flex-col gap-2">
						<Label for="name">이름</Label>
						<Input
							id="name"
							v-model="nameValue"
							placeholder="Sample 이름을 입력하세요"
						/>
						<p
							v-if="nameError"
							class="text-sm text-destructive"
						>
							{{ nameError }}
						</p>
					</div>
					<div class="flex flex-col gap-2">
						<Label for="description">설명</Label>
						<Input
							id="description"
							v-model="descriptionValue"
							placeholder="설명을 입력하세요"
						/>
						<p
							v-if="descriptionError"
							class="text-sm text-destructive"
						>
							{{ descriptionError }}
						</p>
					</div>
				</CardContent>
				<CardFooter class="flex justify-between">
					<Button
						type="button"
						variant="outline"
						@click="goBack"
					>
						취소
					</Button>
					<Button type="submit">
						다음
					</Button>
				</CardFooter>
			</form>
		</Card>

		<!-- Step 2: Detail Config -->
		<Card v-if="funnel.currentStep.value === 'detail-config'">
			<CardHeader>
				<CardTitle>상세 설정</CardTitle>
				<CardDescription>상태를 설정하고 이전 입력을 확인하세요.</CardDescription>
			</CardHeader>
			<CardContent class="flex flex-col gap-4">
				<!-- 이전 Step 요약 -->
				<div class="rounded-md border bg-muted/50 p-3">
					<p class="text-sm font-medium text-muted-foreground">
						이전 단계 입력
					</p>
					<p class="text-sm">
						이름: {{ funnel.stepData.value['basic-info']?.name }}
					</p>
					<p class="text-sm">
						설명: {{ funnel.stepData.value['basic-info']?.description }}
					</p>
				</div>

				<Separator />

				<div class="flex flex-col gap-2">
					<Label for="status">상태</Label>
					<select
						id="status"
						v-model="selectedStatus"
						class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
					>
						<option value="active">
							Active
						</option>
						<option value="inactive">
							Inactive
						</option>
					</select>
				</div>
			</CardContent>
			<CardFooter class="flex justify-between">
				<Button
					type="button"
					variant="outline"
					@click="funnel.prev()"
				>
					이전
				</Button>
				<Button
					type="button"
					@click="onDetailConfigNext"
				>
					다음
				</Button>
			</CardFooter>
		</Card>

		<!-- Step 3: Confirm -->
		<Card v-if="funnel.currentStep.value === 'confirm'">
			<CardHeader>
				<CardTitle>확인</CardTitle>
				<CardDescription>입력한 정보를 확인하고 제출하세요.</CardDescription>
			</CardHeader>
			<CardContent>
				<dl class="flex flex-col gap-3 text-sm">
					<div class="flex justify-between">
						<dt class="font-medium text-muted-foreground">
							이름
						</dt>
						<dd>{{ funnel.stepData.value['basic-info']?.name }}</dd>
					</div>
					<Separator />
					<div class="flex justify-between">
						<dt class="font-medium text-muted-foreground">
							설명
						</dt>
						<dd>{{ funnel.stepData.value['basic-info']?.description }}</dd>
					</div>
					<Separator />
					<div class="flex justify-between">
						<dt class="font-medium text-muted-foreground">
							상태
						</dt>
						<dd>{{ funnel.stepData.value['detail-config']?.status }}</dd>
					</div>
				</dl>
			</CardContent>
			<CardFooter class="flex justify-between">
				<Button
					type="button"
					variant="outline"
					@click="funnel.prev()"
				>
					이전
				</Button>
				<Button
					type="button"
					:disabled="isSubmitting"
					@click="onConfirmSubmit"
				>
					{{ isSubmitting ? '처리 중...' : '제출' }}
				</Button>
			</CardFooter>
		</Card>
	</div>
</template>
