<template>
	<main class="flex-1 px-8 py-4">
		<div
			v-if="showEnvironmentInfo"
			class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-2 text-xs fixed right-0 bottom-0"
		>
			<span class="font-semibold">{{ (environment as string).toUpperCase() }}</span>
		</div>

		<ClientOnly>
			<slot />
			<template #fallback>
				<LoadingSkeleton />
			</template>
		</ClientOnly>
	</main>
</template>

<script setup lang="ts">
import { LoadingSkeleton } from '@/components/features/common';

const runtimeConfig = useRuntimeConfig();
const environment = computed(() => runtimeConfig.public.environment);
const isDevelopment = computed(() => environment.value === 'development');
const isTest = computed(() => environment.value === 'test');
const isStage = computed(() => environment.value === 'stage');
const showEnvironmentInfo = computed(() => isDevelopment.value || isTest.value || isStage.value);
</script>
