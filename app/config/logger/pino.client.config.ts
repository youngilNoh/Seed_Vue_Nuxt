import type { LoggerOptions, Logger as PinoLogger } from 'pino';
import { getLogLevel } from './levels';
import type { Logger, LogLevel, LogContext } from '~/composables/useLogger/types';
import { LoggerService } from '~/utils/api/logger/service';

export const createClientLoggerWrapper = (pinoLogger: PinoLogger): Logger => {
	const config = useRuntimeConfig();
	const environment = config.public.environment;

	const sendLogToServer = (level: LogLevel, message: string, context?: LogContext) => {
		if (environment === 'development') {
			pinoLogger[level](context || {}, message);
		}
		LoggerService.sendLog({ level, message, timestamp: new Date().toISOString(), environment, context });
	};

	return {
		trace: (message: string, context?: LogContext) => {
			sendLogToServer('trace', message, context);
		},
		debug: (message: string, context?: LogContext) => {
			sendLogToServer('debug', message, context);
		},
		info: (message: string, context?: LogContext) => {
			sendLogToServer('info', message, context);
		},
		warn: (message: string, context?: LogContext) => {
			sendLogToServer('warn', message, context);
		},
		error: (message: string, context?: LogContext) => {
			sendLogToServer('error', message, context);
		},
		fatal: (message: string, context?: LogContext) => {
			sendLogToServer('fatal', message, context);
		},
		setLevel: (level: LogLevel) => {
			pinoLogger.level = level;
		},
	};
};

export const createClientPinoConfig = (environment: string): LoggerOptions => {
	const level = getLogLevel(environment);

	const baseConfig: LoggerOptions = {
		level,
		browser: { asObject: true },
		base: { env: environment },
		timestamp: () => `${new Date().toISOString()}`,
	};

	return baseConfig;
};
