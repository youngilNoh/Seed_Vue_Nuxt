<script setup lang="ts">
/**
 * Sample 목록 페이지
 * CRUD 목록 + 필터/상세/삭제를 인라인으로 처리합니다.
 * 새로운 도메인의 목록 페이지를 작성할 때 이 파일을 참고하세요.
 */
import { ref, onMounted } from 'vue';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAlert } from '@/composables/useAlert';
import { useSample } from '@/composables/useSample';
import type { Sample } from '@/utils/api/sample/types';
import { SAMPLE_TABLE_DEFAULT_COLUMNS, SAMPLE_TABLE_DEFAULT_FILTERS } from '@/utils/constants/sample';
import { useSampleStore } from '~/stores/modules/sample';

const router = useRouter();
const sampleStore = useSampleStore();
const { samples, isLoading, error } = useSample();
const alert = useAlert();

/** 필터 상태 */
const filterName = ref('');
const filterStatus = ref<'active' | 'inactive' | ''>('');

/** 상세 보기 상태 */
const detailSample = ref<Sample | null>(null);

/** 삭제 Dialog 상태 */
const deleteDialogOpen = ref(false);
const deleteTarget = ref<Sample | null>(null);

/** 목록 조회 */
async function fetchList() {
	const params: Record<string, unknown> = {};
	if (filterName.value) params.name = filterName.value;
	if (filterStatus.value) params.status = filterStatus.value;
	await sampleStore.fetchSamples(params);
}

/** 필터 적용 */
function applyFilter() {
	fetchList();
}

/** 필터 초기화 */
function resetFilter() {
	filterName.value = '';
	filterStatus.value = '';
	fetchList();
}

/** 행 클릭 → 상세 보기 */
function handleRowClick(sample: Sample) {
	detailSample.value = detailSample.value?.sampleId === sample.sampleId ? null : sample;
}

/** 삭제 확인 Dialog 열기 */
function openDeleteDialog(sample: Sample) {
	deleteTarget.value = sample;
	deleteDialogOpen.value = true;
}

/** 삭제 실행 */
async function confirmDelete() {
	if (!deleteTarget.value) return;

	try {
		await sampleStore.deleteSample(deleteTarget.value.sampleId);
		alert.success('삭제 완료', `${deleteTarget.value.name}이(가) 삭제되었습니다.`);
		deleteDialogOpen.value = false;
		deleteTarget.value = null;
		detailSample.value = null;
		await fetchList();
	} catch {
		alert.error('삭제 실패', '삭제 중 오류가 발생했습니다.');
	}
}

/** 생성 페이지 이동 */
function goToCreate() {
	router.push('/sample/create');
}

/** 필터 메타 정보 */
const nameFilter = SAMPLE_TABLE_DEFAULT_FILTERS[0] as (typeof SAMPLE_TABLE_DEFAULT_FILTERS)[number];
const statusFilter = SAMPLE_TABLE_DEFAULT_FILTERS[1] as (typeof SAMPLE_TABLE_DEFAULT_FILTERS)[number];

/** 표시할 컬럼 (isHidden 제외) */
const visibleColumns = SAMPLE_TABLE_DEFAULT_COLUMNS.filter(col => !col.isHidden);

onMounted(() => {
	fetchList();
});
</script>

