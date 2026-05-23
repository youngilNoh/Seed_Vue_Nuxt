import { LogLevel } from '@azure/msal-browser';

export const getEntraIdAuthConfig = () => {
	const config = useRuntimeConfig();
	const clientId = config.public.entraClientId;
	const tenantId = config.public.entraTenantId;

	const msalConfig = {
		auth: {
			clientId,
			authority: `https://login.microsoftonline.com/${tenantId}`,
			redirectUri: `${window.location.origin}/auth/entraid-login`,
			navigateToLoginRequestUrl: false,
		},

		cache: { cacheLocation: 'sessionStorage' },

		system: {
			loggerOptions: {
				loggerCallback: (level: LogLevel, message: string, containsPii: boolean) => {
					if (containsPii) {
						return;
					}

					switch (level) {
						case LogLevel.Error:
							console.error(message);
							break;

						case LogLevel.Info:
							console.info(message);
							break;
						case LogLevel.Verbose:
							console.debug(message);
							break;
						case LogLevel.Warning:
							console.warn(message);
							break;
						default:
					}
				},

				logLevel: LogLevel.Verbose,
				piiLoggingEnabled: false,
			},
		},
	};

	return msalConfig;
};

export const loginRequest = { scopes: ['openid', 'profile', 'email'] };
