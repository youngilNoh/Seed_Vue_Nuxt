<template>
	<!--
		Sample Layout
		커스텀 레이아웃의 샘플입니다.
		새로운 레이아웃을 작성할 때 이 파일을 참고하세요.

		사용법:
		페이지에서 definePageMeta({ layout: 'sample' }) 으로 레이아웃을 지정합니다.
	-->
	<main class="flex-1 px-8 py-4">
		<header class="flex items-center justify-between h-12">
			<span class="text-sm text-muted-foreground">Sample Layout</span>
		</header>

		<div class="border rounded-lg p-4 bg-muted/10">
			<ClientOnly>
				<slot />
				<template #fallback>
					<div class="animate-pulse space-y-4">
						<div class="h-4 bg-muted rounded w-3/4" />
						<div class="h-4 bg-muted rounded w-1/2" />
					</div>
				</template>
			</ClientOnly>
		</div>
	</main>
</template>