<template>
	<div class="flex flex-col gap-6">
		<!-- Header -->
		<div class="flex items-center justify-between">
			<div>
				<h1 class="text-2xl font-bold tracking-tight">
					Sample 관리
				</h1>
				<p class="text-muted-foreground">
					Sample 데이터를 조회하고 관리합니다.
				</p>
			</div>
			<Button @click="goToCreate">
				생성
			</Button>
		</div>

		<!-- Filter -->
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-end gap-4">
					<div class="flex-1">
						<label class="text-sm font-medium">{{ nameFilter.label }}</label>
						<Input
							v-model="filterName"
							:placeholder="nameFilter.placeholder"
							class="mt-1"
						/>
					</div>
					<div class="flex-1">
						<label class="text-sm font-medium">{{ statusFilter.label }}</label>
						<select
							v-model="filterStatus"
							class="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
						>
							<option value="">
								전체
							</option>
							<option value="active">
								Active
							</option>
							<option value="inactive">
								Inactive
							</option>
						</select>
					</div>
					<div class="flex gap-2">
						<Button
							variant="outline"
							@click="resetFilter"
						>
							초기화
						</Button>
						<Button @click="applyFilter">
							검색
						</Button>
					</div>
				</div>
			</CardContent>
		</Card>

		<!-- Error -->
		<div
			v-if="error"
			class="rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive"
		>
			{{ error }}
		</div>

		<!-- Table -->
		<Card>
			<CardContent class="p-0">
				<div class="relative overflow-x-auto">
					<!-- Loading overlay -->
					<div
						v-if="isLoading"
						class="absolute inset-0 z-10 flex items-center justify-center bg-background/50"
					>
						<span class="text-sm text-muted-foreground">로딩 중...</span>
					</div>

					<table class="w-full text-sm">
						<thead class="border-b bg-muted/50">
							<tr>
								<th
									v-for="col in visibleColumns"
									:key="col.key"
									class="px-4 py-3 text-left font-medium text-muted-foreground"
								>
									{{ col.label }}
								</th>
								<th class="px-4 py-3 text-right font-medium text-muted-foreground">
									Actions
								</th>
							</tr>
						</thead>
						<tbody>
							<tr v-if="samples.length === 0 && !isLoading">
								<td
									:colspan="visibleColumns.length + 1"
									class="px-4 py-8 text-center text-muted-foreground"
								>
									데이터가 없습니다.
								</td>
							</tr>
							<tr
								v-for="sample in samples"
								:key="sample.sampleId"
								class="border-b transition-colors hover:bg-muted/50 cursor-pointer"
								:class="{ 'bg-muted/30': detailSample?.sampleId === sample.sampleId }"
								@click="handleRowClick(sample)"
							>
								<td class="px-4 py-3">
									{{ sample.name }}
								</td>
								<td class="px-4 py-3">
									<Badge :variant="sample.status === 'active' ? 'default' : 'secondary'">
										{{ sample.status }}
									</Badge>
								</td>
								<td class="px-4 py-3">
									{{ sample.createdAt }}
								</td>
								<td class="px-4 py-3">
									{{ sample.updatedAt }}
								</td>
								<td class="px-4 py-3">
									{{ sample.description }}
								</td>
								<td class="px-4 py-3 text-right">
									<Button
										variant="destructive"
										size="sm"
										@click.stop="openDeleteDialog(sample)"
									>
										삭제
									</Button>
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</CardContent>
		</Card>

		<!-- Detail (인라인) -->
		<Card v-if="detailSample">
			<CardHeader>
				<CardTitle>상세 정보</CardTitle>
			</CardHeader>
			<CardContent>
				<dl class="grid grid-cols-2 gap-4 text-sm">
					<div>
						<dt class="font-medium text-muted-foreground">
							ID
						</dt>
						<dd>{{ detailSample.sampleId }}</dd>
					</div>
					<div>
						<dt class="font-medium text-muted-foreground">
							Name
						</dt>
						<dd>{{ detailSample.name }}</dd>
					</div>
					<div>
						<dt class="font-medium text-muted-foreground">
							Status
						</dt>
						<dd>
							<Badge :variant="detailSample.status === 'active' ? 'default' : 'secondary'">
								{{ detailSample.status }}
							</Badge>
						</dd>
					</div>
					<div>
						<dt class="font-medium text-muted-foreground">
							Description
						</dt>
						<dd>{{ detailSample.description }}</dd>
					</div>
					<div>
						<dt class="font-medium text-muted-foreground">
							Created At
						</dt>
						<dd>{{ detailSample.createdAt }}</dd>
					</div>
					<div>
						<dt class="font-medium text-muted-foreground">
							Updated At
						</dt>
						<dd>{{ detailSample.updatedAt }}</dd>
					</div>
				</dl>
			</CardContent>
		</Card>

		<!-- Delete Dialog -->
		<Dialog v-model:open="deleteDialogOpen">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>삭제 확인</DialogTitle>
					<DialogDescription>
						"{{ deleteTarget?.name }}"을(를) 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button
						variant="outline"
						@click="deleteDialogOpen = false"
					>
						취소
					</Button>
					<Button
						variant="destructive"
						@click="confirmDelete"
					>
						삭제
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	</div>
</template>
