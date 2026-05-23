<script setup lang="ts">
/**
 * Sample Shared Component
 * 여러 페이지에서 재사용 가능한 공유 컴포넌트의 샘플입니다.
 * 새로운 공유 컴포넌트를 작성할 때 이 파일을 참고하세요.
 *
 * 컴포넌트 구분:
 * - components/ui/: shadcn-nuxt 기본 UI 컴포넌트 (수정 금지)
 * - components/shared/: 여러 도메인에서 공유하는 컴포넌트
 * - components/features/[domain]/: 특정 도메인 전용 컴포넌트
 */

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
	title: string;
	status?: 'active' | 'inactive';
	description?: string;
}

const props = withDefaults(defineProps<Props>(), { status: 'active', description: '' });
</script>

<template>
	<Card>
		<CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
			<CardTitle class="text-sm font-medium">
				{{ props.title }}
			</CardTitle>
			<Badge :variant="props.status === 'active' ? 'default' : 'secondary'">
				{{ props.status }}
			</Badge>
		</CardHeader>
		<CardContent v-if="props.description">
			<p class="text-sm text-muted-foreground">
				{{ props.description }}
			</p>
		</CardContent>
	</Card>
</template>
