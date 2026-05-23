import type { LoggerOptions, Logger as PinoLogger } from 'pino';
import { getLogLevel } from './levels';
import type { Logger, LogLevel, LogContext } from '~/composables/useLogger/types';

export const createServerLoggerWrapper = (pinoLogger: PinoLogger): Logger => {
	return {
		trace: (message: string, context?: LogContext) => {
			pinoLogger.trace(context || {}, message);
		},
		debug: (message: string, context?: LogContext) => {
			pinoLogger.debug(context || {}, message);
		},
		info: (message: string, context?: LogContext) => {
			pinoLogger.info(context || {}, message);
		},
		warn: (message: string, context?: LogContext) => {
			pinoLogger.warn(context || {}, message);
		},
		error: (message: string, context?: LogContext) => {
			pinoLogger.error(context || {}, message);
		},
		fatal: (message: string, context?: LogContext) => {
			pinoLogger.fatal(context || {}, message);
		},
		setLevel: (level: LogLevel) => {
			pinoLogger.level = level;
		},
	};
};

export const createServerPinoConfig = (environment: string): LoggerOptions => {
	const level = getLogLevel(environment);

	const baseConfig: LoggerOptions = {
		level,
		browser: { asObject: true },
		base: { env: environment },
		timestamp: () => `${new Date().toISOString()}`,
	};

	return baseConfig;
};
