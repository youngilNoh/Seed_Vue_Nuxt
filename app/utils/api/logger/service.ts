/**
 * Logger API Service
 * 클라이언트 로그를 서버로 전송하는 서비스입니다.
 */

import type { LogEntry } from '~/composables/useLogger/types';

export const LoggerService = {
	/**
	 * 로그를 서버로 전송합니다.
	 * Sample: 실제 프로젝트에서는 apiFetcher를 사용하여 로그 수집 서버로 전송하세요.
	 */
	sendLog: (entry: LogEntry): void => {
		if (import.meta.dev) {
			console.log(`[LoggerService] ${entry.level}: ${entry.message}`, entry.context || '');
		}
	},
};
