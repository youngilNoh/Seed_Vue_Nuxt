<template>
	<div class="flex flex-col gap-6">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">
				Dashboard
			</h1>
			<p class="text-muted-foreground">
				Sample Dashboard 입니다.
			</p>
		</div>

		<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
			<Card>
				<CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
					<CardTitle class="text-sm font-medium">
						Environment
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div class="text-2xl font-bold uppercase">
						{{ environment }}
					</div>
				</CardContent>
			</Card>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const config = useRuntimeConfig();

const environment = computed(() => config.public.environment);
</script>
