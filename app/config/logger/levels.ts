import type { LogLevel } from '~/composables/useLogger/types';

export const LOG_LEVEL_MAP: Record<string, LogLevel> = {
	development: 'trace',
	test: 'info',
	stage: 'info',
	uat: 'info',
	production: 'warn',
};

export const getLogLevel = (environment: string): LogLevel => {
	return LOG_LEVEL_MAP[environment] || 'info';
};
