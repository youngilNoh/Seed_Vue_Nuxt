/**
 * Logger 타입 정의
 * Pino 기반 로거에서 사용하는 타입을 정의합니다.
 */

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export interface LogContext {
	[key: string]: unknown;
}

export interface Logger {
	trace: (message: string, context?: LogContext) => void;
	debug: (message: string, context?: LogContext) => void;
	info: (message: string, context?: LogContext) => void;
	warn: (message: string, context?: LogContext) => void;
	error: (message: string, context?: LogContext) => void;
	fatal: (message: string, context?: LogContext) => void;
	setLevel: (level: LogLevel) => void;
}

export interface LogEntry {
	level: LogLevel;
	message: string;
	timestamp: string;
	environment: string;
	context?: LogContext;
}
