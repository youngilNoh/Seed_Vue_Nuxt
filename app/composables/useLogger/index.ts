/**
 * useLogger Composable
 * 앱 전체에서 사용할 로거를 제공합니다.
 * 프로덕션에서는 console.log 대신 이 composable을 사용하세요.
 */

export function useLogger() {
	const logger = {
		debug: (message: string, data?: Record<string, unknown>) => {
			if (import.meta.dev) {
				console.debug(`[DEBUG] ${message}`, data || '');
			}
		},

		info: (message: string, data?: Record<string, unknown>) => {
			if (import.meta.dev) {
				console.info(`[INFO] ${message}`, data || '');
			}
		},

		warn: (message: string, data?: Record<string, unknown>) => {
			console.warn(`[WARN] ${message}`, data || '');
		},

		error: (message: string, data?: Record<string, unknown>) => {
			console.error(`[ERROR] ${message}`, data || '');
		},
	};

	return { logger };
}
