export default defineNuxtPlugin({
	name: 'error-handler',
	enforce: 'pre',
	setup(nuxtApp) {
		const { $logger } = useNuxtApp();

		nuxtApp.vueApp.config.errorHandler = (err, instance, info) => {
			$logger.error('[Nuxt Error]', {
				errorMessage: err instanceof Error ? err.message : String(err),
				errorStack: err instanceof Error ? err.stack : undefined,
				componentName: instance?.$options?.name || 'Unknown',
				lifecycle: info,
			});
		};

		if (import.meta.client) {
			window.addEventListener('unhandledrejection', (event) => {
				const reason = event.reason;

				$logger.error('[Unhandled Promise Rejection]', {
					reason,
					errorMessage: reason instanceof Error ? reason.message : String(reason),
					errorStack: reason instanceof Error ? reason.stack : undefined,
				});
			});

			window.addEventListener('error', (event) => {
				const error = event.error || event;

				$logger.error('[Global JavaScript Error]', {
					errorMessage: event.message || (error instanceof Error ? error.message : String(error)),
					errorStack: error instanceof Error ? error.stack : undefined,
				});
			});
		}
	},
});
