import pino from 'pino';
import { createClientLoggerWrapper, createClientPinoConfig } from '~/config/logger/pino.client.config';
import { createServerLoggerWrapper, createServerPinoConfig } from '~/config/logger/pino.server.config';

export default defineNuxtPlugin({
	name: 'logger-initializer',
	parallel: false,
	setup() {
		const config = useRuntimeConfig();
		const environment = config.public.environment;
		const createPinoConfig = import.meta.server ? createServerPinoConfig : createClientPinoConfig;
		const createLoggerWrapper = import.meta.server ? createServerLoggerWrapper : createClientLoggerWrapper;

		const pinoConfig = createPinoConfig(environment);
		const pinoLogger = pino(pinoConfig);
		const logger = createLoggerWrapper(pinoLogger);

		if (import.meta.server) {
			logger.info('[Server] Logger 초기화 완료', { environment, level: pinoConfig.level });
		} else if (import.meta.client) {
			logger.info('[Client] Logger 초기화 완료', { environment, level: pinoConfig.level });
		}

		return { provide: { logger } };
	},
});
